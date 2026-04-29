const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const logsController = require("../controllers/logsController");

router.get("/", authMiddleware, logsController.getLogs);

module.exports = router;