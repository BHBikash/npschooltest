const express = require("express");
const router = express.Router();
const { getEntries, createEntry, updateEntry, deleteEntry } = require("../controllers/calendarcontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", getEntries);
router.post("/", protect, roleGuard("admin", "superadmin"), createEntry);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateEntry);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteEntry);

module.exports = router;
