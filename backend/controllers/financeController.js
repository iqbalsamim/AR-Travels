const { sql, pool, poolConnect } = require("../config/db");

// ========== Transactions ==========
exports.getTransactions = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT t.*, c.FirstName + ' ' + c.LastName AS CustomerName
      FROM Transactions t
      LEFT JOIN Customer c ON t.CustomerId = c.Id
      ORDER BY t.TransactionDate DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching transactions:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    await poolConnect;
    const { CustomerId, Type, Amount, PaymentMethod, Reference, Description, TransactionDate } = req.body;
    const userId = req.user.id; // from auth middleware

    await pool.request()
      .input("CustomerId", sql.Int, CustomerId || null)
      .input("Type", sql.NVarChar, Type)
      .input("Amount", sql.Decimal(18,2), Amount)
      .input("PaymentMethod", sql.NVarChar, PaymentMethod)
      .input("Reference", sql.NVarChar, Reference)
      .input("Description", sql.NVarChar, Description)
      .input("TransactionDate", sql.DateTime, TransactionDate || new Date())
      .input("CreatedBy", sql.Int, userId)
      .query(`
        INSERT INTO Transactions (CustomerId, Type, Amount, PaymentMethod, Reference, Description, TransactionDate, CreatedBy)
        VALUES (@CustomerId, @Type, @Amount, @PaymentMethod, @Reference, @Description, @TransactionDate, @CreatedBy)
      `);
    res.status(201).json({ message: "Transaction created successfully" });
  } catch (err) {
    console.error("Error creating transaction:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { CustomerId, Type, Amount, PaymentMethod, Reference, Description, TransactionDate } = req.body;

    await pool.request()
      .input("Id", sql.Int, id)
      .input("CustomerId", sql.Int, CustomerId || null)
      .input("Type", sql.NVarChar, Type)
      .input("Amount", sql.Decimal(18,2), Amount)
      .input("PaymentMethod", sql.NVarChar, PaymentMethod)
      .input("Reference", sql.NVarChar, Reference)
      .input("Description", sql.NVarChar, Description)
      .input("TransactionDate", sql.DateTime, TransactionDate)
      .query(`
        UPDATE Transactions 
        SET CustomerId = @CustomerId, Type = @Type, Amount = @Amount,
            PaymentMethod = @PaymentMethod, Reference = @Reference,
            Description = @Description, TransactionDate = @TransactionDate
        WHERE Id = @Id
      `);
    res.json({ message: "Transaction updated successfully" });
  } catch (err) {
    console.error("Error updating transaction:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Transactions WHERE Id = @Id");
    res.json({ message: "Transaction deleted successfully" });
  } catch (err) {
    console.error("Error deleting transaction:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ========== Expenses ==========
exports.getExpenses = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT e.*, u.Name AS CreatedByName
      FROM Expenses e
      LEFT JOIN Users u ON e.CreatedBy = u.Id
      ORDER BY e.ExpenseDate DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching expenses:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createExpense = async (req, res) => {
  try {
    await poolConnect;
    const { Category, Amount, Description, ExpenseDate } = req.body;
    const userId = req.user.id;

    await pool.request()
      .input("Category", sql.NVarChar, Category)
      .input("Amount", sql.Decimal(18,2), Amount)
      .input("Description", sql.NVarChar, Description)
      .input("ExpenseDate", sql.Date, ExpenseDate || new Date())
      .input("CreatedBy", sql.Int, userId)
      .query(`
        INSERT INTO Expenses (Category, Amount, Description, ExpenseDate, CreatedBy)
        VALUES (@Category, @Amount, @Description, @ExpenseDate, @CreatedBy)
      `);
    res.status(201).json({ message: "Expense recorded successfully" });
  } catch (err) {
    console.error("Error creating expense:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const { Category, Amount, Description, ExpenseDate } = req.body;

    await pool.request()
      .input("Id", sql.Int, id)
      .input("Category", sql.NVarChar, Category)
      .input("Amount", sql.Decimal(18,2), Amount)
      .input("Description", sql.NVarChar, Description)
      .input("ExpenseDate", sql.Date, ExpenseDate)
      .query(`
        UPDATE Expenses
        SET Category = @Category, Amount = @Amount,
            Description = @Description, ExpenseDate = @ExpenseDate
        WHERE Id = @Id
      `);
    res.json({ message: "Expense updated successfully" });
  } catch (err) {
    console.error("Error updating expense:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Expenses WHERE Id = @Id");
    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    console.error("Error deleting expense:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ========== Invoices ==========
exports.getInvoices = async (req, res) => {
  try {
    await poolConnect;
    const result = await pool.request().query(`
      SELECT i.*, c.FirstName + ' ' + c.LastName AS CustomerName
      FROM Invoices i
      JOIN Customer c ON i.CustomerId = c.Id
      ORDER BY i.CreatedDate DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching invoices:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createInvoice = async (req, res) => {
  try {
    await poolConnect;
    const { CustomerId, InvoiceNumber, TotalAmount, DueDate } = req.body;
    await pool.request()
      .input("CustomerId", sql.Int, CustomerId)
      .input("InvoiceNumber", sql.NVarChar, InvoiceNumber)
      .input("TotalAmount", sql.Decimal(18,2), TotalAmount)
      .input("DueDate", sql.Date, DueDate)
      .query(`
        INSERT INTO Invoices (CustomerId, InvoiceNumber, TotalAmount, DueDate)
        VALUES (@CustomerId, @InvoiceNumber, @TotalAmount, @DueDate)
      `);
    res.status(201).json({ message: "Invoice created successfully" });
  } catch (err) {
    console.error("Error creating invoice:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ✅ Dynamic update – only updates provided fields
exports.updateInvoice = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    const updates = req.body;

    const request = pool.request().input("Id", sql.Int, id);
    const setClauses = [];

    const allowedFields = ['CustomerId', 'InvoiceNumber', 'TotalAmount', 'DueDate', 'Status', 'PaidAmount'];
    const typeMap = {
      CustomerId: sql.Int,
      InvoiceNumber: sql.NVarChar,
      TotalAmount: sql.Decimal(18,2),
      DueDate: sql.Date,
      Status: sql.NVarChar,
      PaidAmount: sql.Decimal(18,2)
    };

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        setClauses.push(`${key} = @${key}`);
        request.input(key, typeMap[key], value);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const query = `UPDATE Invoices SET ${setClauses.join(", ")} WHERE Id = @Id`;
    await request.query(query);
    res.json({ message: "Invoice updated successfully" });
  } catch (err) {
    console.error("Error updating invoice:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    await poolConnect;
    const { id } = req.params;
    await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM Invoices WHERE Id = @Id");
    res.json({ message: "Invoice deleted successfully" });
  } catch (err) {
    console.error("Error deleting invoice:", err);
    res.status(500).json({ error: "Server error" });
  }
};