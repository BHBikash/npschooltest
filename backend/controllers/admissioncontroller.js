const asyncHandler = require("express-async-handler");
const Admission = require("../models/admission");
const logActivity = require("../services/activitylogger");

const CONTACT_PATTERN = /^[0-9\u09E6-\u09EF+\-\s()]{6,20}$/; // English or Bengali digits

const clean = (value, max) => String(value || "").trim().slice(0, max);

// POST /api/admissions — public. Returns only a confirmation, never the saved record.
const createAdmission = asyncHandler(async (req, res) => {
  const { applicantName, gradeAppliedFor, guardianName, contact, submittedBy, language, website } = req.body;

  // Hidden "website" field: real visitors never see it, so anything in it means a bot.
  // Pretend it worked and save nothing.
  if (website) {
    return res.status(201).json({ message: "Application submitted successfully" });
  }

  const data = {
    applicantName: clean(applicantName, 100),
    gradeAppliedFor: clean(gradeAppliedFor, 40),
    guardianName: clean(guardianName, 100),
    contact: clean(contact, 20),
    submittedBy: clean(submittedBy, 200),
    language: language === "bn" ? "bn" : "en"
  };

  if (!data.applicantName || !data.gradeAppliedFor || !data.guardianName || !data.contact) {
    res.status(400);
    throw new Error("Please fill in all the required fields");
  }
  if (!CONTACT_PATTERN.test(data.contact)) {
    res.status(400);
    throw new Error("Please enter a valid contact number");
  }

  await Admission.create(data);
  res.status(201).json({ message: "Application submitted successfully" });
});

// GET /api/admissions?contacted=false — admin only, newest first
const getAdmissions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.contacted === "true") filter.contacted = true;
  if (req.query.contacted === "false") filter.contacted = false;

  const admissions = await Admission.find(filter).sort({ submittedAt: -1 });
  res.json(admissions);
});

// PUT /api/admissions/:id — admin only. Body may include { contacted, visitDate, remarks }.
const updateAdmission = asyncHandler(async (req, res) => {
  const admission = await Admission.findById(req.params.id);
  if (!admission) {
    res.status(404);
    throw new Error("Application not found");
  }

  const { contacted, visitDate, remarks } = req.body;
  let description = `Updated visit date / note for ${admission.applicantName}'s application`;

  if (contacted !== undefined) {
    const value = Boolean(contacted);
    if (value !== admission.contacted) {
      admission.contacted = value;
      admission.contactedAt = value ? new Date() : null;
      admission.contactedBy = value ? req.user.name : "";
      description = `Marked ${admission.applicantName}'s application as ${value ? "contacted" : "not contacted"}`;
    }
  }

  if (visitDate !== undefined) {
    if (!visitDate) {
      admission.visitDate = null;
    } else {
      const date = new Date(visitDate);
      if (Number.isNaN(date.getTime())) {
        res.status(400);
        throw new Error("Invalid visit date");
      }
      admission.visitDate = date;
    }
  }

  if (remarks !== undefined) {
    admission.remarks = clean(remarks, 500);
  }

  const updated = await admission.save();
  await logActivity(req, "Admission", "update", description);
  res.json(updated);
});

// DELETE /api/admissions/:id — admin only
const deleteAdmission = asyncHandler(async (req, res) => {
  const admission = await Admission.findById(req.params.id);
  if (!admission) {
    res.status(404);
    throw new Error("Application not found");
  }

  await admission.deleteOne();
  await logActivity(req, "Admission", "delete", `Deleted the application from ${admission.applicantName}`);
  res.json({ message: "Application deleted" });
});

module.exports = { createAdmission, getAdmissions, updateAdmission, deleteAdmission };
