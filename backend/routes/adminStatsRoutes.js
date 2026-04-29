const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const adminStatsController = require("../controllers/adminStatsController");

router.get("/", authMiddleware, adminStatsController.getAdminStats);

module.exports = router;