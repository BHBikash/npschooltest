const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });

// Failed sign-ins are counted per email. After 5 wrong passwords that email is locked out for
// 15 minutes, which stops anyone guessing passwords. Kept in memory, so a server restart clears it.
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const failedLogins = new Map(); // email -> { count, firstAt, lockedUntil }

const getLock = (email) => {
  const entry = failedLogins.get(email);
  return entry && entry.lockedUntil && entry.lockedUntil > Date.now() ? entry : null;
};

const recordFailure = (email) => {
  const now = Date.now();
  const entry = failedLogins.get(email);

  // Start a fresh count if there's none yet or the earlier one has run out
  if (!entry || now - entry.firstAt > LOCK_MS) {
    failedLogins.set(email, { count: 1, firstAt: now, lockedUntil: null });
  } else {
    entry.count += 1;
    if (entry.count >= MAX_FAILED_ATTEMPTS) entry.lockedUntil = now + LOCK_MS;
  }

  // Keep the list from growing forever
  if (failedLogins.size > 1000) {
    for (const [key, value] of failedLogins) {
      if (now - value.firstAt > LOCK_MS) failedLogins.delete(key);
    }
  }
};

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  const lock = getLock(email);
  if (lock) {
    const minutes = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
    res.status(429);
    throw new Error(`Too many failed sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
  }

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    recordFailure(email);
    res.status(401);
    throw new Error("Invalid email or password");
  }

  failedLogins.delete(email);

  res.json({
    _id: user._id,
    name: user.name,
    role: user.role,
    token: generateToken(user._id)
  });
});

// GET /api/auth/me — confirms the saved login token is real and the account still exists.
// The admin panel calls this when it opens, so a saved login can't be faked in the browser.
const getMe = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error("This account no longer exists");
  }
  res.json({ _id: req.user._id, name: req.user.name, role: req.user.role });
});

// PUT /api/auth/password — a signed-in admin changes their own password
const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");

  if (newPassword.length < 8) {
    res.status(400);
    throw new Error("The new password must be at least 8 characters");
  }
  if (newPassword === currentPassword) {
    res.status(400);
    throw new Error("The new password must be different from the current one");
  }

  const user = await User.findById(req.user._id); // req.user has no password field, so load it again
  const email = user.email;

  // Wrong current passwords count toward the same lockout as the sign-in page
  const lock = getLock(email);
  if (lock) {
    const minutes = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
    res.status(429);
    throw new Error(`Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
  }

  // 400, not 401: a 401 would make the admin panel think the login expired and sign them out
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    recordFailure(email);
    res.status(400);
    throw new Error("The current password is incorrect");
  }

  failedLogins.delete(email);
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  res.json({ message: "Password changed" });
});

module.exports = { login, getMe, changePassword };
