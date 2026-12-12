// Saves a copy of the whole database as JSON files, so a lost or damaged database can be put back.
// Run from the backend folder:
//   node scripts/backup.js                    saves to backups/<date>_<time>/
//   node scripts/backup.js --with-uploads     also copies the uploads folder (photos and notice files)
//   node scripts/backup.js --keep=10          afterwards, deletes all but the 10 newest backups
// Copy the backups folder somewhere safe (another computer, a USB drive, cloud storage) from time to time.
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

const backupsRoot = path.join(__dirname, "..", "backups");
const uploadsRoot = path.join(__dirname, "..", "uploads");
const withUploads = process.argv.includes("--with-uploads");
const keepArg = process.argv.find((arg) => arg.startsWith("--keep="));
const keep = keepArg ? parseInt(keepArg.split("=")[1], 10) : 0;

// Extended JSON keeps IDs and dates exactly as they are, so a restore puts back identical data
const getEJSON = () => {
  const fromMongoose = mongoose.mongo && mongoose.mongo.BSON && mongoose.mongo.BSON.EJSON;
  if (fromMongoose) return fromMongoose;
  try {
    return require("bson").EJSON;
  } catch (err) {
    throw new Error("Could not find the EJSON tool. Run `npm install` in the backend folder and try again.");
  }
};

const two = (n) => String(n).padStart(2, "0");
const timestamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}`;
};

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in backend/.env");
  const EJSON = getEJSON();

  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  console.log(`Connected to database "${mongoose.connection.name}".`);

  const folder = path.join(backupsRoot, timestamp());
  await fs.mkdir(folder, { recursive: true });

  const counts = {};
  const collections = await db.listCollections({}, { nameOnly: true }).toArray();
  for (const { name } of collections) {
    if (name.startsWith("system.")) continue;
    const docs = await db.collection(name).find({}).toArray();
    await fs.writeFile(path.join(folder, `${name}.json`), EJSON.stringify(docs, undefined, 2, { relaxed: false }));
    counts[name] = docs.length;
  }

  if (withUploads) {
    await fs.cp(uploadsRoot, path.join(folder, "uploads"), { recursive: true }).catch(() => {
      console.log("No uploads folder to copy.");
    });
  }

  await fs.writeFile(
    path.join(folder, "backup-info.json"),
    JSON.stringify({ database: mongoose.connection.name, savedAt: new Date().toISOString(), counts, withUploads }, null, 2)
  );

  console.log(`\nSaved to ${path.relative(process.cwd(), folder) || folder}`);
  Object.entries(counts).forEach(([name, count]) => console.log(`  ${name}: ${count} record(s)`));

  // Optional tidy-up of old backups (folder names start with the date, so alphabetical = oldest first)
  if (keep > 0) {
    const all = (await fs.readdir(backupsRoot, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
    for (const old of all.slice(0, Math.max(0, all.length - keep))) {
      await fs.rm(path.join(backupsRoot, old), { recursive: true, force: true });
      console.log(`Deleted old backup ${old}`);
    }
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
