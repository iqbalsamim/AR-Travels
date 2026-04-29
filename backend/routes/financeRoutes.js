const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const financeController = require("../controllers/financeController");

// Transactions
router.get("/transactions", authMiddleware, financeController.getTransactions);
router.post("/transactions", authMiddleware, financeController.createTransaction);

// Expenses
router.get("/expenses", authMiddleware, financeController.getExpenses);
router.post("/expenses", authMiddleware, financeController.createExpense);

// Invoices
router.get("/invoices", authMiddleware, financeController.getInvoices);
router.post("/invoices", authMiddleware, financeController.createInvoice);
router.put("/transactions/:id", authMiddleware, financeController.updateTransaction);
router.delete("/transactions/:id", authMiddleware, financeController.deleteTransaction);

// Add similar for expenses and invoices
router.put("/expenses/:id", authMiddleware, financeController.updateExpense);
router.delete("/expenses/:id", authMiddleware, financeController.deleteExpense);
router.put("/invoices/:id", authMiddleware, financeController.updateInvoice);
router.delete("/invoices/:id", authMiddleware, financeController.deleteInvoice);

module.exports = router;