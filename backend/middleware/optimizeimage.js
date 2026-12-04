const fs = require("fs/promises");
const sharp = require("sharp");

// Runs after the upload middleware. Shrinks the saved photo so it never takes more space or loading time
// than it needs to: it is scaled down to `maxWidth` (never enlarged), compressed, rotated upright using
// its camera orientation, and stripped of hidden data such as GPS location. PDFs are left alone.
// Decoding the file also proves it really is an image, so a renamed non-image file is rejected.
const optimizeImage = (maxWidth = 1600, quality = 80) => async (req, res, next) => {
  const file = req.file;
  if (!file || !["image/jpeg", "image/png"].includes(file.mimetype)) return next();

  const temporary = `${file.path}.tmp`;
  try {
    let image = sharp(file.path)
      .rotate()
      .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true });

    image = file.mimetype === "image/png" ? image.png({ compressionLevel: 9 }) : image.jpeg({ quality, mozjpeg: true });

    await image.toFile(temporary);

    // Keep the smaller of the two (a small, already-compressed photo can come out larger)
    const [original, optimized] = await Promise.all([fs.stat(file.path), fs.stat(temporary)]);
    if (optimized.size < original.size) {
      await fs.rename(temporary, file.path);
      file.size = optimized.size;
    } else {
      await fs.unlink(temporary);
    }
    return next();
  } catch (err) {
    await fs.unlink(temporary).catch(() => {});
    await fs.unlink(file.path).catch(() => {});
    const rejected = new Error("That file isn't a valid image");
    rejected.statusCode = 400;
    return next(rejected);
  }
};

module.exports = optimizeImage;
