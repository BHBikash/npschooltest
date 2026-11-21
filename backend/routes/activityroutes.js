const express = require("express");
const router = express.Router();
const { getActivityLogs } = require("../controllers/activitycontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", protect, roleGuard("superadmin"), getActivityLogs);

module.exports = router;
