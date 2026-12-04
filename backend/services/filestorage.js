const fs = require("fs/promises");
const path = require("path");

const uploadsRoot = path.join(__dirname, "..", "uploads");

// Deletes an uploaded file given its public path (e.g. "/uploads/staff/123-abc.jpg").
// Quietly does nothing for empty values, links to other websites, or files that are already gone.
const removeUpload = async (publicPath) => {
  if (!publicPath || typeof publicPath !== "string" || !publicPath.startsWith("/uploads/")) return;

  const target = path.resolve(uploadsRoot, publicPath.replace(/^\/uploads\//, ""));
  if (!target.startsWith(uploadsRoot + path.sep)) return; // never reach outside the uploads folder

  try {
    await fs.unlink(target);
  } catch (err) {
    if (err.code !== "ENOENT") console.error("Could not delete upload:", err.message);
  }
};

module.exports = { removeUpload, uploadsRoot };
