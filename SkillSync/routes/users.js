const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { profile, updateProfile } = require("../controllers/userController");

router.get("/profile", authMiddleware, profile);
router.put("/profile", authMiddleware, updateProfile);

module.exports = router;
