const express = require("express");
const router = express.Router();
const { sql, pool, poolConnect } = require("../config/db");
const { authMiddleware } = require("../middleware/authMiddleware");

router.get("/countries", authMiddleware, async (req, res) => {
  await poolConnect;
  const result = await pool.request().query("SELECT * FROM Country");
  res.json(result.recordset);
});

router.get("/packages", authMiddleware, async (req, res) => {
  await poolConnect;
  const result = await pool.request().query("SELECT * FROM Package");
  res.json(result.recordset);
});

router.get("/status", authMiddleware, async (req, res) => {
  await poolConnect;
  const result = await pool.request().query("SELECT * FROM Status");
  res.json(result.recordset);
});

module.exports = router;