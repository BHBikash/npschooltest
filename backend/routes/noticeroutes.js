const express = require("express");
const router = express.Router();
const {
  getNotices,
  getNoticeById,
  uploadNoticeFile,
  downloadNoticeFile,
  createNotice,
  updateNotice,
  deleteNotice
} = require("../controllers/noticecontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");
const { noticeUpload: upload } = require("../middleware/upload");
const optimizeImage = require("../middleware/optimizeimage");

router.get("/", getNotices);
router.post("/upload", protect, roleGuard("admin", "superadmin"), upload.single("file"), optimizeImage(2000), uploadNoticeFile);
router.get("/:id/download", downloadNoticeFile);
router.get("/:id", getNoticeById);
router.post("/", protect, roleGuard("admin", "superadmin"), createNotice);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateNotice);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteNotice);

module.exports = router;
