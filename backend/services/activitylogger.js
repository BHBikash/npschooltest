const ActivityLog = require("../models/activitylog");

// Call this from a controller right after a successful create/update/delete.
// Fails silently (logs to console) so a logging hiccup never breaks the actual request.
const logActivity = async (req, module, action, description) => {
  try {
    if (!req.user) return;
    await ActivityLog.create({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.role,
      action,
      module,
      description
    });
  } catch (err) {
    console.error("Failed to log activity:", err.message);
  }
};

module.exports = logActivity;
