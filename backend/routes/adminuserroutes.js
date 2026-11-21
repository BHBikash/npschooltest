const express = require("express");
const router = express.Router();
const { getAdminUsers, createAdminUser, deleteAdminUser } = require("../controllers/adminusercontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", protect, roleGuard("superadmin"), getAdminUsers);
router.post("/", protect, roleGuard("superadmin"), createAdminUser);
router.delete("/:id", protect, roleGuard("superadmin"), deleteAdminUser);

module.exports = router;
