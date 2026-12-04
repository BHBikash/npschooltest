const express = require("express");
const router = express.Router();
const { getAlumni, uploadAlumniPhoto, createAlumni, updateAlumni, deleteAlumni } = require("../controllers/alumnicontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");
const { imageUpload: createImageUpload } = require("../middleware/upload");
const optimizeImage = require("../middleware/optimizeimage");

const uploadPhoto = createImageUpload("alumni");

router.get("/", getAlumni);
router.post("/upload-photo", protect, roleGuard("admin", "superadmin"), uploadPhoto.single("photo"), optimizeImage(600), uploadAlumniPhoto);
router.post("/", protect, roleGuard("admin", "superadmin"), createAlumni);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateAlumni);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteAlumni);

module.exports = router;
