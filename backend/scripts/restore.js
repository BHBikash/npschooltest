// Puts a backup made by backup.js back into the database. It only SHOWS what it would do unless you add --apply.
// Run from the backend folder:
//   node scripts/restore.js backups/2026-12-10_1432                   shows the plan, changes nothing
//   node scripts/restore.js backups/2026-12-10_1432 --apply           restores into collections that are empty
//   node scripts/restore.js backups/2026-12-10_1432 --apply --replace also replaces collections that already have data
// If the backup contains an uploads folder, its files are copied back too (existing files are never overwritten).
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

const uploadsRoot = path.join(__dirname, "..", "uploads");
const args = process.argv.slice(2);
const folderArg = args.find((arg) => !arg.startsWith("--"));
const apply = args.includes("--apply");
const replace = args.includes("--replace");

const getEJSON = () => {
  const fromMongoose = mongoose.mongo && mongoose.mongo.BSON && mongoose.mongo.BSON.EJSON;
  if (fromMongoose) return fromMongoose;
  try {
    return require("bson").EJSON;
  } catch (err) {
    throw new Error("Could not find the EJSON tool. Run `npm install` in the backend folder and try again.");
  }
};

const run = async () => {
  if (!folderArg) throw new Error("Tell me which backup to use, e.g.  node scripts/restore.js backups/2026-12-10_1432");
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in backend/.env");
  const EJSON = getEJSON();

  const folder = path.resolve(folderArg);
  const files = (await fs.readdir(folder)).filter((f) => f.endsWith(".json") && f !== "backup-info.json");
  if (files.length === 0) throw new Error(`No collection files found in ${folder}`);

  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  console.log(`Connected to database "${mongoose.connection.name}".`);
  console.log(apply ? "Mode: APPLY (changes will be made)\n" : "Mode: preview only (add --apply to make changes)\n");

  for (const file of files) {
    const name = path.basename(file, ".json");
    const docs = EJSON.parse(await fs.readFile(path.join(folder, file), "utf8"));
    const existing = await db.collection(name).countDocuments();
    const label = `${name}: ${docs.length} record(s) in backup, ${existing} in database now`;

    if (docs.length === 0) {
      console.log(`${label} -> nothing to restore`);
    } else if (existing > 0 && !replace) {
      console.log(`${label} -> SKIPPED (already has data; add --replace to overwrite it)`);
    } else if (!apply) {
      console.log(`${label} -> would ${existing > 0 ? "replace with" : "restore"} ${docs.length} record(s)`);
    } else {
      if (existing > 0) await db.collection(name).drop();
      await db.collection(name).insertMany(docs, { ordered: false });
      console.log(`${label} -> restored ${docs.length} record(s)`);
    }
  }

  const backedUpUploads = path.join(folder, "uploads");
  const hasUploads = await fs.stat(backedUpUploads).then((s) => s.isDirectory(), () => false);
  if (hasUploads) {
    if (apply) {
      await fs.cp(backedUpUploads, uploadsRoot, { recursive: true, force: false, errorOnExist: false });
      console.log("\nUploaded files copied back (existing files were left alone).");
    } else {
      console.log("\nThe backup also contains uploaded files; they would be copied back.");
    }
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
