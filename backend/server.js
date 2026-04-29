const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ==================== Route Imports ====================
const authRoutes = require("./routes/authRoutes");
const customerRoutes = require("./routes/customerRoutes");
const lookupRoutes = require("./routes/lookupRoutes");
const userRoutes = require("./routes/userRoutes");
const roleRoutes = require("./routes/roleRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const settingRoutes = require("./routes/settingRoutes");
const logRoutes = require("./routes/logRoutes");
const adminStatsRoutes = require("./routes/adminStatsRoutes");
const financeRoutes = require("./routes/financeRoutes");
const hrRoutes = require("./routes/hrRoutes");

// ==================== Route Mounting ====================
app.use("/api/auth", authRoutes);            // Login
app.use("/api/customers", customerRoutes);   // Customer CRUD
app.use("/api", lookupRoutes);               // Countries, Packages, Status dropdowns

// Admin routes
app.use("/api/users", userRoutes);           // User management
app.use("/api/roles", roleRoutes);           // Role management
app.use("/api/permissions", permissionRoutes); // Permissions matrix
app.use("/api/settings", settingRoutes);      // System settings
app.use("/api/logs", logRoutes);              // Activity logs
app.use("/api/admin/stats", adminStatsRoutes); // Admin dashboard stats

// Finance and HR modules
app.use("/api/finance", financeRoutes);       // Transactions, Expenses, Invoices
app.use("/api/hr", hrRoutes);                 // Employees, Attendance, Salaries

// ==================== Start Server ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});