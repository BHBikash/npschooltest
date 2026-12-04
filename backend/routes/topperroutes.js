const express = require("express");
const router = express.Router();
const { getToppers, uploadTopperPhoto, createTopper, updateTopper, deleteTopper } = require("../controllers/toppercontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");
const { imageUpload: createImageUpload } = require("../middleware/upload");
const optimizeImage = require("../middleware/optimizeimage");

const uploadPhoto = createImageUpload("toppers");

router.get("/", getToppers);
router.post("/upload-photo", protect, roleGuard("admin", "superadmin"), uploadPhoto.single("photo"), optimizeImage(600), uploadTopperPhoto);
router.post("/", protect, roleGuard("admin", "superadmin"), createTopper);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateTopper);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteTopper);

module.exports = router;
