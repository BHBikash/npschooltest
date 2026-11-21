const asyncHandler = require("express-async-handler");
const TransportRoute = require("../models/route");
const logActivity = require("../services/activitylogger");

const getRoutes = asyncHandler(async (req, res) => {
  const routes = await TransportRoute.find().sort({ createdAt: -1 });
  res.json(routes);
});

const createRoute = asyncHandler(async (req, res) => {
  const { routeName, vehicleNumber, timing, stops, assignedStaff } = req.body;

  const route = new TransportRoute({
    routeName,
    vehicleNumber,
    timing,
    stops,
    assignedStaff
  });

  const saved = await route.save();
  await logActivity(req, "Route", "create", `Added transport route: ${saved.routeName.en}`);
  res.status(201).json(saved);
});

const updateRoute = asyncHandler(async (req, res) => {
  const route = await TransportRoute.findById(req.params.id);
  if (!route) {
    res.status(404);
    throw new Error("Route not found");
  }

  const { routeName, vehicleNumber, timing, stops, assignedStaff } = req.body;

  if (routeName) route.routeName = routeName;
  if (vehicleNumber) route.vehicleNumber = vehicleNumber;
  if (timing) route.timing = timing;
  if (stops) route.stops = stops;
  if (assignedStaff) route.assignedStaff = assignedStaff;

  const updated = await route.save();
  await logActivity(req, "Route", "update", `Updated transport route: ${updated.routeName.en}`);
  res.json(updated);
});

const deleteRoute = asyncHandler(async (req, res) => {
  const route = await TransportRoute.findById(req.params.id);
  if (!route) {
    res.status(404);
    throw new Error("Route not found");
  }
  await route.deleteOne();
  await logActivity(req, "Route", "delete", `Deleted transport route: ${route.routeName.en}`);
  res.json({ message: "Route deleted" });
});

module.exports = { getRoutes, createRoute, updateRoute, deleteRoute };
