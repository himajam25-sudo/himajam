const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const usersFile = path.join(__dirname, "..", "data", "users.json");
const blacklistFile = path.join(__dirname, "..", "data", "token-blacklist.json");

const loadUsers = () => {
  try {
    const file = fs.readFileSync(usersFile, "utf8");
    return JSON.parse(file);
  } catch {
    return [];
  }
};

const loadBlacklist = () => {
  try {
    const file = fs.readFileSync(blacklistFile, "utf8");
    return JSON.parse(file);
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
 * User Authentication Middleware
 * ✅ Validates token is for a user (not admin)
 * ✅ Checks token is not blacklisted
 * ✅ Verifies user exists in users.json
 * ❌ Rejects if token.type !== "user"
 */
const authMiddleware = async (req, res, next) => {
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

    // ✅ CRITICAL: Verify token is for a USER, not admin
    if (decoded.type !== "user") {
      return res.status(403).json({ error: "This endpoint requires user authentication." });
    }

    // ✅ Verify user exists in users.json
    const users = loadUsers();
    const user = users.find(
      (item) => item.email === decoded.email || item.id === decoded.id
    );

    if (!user) {
      return res.status(401).json({ error: "User not found." });
    }

    // ✅ Ensure user has correct type
    if (user.type !== "user") {
      return res.status(403).json({ error: "This account is not a user account." });
    }

    // ✅ Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token has expired." });
    }
    return res.status(401).json({ error: "Invalid or expired token." });
  }
};

module.exports = authMiddleware;
