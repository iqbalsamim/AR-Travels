const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const permissionsController = require("../controllers/permissionsController");

router.get("/", authMiddleware, permissionsController.getPermissions);
router.get("/role/:roleId", authMiddleware, permissionsController.getRolePermissions);
router.put("/role/:roleId", authMiddleware, permissionsController.updateRolePermissions);

module.exports = router;