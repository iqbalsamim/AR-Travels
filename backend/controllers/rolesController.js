const { sql, pool, poolConnect } = require("../config/db");

// Get all roles
exports.getRoles = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query("SELECT * FROM Roles ORDER BY Id");
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching roles:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single role
exports.getRoleById = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query("SELECT * FROM Roles WHERE Id = @Id");
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Error fetching role:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Create role
exports.createRole = async (req, res) => {
  try {
    await poolConnect;
    const { name, description } = req.body;
    await pool.request()
      .input("name", sql.NVarChar, name)
      .input("description", sql.NVarChar, description)
      .query("INSERT INTO Roles (Name, Description) VALUES (@name, @description)");
    res.status(201).json({ message: "Role created successfully" });
  } catch (err) {
    console.error("Error creating role:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update role
exports.updateRole = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { name, description } = req.body;
    await pool.request()
      .input("Id", sql.Int, id)
      .input("name", sql.NVarChar, name)
      .input("description", sql.NVarChar, description)
      .query("UPDATE Roles SET Name = @name, Description = @description WHERE Id = @Id");
    res.json({ message: "Role updated successfully" });
  } catch (err) {
    console.error("Error updating role:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete role
exports.deleteRole = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    // Check if any users have this role
    const check = await pool.request()
      .input("roleId", sql.Int, id)
      .query("SELECT Id FROM Users WHERE RoleId = @roleId");
    if (check.recordset.length > 0) {
      return res.status(400).json({ message: "Cannot delete role because it is assigned to users" });
    }
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Roles WHERE Id = @Id");
    res.json({ message: "Role deleted successfully" });
  } catch (err) {
    console.error("Error deleting role:", err);
    res.status(500).json({ error: "Server error" });
  }
};