const { sql, pool, poolConnect } = require("../config/db");

// Get all settings (as key-value object)
exports.getSettings = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query("SELECT [Key], [Value] FROM Settings");
    const settings = {};
    result.recordset.forEach(row => {
      settings[row.Key] = row.Value;
    });
    res.json(settings);
  } catch (err) {
    console.error("Error fetching settings:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update settings (bulk update)
exports.updateSettings = async (req, res) => {
  try {
    await poolConnect;
    const settings = req.body; // object with key-value pairs

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      for (const [key, value] of Object.entries(settings)) {
        const request = new sql.Request(transaction);
        await request
          .input("key", sql.NVarChar, key)
          .input("value", sql.NVarChar, value)
          .query(`
            IF EXISTS (SELECT 1 FROM Settings WHERE [Key] = @key)
              UPDATE Settings SET [Value] = @value, UpdatedDate = GETDATE() WHERE [Key] = @key
            ELSE
              INSERT INTO Settings ([Key], [Value]) VALUES (@key, @value)
          `);
      }
      await transaction.commit();
      res.json({ message: "Settings updated successfully" });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error("Error updating settings:", err);
    res.status(500).json({ error: "Server error" });
  }
};