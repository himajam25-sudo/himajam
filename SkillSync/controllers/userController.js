const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const usersFile = path.join(__dirname, "..", "data", "users.json");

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

exports.profile = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized." });
  }
  const { id, name, email, type } = req.user;
  res.json({ id, name, email, type });
};

exports.updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized." });
    }
    const { name, password } = req.body;
    
    const users = loadUsers();
    const userIndex = users.findIndex((u) => u.email === req.user.email);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found." });
    }

    if (name) {
      users[userIndex].name = name.trim();
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters." });
      }
      users[userIndex].passwordHash = await bcrypt.hash(password, 10);
      if (users[userIndex].password) {
        delete users[userIndex].password;
      }
    }

    saveUsers(users);

    res.json({
      message: "Profile updated successfully.",
      user: {
        id: users[userIndex].id,
        name: users[userIndex].name,
        email: users[userIndex].email,
        type: users[userIndex].type || "user"
      }
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};
