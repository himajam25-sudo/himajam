const router = require("express").Router();
const { recommend, search, details } = require("../controllers/jobController");

router.post("/recommend", recommend);
router.post("/search", search);
router.get("/details/:id", details);

module.exports = router;
