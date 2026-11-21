const express = require("express");
const router = express.Router();
const {
  createAdmission,
  getAdmissions,
  updateAdmission,
  deleteAdmission
} = require("../controllers/admissioncontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.post("/", createAdmission); // public — the only public route
router.get("/", protect, roleGuard("admin", "superadmin"), getAdmissions);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateAdmission);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteAdmission);

module.exports = router;
