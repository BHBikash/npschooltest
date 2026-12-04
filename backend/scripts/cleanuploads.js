// Finds uploaded files that no record uses any more (for example a photo uploaded and then abandoned
// before saving) and optionally deletes them. Run from the backend folder:
//   node scripts/cleanuploads.js              (only lists them)
//   node scripts/cleanuploads.js --delete     (deletes them)
// Files uploaded in the last hour are never touched, since someone may still be filling in a form.
try {
  // Same DNS setting as server.js, so the connection to Atlas works the same way
  require("dns").setServers(["1.1.1.1", "8.8.8.8"]);
} catch (err) {
  // ignore — not essential
}
require("dotenv").config();
const fs = require("fs/promises");
const path = require("path");
const mongoose = require("mongoose");

const Notice = require("../models/notice");
const Staff = require("../models/staff");
const Alumni = require("../models/alumni");
const Topper = require("../models/topper");
const GalleryItem = require("../models/galleryitem");

const uploadsRoot = path.join(__dirname, "..", "uploads");
const doDelete = process.argv.includes("--delete");
const force = process.argv.includes("--force");
const ONE_HOUR = 60 * 60 * 1000;

const toKey = (publicPath) =>
  typeof publicPath === "string" && publicPath.startsWith("/uploads/")
    ? publicPath.replace(/^\/uploads\//, "")
    : null;

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in backend/.env");
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to database "${mongoose.connection.name}".`);

  // Every file some record still points at
  const used = new Set();
  const add = (publicPath) => {
    const key = toKey(publicPath);
    if (key) used.add(key);
  };
  (await Notice.find({}, "file.url").lean()).forEach((r) => add(r.file?.url));
  (await Staff.find({}, "photo").lean()).forEach((r) => add(r.photo));
  (await Alumni.find({}, "photo").lean()).forEach((r) => add(r.photo));
  (await Topper.find({}, "photo").lean()).forEach((r) => add(r.photo));
  (await GalleryItem.find({}, "imageUrl").lean()).forEach((r) => add(r.imageUrl));

  // Every file on disk
  const onDisk = [];
  const folders = await fs.readdir(uploadsRoot, { withFileTypes: true }).catch(() => []);
  for (const folder of folders) {
    if (!folder.isDirectory()) continue;
    for (const name of await fs.readdir(path.join(uploadsRoot, folder.name))) {
      const full = path.join(uploadsRoot, folder.name, name);
      const stat = await fs.stat(full);
      if (stat.isFile()) onDisk.push({ key: `${folder.name}/${name}`, full, size: stat.size, modified: stat.mtimeMs });
    }
  }

  const unused = onDisk.filter((f) => !used.has(f.key) && Date.now() - f.modified > ONE_HOUR);
  const bytes = unused.reduce((sum, f) => sum + f.size, 0);
  console.log(`${onDisk.length} file(s) on disk, ${used.size} used by records, ${unused.length} unused (${(bytes / 1048576).toFixed(1)} MB).`);
  unused.forEach((f) => console.log(`  unused: ${f.key}`));

  // Safety: if no record points at any file, this is probably the wrong database, not a clean-up job
  if (doDelete && used.size === 0 && onDisk.length > 0 && !force) {
    console.log("\nNo record uses any file. This looks like the wrong (or an empty) database, so nothing was deleted.");
    console.log("If you are sure, run again with --delete --force.");
  } else if (doDelete) {
    for (const f of unused) await fs.unlink(f.full);
    console.log(`\nDeleted ${unused.length} file(s).`);
  } else if (unused.length) {
    console.log("\nNothing deleted. Run again with --delete to remove them.");
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
