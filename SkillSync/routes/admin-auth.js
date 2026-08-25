const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { adminRegister, adminLogin } = require("../controllers/authController");

router.post("/admin/register", adminRegister);
router.post("/admin/login", adminLogin);

module.exports = router;
