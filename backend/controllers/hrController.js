const { sql, pool, poolConnect } = require("../config/db");

// ========== Employees ==========
exports.getEmployees = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query("SELECT * FROM Employees ORDER BY Id DESC");
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    await poolConnect;
    const { EmployeeCode, FirstName, LastName, Email, Phone, Position, Department, HireDate, Salary } = req.body;
    await pool.request()
      .input("EmployeeCode", sql.NVarChar, EmployeeCode)
      .input("FirstName", sql.NVarChar, FirstName)
      .input("LastName", sql.NVarChar, LastName)
      .input("Email", sql.NVarChar, Email)
      .input("Phone", sql.NVarChar, Phone)
      .input("Position", sql.NVarChar, Position)
      .input("Department", sql.NVarChar, Department)
      .input("HireDate", sql.Date, HireDate)
      .input("Salary", sql.Decimal(18,2), Salary)
      .query(`
        INSERT INTO Employees (EmployeeCode, FirstName, LastName, Email, Phone, Position, Department, HireDate, Salary)
        VALUES (@EmployeeCode, @FirstName, @LastName, @Email, @Phone, @Position, @Department, @HireDate, @Salary)
      `);
    res.status(201).json({ message: "Employee created successfully" });
  } catch (err) {
    console.error("Error creating employee:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { EmployeeCode, FirstName, LastName, Email, Phone, Position, Department, HireDate, Salary } = req.body;
    await pool.request()
      .input("Id", sql.Int, id)
      .input("EmployeeCode", sql.NVarChar, EmployeeCode)
      .input("FirstName", sql.NVarChar, FirstName)
      .input("LastName", sql.NVarChar, LastName)
      .input("Email", sql.NVarChar, Email)
      .input("Phone", sql.NVarChar, Phone)
      .input("Position", sql.NVarChar, Position)
      .input("Department", sql.NVarChar, Department)
      .input("HireDate", sql.Date, HireDate)
      .input("Salary", sql.Decimal(18,2), Salary)
      .query(`
        UPDATE Employees
        SET EmployeeCode = @EmployeeCode, FirstName = @FirstName, LastName = @LastName,
            Email = @Email, Phone = @Phone, Position = @Position,
            Department = @Department, HireDate = @HireDate, Salary = @Salary
        WHERE Id = @Id
      `);
    res.json({ message: "Employee updated successfully" });
  } catch (err) {
    console.error("Error updating employee:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Employees WHERE Id = @Id");
    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    console.error("Error deleting employee:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ========== Attendance ==========
exports.getAttendance = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT a.*, e.FirstName + ' ' + e.LastName AS EmployeeName
      FROM Attendance a
      JOIN Employees e ON a.EmployeeId = e.Id
      ORDER BY a.Date DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching attendance:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ========== Attendance ==========
exports.createAttendance = async (req, res) => {
  try {
    await poolConnect;
    const { EmployeeId, Date, CheckIn, CheckOut, Status, Remarks } = req.body;

    await pool.request()
      .input("EmployeeId", sql.Int, EmployeeId)
      .input("Date", sql.Date, Date)
      .input("CheckIn", sql.NVarChar, CheckIn || null)  // Accept string, let SQL convert
      .input("CheckOut", sql.NVarChar, CheckOut || null)
      .input("Status", sql.NVarChar, Status)
      .input("Remarks", sql.NVarChar, Remarks)
      .query(`
        INSERT INTO Attendance (EmployeeId, Date, CheckIn, CheckOut, Status, Remarks)
        VALUES (@EmployeeId, @Date, @CheckIn, @CheckOut, @Status, @Remarks)
      `);
    res.status(201).json({ message: "Attendance recorded successfully" });
  } catch (err) {
    console.error("Error creating attendance:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { EmployeeId, Date, CheckIn, CheckOut, Status, Remarks } = req.body;

    await pool.request()
      .input("Id", sql.Int, id)
      .input("EmployeeId", sql.Int, EmployeeId)
      .input("Date", sql.Date, Date)
      .input("CheckIn", sql.NVarChar, CheckIn || null)
      .input("CheckOut", sql.NVarChar, CheckOut || null)
      .input("Status", sql.NVarChar, Status)
      .input("Remarks", sql.NVarChar, Remarks)
      .query(`
        UPDATE Attendance
        SET EmployeeId = @EmployeeId, Date = @Date,
            CheckIn = @CheckIn, CheckOut = @CheckOut,
            Status = @Status, Remarks = @Remarks
        WHERE Id = @Id
      `);
    res.json({ message: "Attendance updated successfully" });
  } catch (err) {
    console.error("Error updating attendance:", err);
    res.status(500).json({ error: "Server error" });
  }
};
exports.deleteAttendance = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Attendance WHERE Id = @Id");
    res.json({ message: "Attendance deleted successfully" });
  } catch (err) {
    console.error("Error deleting attendance:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ========== Salaries ==========
exports.getSalaries = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT s.*, e.FirstName + ' ' + e.LastName AS EmployeeName
      FROM Salaries s
      JOIN Employees e ON s.EmployeeId = e.Id
      ORDER BY s.Year DESC, s.Month DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching salaries:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createSalary = async (req, res) => {
  try {
    await poolConnect;
    const { EmployeeId, Month, Year, BaseSalary, Bonus, Deductions, PaidDate, Status } = req.body;
    await pool.request()
      .input("EmployeeId", sql.Int, EmployeeId)
      .input("Month", sql.Int, Month)
      .input("Year", sql.Int, Year)
      .input("BaseSalary", sql.Decimal(18,2), BaseSalary)
      .input("Bonus", sql.Decimal(18,2), Bonus)
      .input("Deductions", sql.Decimal(18,2), Deductions)
      .input("PaidDate", sql.Date, PaidDate)
      .input("Status", sql.NVarChar, Status)
      .query(`
        INSERT INTO Salaries (EmployeeId, Month, Year, BaseSalary, Bonus, Deductions, PaidDate, Status)
        VALUES (@EmployeeId, @Month, @Year, @BaseSalary, @Bonus, @Deductions, @PaidDate, @Status)
      `);
    res.status(201).json({ message: "Salary record created successfully" });
  } catch (err) {
    console.error("Error creating salary:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateSalary = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { EmployeeId, Month, Year, BaseSalary, Bonus, Deductions, PaidDate, Status } = req.body;
    await pool.request()
      .input("Id", sql.Int, id)
      .input("EmployeeId", sql.Int, EmployeeId)
      .input("Month", sql.Int, Month)
      .input("Year", sql.Int, Year)
      .input("BaseSalary", sql.Decimal(18,2), BaseSalary)
      .input("Bonus", sql.Decimal(18,2), Bonus)
      .input("Deductions", sql.Decimal(18,2), Deductions)
      .input("PaidDate", sql.Date, PaidDate)
      .input("Status", sql.NVarChar, Status)
      .query(`
        UPDATE Salaries
        SET EmployeeId = @EmployeeId, Month = @Month, Year = @Year,
            BaseSalary = @BaseSalary, Bonus = @Bonus, Deductions = @Deductions,
            PaidDate = @PaidDate, Status = @Status
        WHERE Id = @Id
      `);
    res.json({ message: "Salary updated successfully" });
  } catch (err) {
    console.error("Error updating salary:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteSalary = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Salaries WHERE Id = @Id");
    res.json({ message: "Salary deleted successfully" });
  } catch (err) {
    console.error("Error deleting salary:", err);
    res.status(500).json({ error: "Server error" });
  }
};