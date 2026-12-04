const express = require("express");
const router = express.Router();
const { getGalleryItems, uploadGalleryImage, createGalleryItem, deleteGalleryItem } = require("../controllers/gallerycontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");
const { imageUpload: createImageUpload } = require("../middleware/upload");
const optimizeImage = require("../middleware/optimizeimage");

const uploadImage = createImageUpload("gallery");

router.get("/", getGalleryItems);
router.post("/upload-image", protect, roleGuard("admin", "superadmin"), uploadImage.single("image"), optimizeImage(1600), uploadGalleryImage);
router.post("/", protect, roleGuard("admin", "superadmin"), createGalleryItem);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteGalleryItem);

module.exports = router;
