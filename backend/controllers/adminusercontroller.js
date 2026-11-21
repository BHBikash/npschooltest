const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/admin-users — superadmin only. Lists School Admins + the Super Admin itself.
const getAdminUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: { $in: ["admin", "superadmin"] } })
    .select("-password")
    .sort({ createdAt: -1 });
  res.json(users);
});

// POST /api/admin-users — superadmin only. Always creates role "admin" (School Admin) —
// a second superadmin can never be created through this screen.
const createAdminUser = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!name || name.length > 100) {
    res.status(400);
    throw new Error("Please enter the admin's name");
  }
  if (!EMAIL_PATTERN.test(email)) {
    res.status(400);
    throw new Error("Please enter a valid email address");
  }
  if (password.length < 8) {
    res.status(400);
    throw new Error("The password must be at least 8 characters");
  }

  const emailTaken = await User.findOne({ email });
  if (emailTaken) {
    res.status(400);
    throw new Error("Email already in use");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "admin"
  });

  res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
});

// DELETE /api/admin-users/:id — superadmin only. Refuses to delete a superadmin account
// (that requires direct database access as a safety measure).
const deleteAdminUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Admin not found");
  }

  if (user.role === "superadmin") {
    res.status(403);
    throw new Error("Super Admin accounts cannot be removed from this screen");
  }

  await user.deleteOne();
  res.json({ message: "Admin removed" });
});

module.exports = { getAdminUsers, createAdminUser, deleteAdminUser };
