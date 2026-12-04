const asyncHandler = require("express-async-handler");
const { queryString } = require("../utils/query");
const Staff = require("../models/staff");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");
const { removeUpload } = require("../services/filestorage");

const getStaff = asyncHandler(async (req, res) => {
  const category = queryString(req.query.category);
  const filter = category ? { category } : {};
  const staff = await Staff.find(filter).sort({ serial: 1, createdAt: -1 });
  res.json(staff);
});

// POST /api/staff/upload-photo — admin only. Returns the uploaded photo's URL.
const uploadStaffPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No photo uploaded");
  }
  res.json({ url: `/uploads/staff/${req.file.filename}` });
});

const createStaff = asyncHandler(async (req, res) => {
  const { serial, name, designation, category, subject, photo, contact, bio } = req.body;

  const staffMember = new Staff({
    serial,
    name,
    designation,
    category,
    subject,
    photo,
    contact,
    bio: await fillBilingualDraft({ ...bio })
  });

  const saved = await staffMember.save();
  await logActivity(req, "Staff", "create", `Added staff member: ${saved.name.en}`);
  res.status(201).json(saved);
});

const updateStaff = asyncHandler(async (req, res) => {
  const staffMember = await Staff.findById(req.params.id);
  if (!staffMember) {
    res.status(404);
    throw new Error("Staff member not found");
  }

  const { serial, name, designation, category, subject, photo, contact, bio } = req.body;

  if (serial !== undefined) staffMember.serial = serial;
  if (name) staffMember.name = name;
  if (designation) staffMember.designation = designation;
  if (category) staffMember.category = category;
  if (subject) staffMember.subject = subject;
  const oldPhoto = staffMember.photo;
  if (photo !== undefined) staffMember.photo = photo;
  if (contact !== undefined) staffMember.contact = contact;
  if (bio) staffMember.bio = await fillBilingualDraft({ ...bio });

  const updated = await staffMember.save();
  if (oldPhoto && oldPhoto !== updated.photo) await removeUpload(oldPhoto);
  await logActivity(req, "Staff", "update", `Updated staff member: ${updated.name.en}`);
  res.json(updated);
});

const deleteStaff = asyncHandler(async (req, res) => {
  const staffMember = await Staff.findById(req.params.id);
  if (!staffMember) {
    res.status(404);
    throw new Error("Staff member not found");
  }
  await staffMember.deleteOne();
  await removeUpload(staffMember.photo);
  await logActivity(req, "Staff", "delete", `Deleted staff member: ${staffMember.name.en}`);
  res.json({ message: "Staff member deleted" });
});

module.exports = { getStaff, uploadStaffPhoto, createStaff, updateStaff, deleteStaff };
