const asyncHandler = require("express-async-handler");
const { queryString } = require("../utils/query");
const ActivityLog = require("../models/activitylog");

// GET /api/activity?limit=20&userId=... — superadmin only
// Excludes superadmin's own actions — this feed is for monitoring school admins only
const getActivityLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 200);

  const filter = { role: { $ne: "superadmin" } };
  const userId = queryString(req.query.userId);
  if (userId) filter.user = userId;

  const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json(logs);
});

module.exports = { getActivityLogs };