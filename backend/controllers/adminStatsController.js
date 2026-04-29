const { sql, pool, poolConnect } = require("../config/db");

exports.getAdminStats = async (req, res) => {
  try {
    await poolConnect;

    // Get counts
    const userCount = await pool.request().query("SELECT COUNT(*) as count FROM Users");
    const roleCount = await pool.request().query("SELECT COUNT(*) as count FROM Roles");

    // For active sessions – we can use a placeholder or maybe query a sessions table if exists.
    // Here we'll just return 0 as placeholder.
    const activeSessions = 0;

    // System health – could check database connectivity, etc. For now, return "Good".
    const systemHealth = "Good";

    res.json({
      totalUsers: userCount.recordset[0].count,
      totalRoles: roleCount.recordset[0].count,
      activeSessions,
      systemHealth
    });
  } catch (err) {
    console.error("Error fetching admin stats:", err);
    res.status(500).json({ error: "Server error" });
  }
};