const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool, poolConnect, sql } = require("../config/db");

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    await poolConnect;
    const result = await pool
      .request()
      .input("email", sql.NVarChar, email)
      .query("SELECT * FROM Users WHERE Email = @email");

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = result.recordset[0];
    const isMatch = await bcrypt.compare(password, user.Password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Fetch permissions for the user's role
 // ... inside the login route after user is found
// Fetch permissions for the user's role
// After user authentication, fetch permissions
let permissions = [];
if (user.RoleId) {
  const permResult = await pool.request()
    .input("roleId", sql.Int, user.RoleId)
    .query(`
      SELECT p.Name
      FROM Permissions p
      INNER JOIN RolePermissions rp ON p.Id = rp.PermissionId
      WHERE rp.RoleId = @roleId
    `);
  permissions = permResult.recordset.map(p => p.Name);
}

const token = jwt.sign(
  { 
    id: user.Id, 
    role: user.Role, 
    name: user.Name,
    permissions: permissions   // ← must be included
  },
  process.env.JWT_SECRET,
  { expiresIn: "8h" }
);

    res.json({ token, role: user.Role, name: user.Name, permissions });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;