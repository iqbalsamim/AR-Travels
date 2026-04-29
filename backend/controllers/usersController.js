const { sql, pool, poolConnect } = require("../config/db");
const bcrypt = require("bcryptjs");

// Get all users
exports.getUsers = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT u.Id, u.Name, u.Email, u.RoleId, r.Name as RoleName, u.CreatedDate
      FROM Users u
      LEFT JOIN Roles r ON u.RoleId = r.Id
      ORDER BY u.Id DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single user by ID
exports.getUserById = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query(`
        SELECT u.Id, u.Name, u.Email, u.RoleId, r.Name as RoleName, u.CreatedDate
        FROM Users u
        LEFT JOIN Roles r ON u.RoleId = r.Id
        WHERE u.Id = @Id
      `);
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Create new user
exports.createUser = async (req, res) => {
  try {
    await poolConnect;
    const { name, email, password, roleId } = req.body;

    // Check if email already exists
    const check = await pool.request()
      .input("email", sql.NVarChar, email)
      .query("SELECT Id FROM Users WHERE Email = @email");
    if (check.recordset.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.request()
      .input("name", sql.NVarChar, name)
      .input("email", sql.NVarChar, email)
      .input("password", sql.NVarChar, hashedPassword)
      .input("roleId", sql.Int, roleId || null)
      .query(`
        INSERT INTO Users (Name, Email, Password, RoleId)
        VALUES (@name, @email, @password, @roleId)
      `);

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { name, email, password, roleId } = req.body;

    const request = pool.request()
      .input("Id", sql.Int, id)
      .input("name", sql.NVarChar, name)
      .input("email", sql.NVarChar, email)
      .input("roleId", sql.Int, roleId || null);

    let query = "UPDATE Users SET Name = @name, Email = @email, RoleId = @roleId";
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      request.input("password", sql.NVarChar, hashedPassword);
      query += ", Password = @password";
    }
    query += " WHERE Id = @Id";

    await request.query(query);
    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Users WHERE Id = @Id");
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Server error" });
  }
};