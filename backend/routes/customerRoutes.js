const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const customerController = require("../controllers/customerController");
const { sql, pool, poolConnect } = require("../config/db");

// All CRUD routes use the controller
router.post("/", authMiddleware, customerController.addCustomer);
router.get("/", authMiddleware, customerController.getCustomers);
router.get("/:id", authMiddleware, customerController.getCustomerById);
router.put("/:id", authMiddleware, customerController.updateCustomer);
router.delete("/:id", authMiddleware, customerController.deleteCustomer);

// Bulk operations (kept inline for now)
router.put("/bulk/status", authMiddleware, async (req, res) => {
  try {
    await poolConnect;
    const { customerIds, statusId } = req.body;
    if (!customerIds || customerIds.length === 0) {
      return res.status(400).json({ message: "No customers selected" });
    }

    const request = pool.request();
    const idParams = customerIds.map((id, index) => {
      request.input(`id${index}`, sql.Int, id);
      return `@id${index}`;
    });
    request.input("statusId", sql.Int, statusId);

    const query = `
      UPDATE Customer
      SET StatusId = @statusId
      WHERE Id IN (${idParams.join(",")})
    `;
    await request.query(query);
    res.json({ message: "Bulk status updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/bulk/fullpayment", authMiddleware, async (req, res) => {
  try {
    await poolConnect;
    const { customerIds } = req.body;
    if (!customerIds || customerIds.length === 0) {
      return res.status(400).json({ message: "No customers selected" });
    }

    const request = pool.request();
    const idParams = customerIds.map((id, index) => {
      request.input(`id${index}`, sql.Int, id);
      return `@id${index}`;
    });

    const query = `
      UPDATE Customer
      SET Received = Total
      WHERE Id IN (${idParams.join(",")})
    `;
    await request.query(query);
    res.json({ message: "Bulk full payment applied successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Dashboard routes
router.get("/dashboard/stats", authMiddleware, async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT
        COUNT(*) AS TotalCustomers,
        ISNULL(SUM(Price), 0) AS TotalRevenue,
        ISNULL(SUM(Price - Received), 0) AS TotalPending,
        ISNULL(SUM(CASE 
            WHEN CAST(CreatedDate AS DATE) = CAST(GETDATE() AS DATE) 
            THEN Price ELSE 0 END), 0) AS TodaySales
      FROM Customer
    `);
    res.json(result.recordset[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/dashboard/monthly-revenue", authMiddleware, async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT 
        DATENAME(MONTH, CreatedDate) AS MonthName,
        MONTH(CreatedDate) AS MonthNumber,
        SUM(Received) AS TotalRevenue
      FROM Customer
      WHERE YEAR(CreatedDate) = YEAR(GETDATE())
      GROUP BY MONTH(CreatedDate), DATENAME(MONTH, CreatedDate)
      ORDER BY MonthNumber
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;