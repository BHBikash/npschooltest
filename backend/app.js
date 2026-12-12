const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const errorHandler = require("./middleware/errorhandler");

const authRoutes = require("./routes/authroutes");
const noticeRoutes = require("./routes/noticeroutes");
const topperRoutes = require("./routes/topperroutes");
const alumniRoutes = require("./routes/alumniroutes");
const eventRoutes = require("./routes/eventroutes");
const galleryRoutes = require("./routes/galleryroutes");
const staffRoutes = require("./routes/staffroutes");
const routeRoutes = require("./routes/routeroutes");
const admissionRoutes = require("./routes/admissionroutes");
const activityRoutes = require("./routes/activityroutes");
const adminUserRoutes = require("./routes/adminuserroutes");
const routineRoutes = require("./routes/routineroutes");
const calendarRoutes = require("./routes/calendarroutes");
const pushRoutes = require("./routes/pushroutes");

const app = express();

// CLIENT_URL can list several website addresses (public site + admin subdomain), comma-separated
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Security headers. The content policy is off here because this server only sends data and files;
// uploaded images must stay loadable from the website, which runs on a different address.
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (notice attachments, staff photos, etc.) as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/toppers", topperRoutes);
app.use("/api/alumni", alumniRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/routes", routeRoutes); // school transport routes
app.use("/api/admissions", admissionRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/admin-users", adminUserRoutes);
app.use("/api/routine", routineRoutes); // class routine tables
app.use("/api/calendar", calendarRoutes); // academic calendar entries
app.use("/api/push", pushRoutes); // notice alerts (push notifications)

app.use("/api", (req, res) => res.status(404).json({ success: false, message: "Route not found" }));

app.use(errorHandler);

module.exports = app;
