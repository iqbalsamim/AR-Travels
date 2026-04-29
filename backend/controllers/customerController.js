const { sql, pool, poolConnect } = require("../config/db");

// Map frontend field names to SQL data types (for dynamic updates)
const typeMap = {
  FirstName: sql.NVarChar,
  LastName: sql.NVarChar,
  PackageId: sql.Int,
  CountryId: sql.Int,
  StatusId: sql.Int,
  Passport: sql.NVarChar,
  Price: sql.Decimal(18,2),
  CostPrice: sql.Decimal(18,2),   // <-- new field
  Qty: sql.Int,
  Received: sql.Decimal(18,2),
  Total: sql.Decimal(18,2),
  Pending: sql.Decimal(18,2),
  Duration: sql.NVarChar,
  Remarks: sql.NVarChar,
  Date: sql.Date,
};

// ---------------------- ADD CUSTOMER ----------------------
exports.addCustomer = async (req, res) => {
  try {
    await poolConnect;
    const {
      FirstName, LastName, PackageId, CountryId, StatusId,
      Passport, Price, CostPrice, Qty, Received, Total, Pending,
      Duration, Remarks, Date
    } = req.body;

    await pool.request()
      .input("FirstName", sql.NVarChar, FirstName)
      .input("LastName", sql.NVarChar, LastName)
      .input("PackageId", sql.Int, PackageId)
      .input("CountryId", sql.Int, CountryId)
      .input("StatusId", sql.Int, StatusId)
      .input("Passport", sql.NVarChar, Passport)
      .input("Price", sql.Decimal(18,2), Price)
      .input("CostPrice", sql.Decimal(18,2), CostPrice)      // <-- new
      .input("Qty", sql.Int, Qty)
      .input("Received", sql.Decimal(18,2), Received)
      .input("Total", sql.Decimal(18,2), Total)
      .input("Pending", sql.Decimal(18,2), Pending)
      .input("Duration", sql.NVarChar, Duration)
      .input("Remarks", sql.NVarChar, Remarks)
      .input("Date", sql.Date, Date)
      .query(`
        INSERT INTO Customer
        (FirstName, LastName, PackageId, CountryId, StatusId,
         Passport, Price, CostPrice, Qty, Received, Total, Pending,
         Duration, Remarks, Date)
        VALUES
        (@FirstName, @LastName, @PackageId, @CountryId, @StatusId,
         @Passport, @Price, @CostPrice, @Qty, @Received, @Total, @Pending,
         @Duration, @Remarks, @Date)
      `);

    res.status(201).json({ message: "Customer Added Successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};

// ---------------------- GET ALL CUSTOMERS ----------------------
exports.getCustomers = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT 
        c.Id, c.FirstName, c.LastName,
        p.Name AS PackageName, co.Name AS CountryName, s.Name AS StatusName,
        c.Passport, c.Price, c.CostPrice, c.Qty, c.Total, c.Received, c.Pending,
        c.Duration, c.Remarks, c.Date, c.CreatedDate
      FROM Customer c
      INNER JOIN Package p ON c.PackageId = p.Id
      INNER JOIN Country co ON c.CountryId = co.Id
      INNER JOIN Status s ON c.StatusId = s.Id
      ORDER BY c.Id DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};

// ---------------------- GET CUSTOMER BY ID ----------------------
exports.getCustomerById = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query(`
        SELECT 
          c.Id, c.FirstName, c.LastName, c.PackageId, c.CountryId, c.StatusId,
          p.Name AS PackageName, co.Name AS CountryName, s.Name AS StatusName,
          c.Passport, c.Price, c.CostPrice, c.Qty, c.Total, c.Received, c.Pending,
          c.Duration, c.Remarks, c.Date, c.CreatedDate
        FROM Customer c
        INNER JOIN Package p ON c.PackageId = p.Id
        INNER JOIN Country co ON c.CountryId = co.Id
        INNER JOIN Status s ON c.StatusId = s.Id
        WHERE c.Id = @Id
      `);
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};

// ---------------------- UPDATE CUSTOMER (Partial) ----------------------
exports.updateCustomer = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const updates = req.body; // object with fields to update

    // Build dynamic update query
    const request = pool.request().input("Id", sql.Int, id);
    const setClauses = [];

    for (const [key, value] of Object.entries(updates)) {
      // Only include fields that exist in typeMap (to avoid SQL injection)
      if (typeMap[key]) {
        setClauses.push(`${key} = @${key}`);
        request.input(key, typeMap[key], value);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const query = `UPDATE Customer SET ${setClauses.join(", ")} WHERE Id = @Id`;
    await request.query(query);

    res.json({ message: "Customer Updated Successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};

// ---------------------- DELETE CUSTOMER ----------------------
exports.deleteCustomer = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Customer WHERE Id=@Id");
    res.json({ message: "Customer Deleted Successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};