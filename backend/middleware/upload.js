const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// One place for every file upload. The saved file's extension comes from the file type we checked,
// never from the name the uploader chose, so a file can't be saved as .html or .js.
const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png" };
const NOTICE_TYPES = { "application/pdf": ".pdf", "image/jpeg": ".jpg" };

const rejected = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const createUpload = ({ folder, types, maxSizeMB, typeMessage }) => {
  const dir = path.join(__dirname, "..", "uploads", folder);
  fs.mkdirSync(dir, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, dir),
      filename: (req, file, cb) =>
        cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${types[file.mimetype]}`)
    }),
    fileFilter: (req, file, cb) => (types[file.mimetype] ? cb(null, true) : cb(rejected(typeMessage), false)),
    limits: { fileSize: maxSizeMB * 1024 * 1024, files: 1 }
  });
};

// Photos (staff, alumni, toppers, gallery): JPG or PNG, up to 2MB, saved in uploads/<folder>
const imageUpload = (folder) =>
  createUpload({ folder, types: IMAGE_TYPES, maxSizeMB: 2, typeMessage: "Only JPG and PNG images are allowed" });

// Notice attachments: PDF or JPG, up to 10MB, saved in uploads/notices
const noticeUpload = createUpload({
  folder: "notices",
  types: NOTICE_TYPES,
  maxSizeMB: 10,
  typeMessage: "Only PDF and JPG files are allowed"
});

module.exports = { imageUpload, noticeUpload };
