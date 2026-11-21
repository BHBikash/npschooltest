const express = require("express");
const router = express.Router();
const { getRoutine, saveRoutine } = require("../controllers/routinecontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", getRoutine);
router.put("/", protect, roleGuard("admin", "superadmin"), saveRoutine);

module.exports = router;
