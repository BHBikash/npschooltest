const express = require("express");
const router = express.Router();
const { getPublicKey, subscribe, unsubscribe, countSubscribers } = require("../controllers/pushcontroller");
const { protect } = require("../middleware/authmiddleware");
const roleGuard = require("../middleware/roleguard");

router.get("/public-key", getPublicKey);
router.post("/subscribe", subscribe);
router.post("/unsubscribe", unsubscribe);
router.get("/count", protect, roleGuard("admin", "superadmin"), countSubscribers);

module.exports = router;
