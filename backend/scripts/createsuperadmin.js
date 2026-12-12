// One-time helper: creates the first Super Admin, or resets the password of an existing account.
// Run it from the backend folder:   node scripts/createsuperadmin.js
try {
  // Same DNS setting as server.js, so the connection to Atlas works the same way
  require("dns").setServers(["1.1.1.1", "8.8.8.8"]);
} catch (err) {
  // ignore — not essential
}
require("dotenv").config();
const readline = require("readline");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (question) => new Promise((resolve) => rl.question(question, resolve));

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing in backend/.env");
    process.exit(1);
  }

  const name = (await ask("Full name: ")).trim();
  const email = (await ask("Email: ")).trim().toLowerCase();
  const password = await ask("Password (at least 8 characters, shown as you type): ");
  rl.close();

  if (!name || !email || password.length < 8) {
    console.error("Name and email are required, and the password needs at least 8 characters.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to database "${mongoose.connection.name}".`);

  const hashed = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });

  if (existing) {
    // Account already there: just set the new password
    existing.password = hashed;
    await existing.save();
    console.log(`Password updated for ${existing.email} (role: ${existing.role}).`);
  } else {
    const superAdmin = await User.findOne({ role: "superadmin" });
    if (superAdmin) {
      console.error(
        `A Super Admin already exists (${superAdmin.email}). Use that email to reset its password, or sign in with it.`
      );
      await mongoose.disconnect();
      process.exit(1);
    }

    await User.create({ name, email, password: hashed, role: "superadmin" });
    console.log(`Super Admin created for ${email}.`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
