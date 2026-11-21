const express = require("express");
const router = express.Router();
const { getRoutes, createRoute, updateRoute, deleteRoute } = require("../controllers/routecontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/", getRoutes);
router.post("/", protect, roleGuard("admin", "superadmin"), createRoute);
router.put("/:id", protect, roleGuard("admin", "superadmin"), updateRoute);
router.delete("/:id", protect, roleGuard("admin", "superadmin"), deleteRoute);

module.exports = router;
