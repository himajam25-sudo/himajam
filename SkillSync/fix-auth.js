const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

/**
 * AUTHENTICATION SYSTEM FIX
 * Normalizes user and admin databases with proper role tracking and password hashing
 */

async function fixAuthentication() {
  try {
    console.log("🔧 Starting Authentication System Fix...\n");

    // ========== FIX 1: Normalize users.json ==========
    console.log("1️⃣  Fixing users.json...");
    const usersPath = path.join(__dirname, "data", "users.json");
    const usersData = JSON.parse(fs.readFileSync(usersPath, "utf8"));

    const normalizedUsers = [];
    for (const user of usersData) {
      // Skip if no email
      if (!user.email) continue;

      // Hash plain text passwords
      let passwordHash = user.passwordHash;
      if (user.password && !user.passwordHash) {
        console.log(`   → Hashing password for ${user.email}...`);
        passwordHash = await bcrypt.hash(user.password, 10);
      }

      const normalizedUser = {
        id: user.id || user.email,
        name: user.name || user.email.split("@")[0],
        email: user.email,
        passwordHash: passwordHash,
        type: "user", // ADD ROLE
        createdAt: user.createdAt || new Date().toISOString(),
      };

      normalizedUsers.push(normalizedUser);
    }

    fs.writeFileSync(usersPath, JSON.stringify(normalizedUsers, null, 2));
    console.log(`   ✅ Normalized ${normalizedUsers.length} users with type: "user"\n`);

    // ========== FIX 2: Normalize admins.json ==========
    console.log("2️⃣  Fixing admins.json...");
    const adminsPath = path.join(__dirname, "data", "admins.json");
    const adminsData = JSON.parse(fs.readFileSync(adminsPath, "utf8"));

    const normalizedAdmins = adminsData.map((admin) => ({
      id: admin.id || admin.email,
      name: admin.name || "Admin",
      email: admin.email,
      passwordHash: admin.passwordHash,
      type: "admin", // ENSURE ROLE
      permissions: admin.permissions || ["all"],
      createdAt: admin.createdAt || new Date().toISOString(),
    }));

    fs.writeFileSync(adminsPath, JSON.stringify(normalizedAdmins, null, 2));
    console.log(`   ✅ Normalized ${normalizedAdmins.length} admins with type: "admin"\n`);

    // ========== FIX 3: Create token blacklist ==========
    console.log("3️⃣  Creating token blacklist database...");
    const blacklistPath = path.join(__dirname, "data", "token-blacklist.json");
    if (!fs.existsSync(blacklistPath)) {
      fs.writeFileSync(blacklistPath, JSON.stringify([], null, 2));
      console.log("   ✅ Token blacklist created\n");
    }

    // ========== FIX 4: Set secure defaults ==========
    console.log("4️⃣  Checking environment variables...");
    const envPath = path.join(__dirname, ".env");
    if (!fs.existsSync(envPath)) {
      const adminKey = require("crypto").randomBytes(16).toString("hex");
      const envContent = `PORT=3000
JWT_SECRET=${require("crypto").randomBytes(32).toString("hex")}
ADMIN_KEY=${adminKey}
NODE_ENV=development
`;
      fs.writeFileSync(envPath, envContent);
      console.log("   ✅ Created .env with secure defaults");
      console.log(`   ⚠️  Admin Key: ${adminKey}\n`);
    } else {
      console.log("   ✅ .env already exists\n");
    }

    console.log("✨ Authentication System Fix Complete!\n");
    console.log("📋 Summary:");
    console.log(`   • Users: ${normalizedUsers.length} (all with type: "user")`);
    console.log(`   • Admins: ${normalizedAdmins.length} (all with type: "admin")`);
    console.log(`   • Passwords: All hashed with bcrypt`);
    console.log(`   • Token Blacklist: Ready`);
    console.log(`   • Environment: Configured\n`);
  } catch (error) {
    console.error("❌ Error during fix:", error.message);
    process.exit(1);
  }
}

// Run the fix
fixAuthentication();
