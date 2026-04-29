const { sql, pool, poolConnect } = require("../config/db");

exports.getPermissions = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query("SELECT * FROM Permissions ORDER BY Category, Name");
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching permissions:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getRolePermissions = async (req, res) => {
  try {
    await poolConnect;
    const { roleId } = req.params;
    const result = await pool.request()
      .input("roleId", sql.Int, roleId)
      .query(`
        SELECT p.* FROM Permissions p
        INNER JOIN RolePermissions rp ON p.Id = rp.PermissionId
        WHERE rp.RoleId = @roleId
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching role permissions:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateRolePermissions = async (req, res) => {
  try {
    await poolConnect;
    const { roleId } = req.params;
    const { permissionIds } = req.body; // array of permission IDs

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Delete existing permissions for this role
      const request1 = new sql.Request(transaction);
      await request1.input("roleId", sql.Int, roleId).query("DELETE FROM RolePermissions WHERE RoleId = @roleId");

      // Insert new permissions
      if (permissionIds && permissionIds.length > 0) {
        const request2 = new sql.Request(transaction);
        const valueStrings = permissionIds.map((_, i) => `(@roleId, @p${i})`).join(",");
        for (let i = 0; i < permissionIds.length; i++) {
          request2.input(`p${i}`, sql.Int, permissionIds[i]);
        }
        await request2.input("roleId", sql.Int, roleId).query(`
          INSERT INTO RolePermissions (RoleId, PermissionId) VALUES ${valueStrings}
        `);
      }

      await transaction.commit();
      res.json({ message: "Role permissions updated successfully" });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error("Error updating role permissions:", err);
    res.status(500).json({ error: "Server error" });
  }
};