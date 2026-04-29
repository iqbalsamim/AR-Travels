const { sql, pool, poolConnect } = require("../config/db");

// Get paginated logs
exports.getLogs = async (req, res) => {
  try {
    await poolConnect;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await pool.request().query("SELECT COUNT(*) as total FROM Logs");
    const total = countResult.recordset[0].total;

    // Get logs with pagination
    const result = await pool.request()
      .input("offset", sql.Int, offset)
      .input("limit", sql.Int, limit)
      .query(`
        SELECT Id, UserId, UserName, Action, EntityType, EntityId, Details, Timestamp
        FROM Logs
        ORDER BY Timestamp DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    res.json({
      logs: result.recordset,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error("Error fetching logs:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Optional: Add a log entry (can be called from other controllers)
exports.addLog = async (userId, userName, action, entityType, entityId, details) => {
  try {
    await poolConnect;
    await pool.request()
      .input("userId", sql.Int, userId)
      .input("userName", sql.NVarChar, userName)
      .input("action", sql.NVarChar, action)
      .input("entityType", sql.NVarChar, entityType)
      .input("entityId", sql.Int, entityId)
      .input("details", sql.NVarChar, details)
      .query(`
        INSERT INTO Logs (UserId, UserName, Action, EntityType, EntityId, Details)
        VALUES (@userId, @userName, @action, @entityType, @entityId, @details)
      `);
  } catch (err) {
    console.error("Error adding log:", err);
  }
};