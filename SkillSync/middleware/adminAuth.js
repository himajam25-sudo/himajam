const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const adminsFile = path.join(__dirname, "..", "data", "admins.json");
const blacklistFile = path.join(__dirname, "..", "data", "token-blacklist.json");

const loadAdmins = () => {
  try {
    return JSON.parse(fs.readFileSync(adminsFile, "utf8")) || [];
  } catch {
    return [];
  }
};

const loadBlacklist = () => {
  try {
    return JSON.parse(fs.readFileSync(blacklistFile, "utf8")) || [];
  } catch {
    return [];
  }
};

const crypto = require("crypto");

const isTokenBlacklisted = (token) => {
  const blacklist = loadBlacklist();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  return blacklist.some((item) => item.token === tokenHash);
};

/**
 * Admin Authentication Middleware
 * ✅ Validates token is for an admin (not user)
 * ✅ Checks token is not blacklisted
 * ✅ Verifies admin exists in admins.json
 * ❌ Rejects if token.type !== "admin"
 * ❌ Rejects user tokens
 */
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers["x-auth-token"];
  const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

  if (!token) {
    return res.status(401).json({ error: "Authentication token missing." });
  }

  try {
    // ✅ CRITICAL: Check if token is blacklisted
    if (isTokenBlacklisted(token)) {
      return res.status(401).json({ error: "Token has been revoked." });
    }

    // ✅ Verify JWT signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "fallback_secret_change_me"
    );

    // ✅ CRITICAL: Verify token is for an ADMIN, not user
    if (decoded.type !== "admin") {
      return res.status(403).json({ error: "This endpoint requires admin authentication." });
    }

    // ✅ Verify admin exists in admins.json
    const admins = loadAdmins();
    const admin = admins.find((a) => a.email === decoded.email || a.id === decoded.id);

    if (!admin) {
      return res.status(401).json({ error: "Admin not found." });
    }

    // ✅ Ensure admin has correct type
    if (admin.type !== "admin") {
      return res.status(403).json({ error: "This account is not an admin account." });
    }

    // ✅ Attach admin to request
    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token has expired." });
    }
    return res.status(401).json({ error: "Invalid or expired token." });
  }
};
