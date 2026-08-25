const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const usersFile = path.join(__dirname, "..", "data", "users.json");
const adminsFile = path.join(__dirname, "..", "data", "admins.json");
const blacklistFile = path.join(__dirname, "..", "data", "token-blacklist.json");

// ========== UTILITY FUNCTIONS ==========
const loadUsers = () => {
  try {
    const file = fs.readFileSync(usersFile, "utf8");
    return JSON.parse(file);
  } catch {
    return [];
  }
};

const saveUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf8");
};

const loadAdmins = () => {
  try {
    const file = fs.readFileSync(adminsFile, "utf8");
    return JSON.parse(file);
  } catch {
    return [];
  }
};

const saveAdmins = (admins) => {
  fs.writeFileSync(adminsFile, JSON.stringify(admins, null, 2), "utf8");
};

const loadBlacklist = () => {
  try {
    const file = fs.readFileSync(blacklistFile, "utf8");
    return JSON.parse(file);
  } catch {
    return [];
  }
};

const saveBlacklist = (blacklist) => {
  fs.writeFileSync(blacklistFile, JSON.stringify(blacklist, null, 2), "utf8");
};

const crypto = require("crypto");

const addTokenToBlacklist = (token) => {
  const blacklist = loadBlacklist();
  const decoded = jwt.decode(token);
  if (decoded) {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    blacklist.push({
      token: tokenHash,
      exp: decoded.exp,
      addedAt: new Date().toISOString(),
    });
    // Clean old expired tokens
    const now = Math.floor(Date.now() / 1000);
    const filtered = blacklist.filter((item) => item.exp > now);
    saveBlacklist(filtered);
  }
};

const isTokenBlacklisted = (token) => {
  const blacklist = loadBlacklist();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  return blacklist.some((item) => item.token === tokenHash);
};

// ========== TOKEN GENERATION ==========
const createToken = (user, type = "user") => {
  if (!type) {
    type = user.type || "user";
  }
  
  return jwt.sign(
    {
      id: user.id || user.email,
      email: user.email,
      name: user.name,
      type: type, // CRITICAL: Must include type
    },
    process.env.JWT_SECRET || "fallback_secret_change_me",
    { expiresIn: "7d" }
  );
};


// ========== USER REGISTRATION ==========
exports.register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    
    // Check users.json
    const users = loadUsers();
    const existingUser = users.find((user) => user.email === normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered." });
    }

    // Check admins.json - prevent user from taking admin email
    const admins = loadAdmins();
    const existingAdmin = admins.find((admin) => admin.email === normalizedEmail);
    if (existingAdmin) {
      return res.status(400).json({ error: "This email is reserved for admin accounts." });
    }

    const userName = (name || normalizedEmail.split("@")[0]).trim();
    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: normalizedEmail,
      name: userName,
      email: normalizedEmail,
      passwordHash,
      type: "user", // CRITICAL: Always set to user
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    saveUsers(users);

    const token = createToken(user, "user");
    res.json({
      message: "Registered successfully.",
      user: { id: user.id, name: user.name, email: user.email, type: "user" },
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// ========== UNIFIED USER LOGIN ==========
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const requestedRole = (role || "user").toLowerCase();

    const users = loadUsers();
    const admins = loadAdmins();

    // If the client requested admin login explicitly, prioritize admin lookup.
    if (requestedRole === "admin") {
      const admin = admins.find((item) => item.email === normalizedEmail);
      if (!admin) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      if (!admin.type) {
        admin.type = "admin";
        saveAdmins(admins);
      }

      const token = createToken(admin, "admin");
      return res.json({
        message: "Admin login successful.",
        user: { id: admin.id, name: admin.name, email: admin.email, type: "admin" },
        token,
        redirect: "/admin-dashboard.html",
      });
    }

    // Default user login path: prefer user records, then fallback to admin if no user exists.
    const user = users.find((item) => item.email === normalizedEmail);
    if (user) {
      let isValidPassword = false;
      if (user.passwordHash) {
        isValidPassword = await bcrypt.compare(password, user.passwordHash);
      } else if (user.password) {
        isValidPassword = password === user.password;
        if (isValidPassword) {
          user.passwordHash = await bcrypt.hash(password, 10);
          delete user.password;
          saveUsers(users);
        }
      }

      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      if (!user.type) {
        user.type = "user";
        saveUsers(users);
      }

      const token = createToken(user, "user");
      return res.json({
        message: "Login successful.",
        user: { id: user.id, name: user.name, email: user.email, type: "user" },
        token,
        redirect: "/dashboard.html",
      });
    }

    const admin = admins.find((item) => item.email === normalizedEmail);
    if (admin) {
      const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      if (!admin.type) {
        admin.type = "admin";
        saveAdmins(admins);
      }

      const token = createToken(admin, "admin");
      return res.json({
        message: "Admin login successful.",
        user: { id: admin.id, name: admin.name, email: admin.email, type: "admin" },
        token,
        redirect: "/admin-dashboard.html",
      });
    }

    return res.status(401).json({ error: "Invalid email or password." });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// ========== GET CURRENT USER ==========
exports.me = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized." });
  }

  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      type: req.user.type || "user",
    },
  });
};

// ========== LOGOUT ==========
exports.logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(400).json({ error: "No token provided." });
    }

    const token = authHeader.replace("Bearer ", "");
    
    // Add token to blacklist
    addTokenToBlacklist(token);

    res.json({ message: "Logged out successfully." });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// ========== ADMIN REGISTRATION ==========
exports.adminRegister = async (req, res) => {
  try {
    const { email, password, name, adminKey } = req.body;
    
    // Verify admin key (MUST be set in environment)
    const validAdminKey = process.env.ADMIN_KEY;
    if (!validAdminKey) {
      return res.status(500).json({ error: "Admin registration is not configured." });
    }

    if (adminKey !== validAdminKey) {
      return res.status(403).json({ error: "Invalid admin key." });
    }

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check admins.json
    const admins = loadAdmins();
    const existingAdmin = admins.find((admin) => admin.email === normalizedEmail);
    if (existingAdmin) {
      return res.status(400).json({ error: "Admin email already registered." });
    }

    // Check users.json - prevent admin from taking user email
    const users = loadUsers();
    const existingUser = users.find((user) => user.email === normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ error: "This email is already registered as a user." });
    }

    const adminName = (name || normalizedEmail.split("@")[0]).trim();
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = {
      id: normalizedEmail,
      name: adminName,
      email: normalizedEmail,
      passwordHash,
      type: "admin", // CRITICAL: Always set to admin
      permissions: ["all"],
      createdAt: new Date().toISOString(),
    };

    admins.push(admin);
    saveAdmins(admins);

    const token = createToken(admin, "admin");
    res.json({
      message: "Admin registered successfully.",
      user: { id: admin.id, name: admin.name, email: admin.email, type: "admin" },
      token,
      redirect: "/admin-dashboard.html",
    });
  } catch (error) {
    console.error("Admin register error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// ========== ADMIN LOGIN ==========
// Now uses unified login endpoint above - no separate admin login needed!
// But keeping this for backward compatibility
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const admins = loadAdmins();
    const admin = admins.find((item) => item.email === normalizedEmail);
    
    if (!admin) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Ensure admin has type field
    if (!admin.type) {
      admin.type = "admin";
      saveAdmins(admins);
    }

    const token = createToken(admin, "admin");
    res.json({
      message: "Admin login successful.",
      user: { id: admin.id, name: admin.name, email: admin.email, type: "admin" },
      token,
      redirect: "/admin-dashboard.html",
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};
