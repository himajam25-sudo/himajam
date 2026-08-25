const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

async function addTestAdmin() {
  const adminsPath = path.join(__dirname, "data", "admins.json");
  const admins = JSON.parse(fs.readFileSync(adminsPath, "utf8"));

  const testPassword = "admin123456";
  const passwordHash = await bcrypt.hash(testPassword, 10);

  const testAdmin = {
    id: "testadmin@skillsync.com",
    name: "Test Admin",
    email: "testadmin@skillsync.com",
    passwordHash: passwordHash,
    type: "admin",
    permissions: ["all"],
    createdAt: new Date().toISOString(),
  };

  // Check if test admin already exists
  const exists = admins.find((a) => a.email === testAdmin.email);
  if (!exists) {
    admins.push(testAdmin);
    fs.writeFileSync(adminsPath, JSON.stringify(admins, null, 2));
    console.log("✅ Test admin created:");
    console.log("   Email: testadmin@skillsync.com");
    console.log("   Password: admin123456");
  } else {
    console.log("ℹ️  Test admin already exists");
  }
}

addTestAdmin();
