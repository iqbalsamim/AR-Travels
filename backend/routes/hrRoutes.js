const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const hrController = require("../controllers/hrController");

// Employees
router.get("/employees", authMiddleware, hrController.getEmployees);
router.post("/employees", authMiddleware, hrController.createEmployee);
router.put("/employees/:id", authMiddleware, hrController.updateEmployee);
router.delete("/employees/:id", authMiddleware, hrController.deleteEmployee);

// Attendance
router.get("/attendance", authMiddleware, hrController.getAttendance);
router.post("/attendance", authMiddleware, hrController.createAttendance);
router.put("/attendance/:id", authMiddleware, hrController.updateAttendance);  // <-- Add this
router.delete("/attendance/:id", authMiddleware, hrController.deleteAttendance); // <-- Add this

// Salaries
router.get("/salaries", authMiddleware, hrController.getSalaries);
router.post("/salaries", authMiddleware, hrController.createSalary);
router.put("/salaries/:id", authMiddleware, hrController.updateSalary);
router.delete("/salaries/:id", authMiddleware, hrController.deleteSalary);

module.exports = router;