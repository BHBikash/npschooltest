const express = require("express");
const router = express.Router();
const { getEvents, createEvent, updateEvent, deleteEvent } = require("../controllers/eventcontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", getEvents);
router.post("/", protect, roleGuard("admin", "superadmin"), createEvent);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateEvent);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteEvent);

module.exports = router;
