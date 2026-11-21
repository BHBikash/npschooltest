const express = require("express");
const router = express.Router();
const { login, getMe, changePassword } = require("../controllers/authcontroller");
const { protect } = require("../middleware/authmiddleware");

router.post("/login", login);
router.get("/me", protect, getMe);

router.put("/password", protect, changePassword);

module.exports = router;
