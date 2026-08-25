const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");
const { register, login, me, logout, adminRegister, adminLogin } = require("../controllers/authController");

// ========== USER ENDPOINTS ==========
router.post("/register", register);

// ✅ UNIFIED LOGIN: Works for both users and admins!
// Returns redirect based on user type
router.post("/login", login);

router.get("/me", authMiddleware, me);
router.post("/logout", logout);

// ========== ADMIN ENDPOINTS ==========
router.post("/admin/register", adminRegister);
router.post("/admin/login", adminLogin); // For backward compatibility

module.exports = router;
