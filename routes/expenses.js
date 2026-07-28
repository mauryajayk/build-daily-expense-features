// routes/expenses.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Helper: basic validation
function validateExpense(body) {
  const errors = [];
  if (!body.title || !body.title.trim()) errors.push('title is required');
  if (body.amount === undefined || body.amount === null || isNaN(body.amount) || Number(body.amount) <= 0) {
    errors.push('amount must be a positive number');
  }
  if (!body.category || !body.category.trim()) errors.push('category is required');
  if (!body.expense_date) errors.push('expense_date is required (YYYY-MM-DD)');
  return errors;
}

// GET /api/expenses  -> list all (supports optional ?category= & ?search= query filters)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = 'SELECT * FROM expenses WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR notes LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY expense_date DESC, id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// GET /api/expenses/summary -> total spend + spend grouped by category
router.get('/summary', async (req, res) => {
  try {
    const [[totalRow]] = await pool.query(
      'SELECT COALESCE(SUM(amount), 0) AS total FROM expenses'
    );
    const [byCategory] = await pool.query(
      `SELECT category, COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
       FROM expenses
       GROUP BY category
       ORDER BY total DESC`
    );
    res.json({ total: totalRow.total, byCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// GET /api/expenses/:id -> single expense
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Expense not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
});

// POST /api/expenses -> create
router.post('/', async (req, res) => {
  const errors = validateExpense(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const { title, amount, category, expense_date, notes } = req.body;
    const [result] = await pool.query(
      `INSERT INTO expenses (title, amount, category, expense_date, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [title.trim(), amount, category.trim(), expense_date, notes || null]
    );
    const [rows] = await pool.query('SELECT * FROM expenses WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

// PUT /api/expenses/:id -> update
router.put('/:id', async (req, res) => {
  const errors = validateExpense(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const { title, amount, category, expense_date, notes } = req.body;
    const [result] = await pool.query(
      `UPDATE expenses
       SET title = ?, amount = ?, category = ?, expense_date = ?, notes = ?
       WHERE id = ?`,
      [title.trim(), amount, category.trim(), expense_date, notes || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Expense not found' });

    const [rows] = await pool.query('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

// DELETE /api/expenses/:id -> delete
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM expenses WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Expense deleted', id: Number(req.params.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

module.exports = router;
