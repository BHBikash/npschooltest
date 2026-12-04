const express = require("express");
const router = express.Router();
const { getStaff, uploadStaffPhoto, createStaff, updateStaff, deleteStaff } = require("../controllers/staffcontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");
const uploadPhoto = require("../middleware/upload").imageUpload("staff");
const optimizeImage = require("../middleware/optimizeimage");

router.get("/", getStaff);
router.post("/upload-photo", protect, roleGuard("admin", "superadmin"), uploadPhoto.single("photo"), optimizeImage(600), uploadStaffPhoto);
router.post("/", protect, roleGuard("admin", "superadmin"), createStaff);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateStaff);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteStaff);

module.exports = router;
