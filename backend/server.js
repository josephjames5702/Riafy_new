const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── Validation helper ────────────────────────────────────────────────────────
const VALID_CATEGORIES = ['Food', 'Food and Drinks', 'Food & Drink', 'Transport', 'Transportation', 'Shopping', 'Bills', 'Entertainment', 'Housing', 'Vehicle', 'Other', 'Income'];
const VALID_TYPES = ['income', 'expense'];
const VALID_MOODS = ['Normal', 'Happy', 'Excited', 'Stressed', 'Sad'];

function validateExpense(body) {
  const errors = [];
  const { title, amount, category, date, type, mood } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Title is required.');
  } else if (title.trim().length > 100) {
    errors.push('Title must be 100 characters or fewer.');
  }

  const amt = parseFloat(amount);
  if (amount === undefined || amount === null || amount === '' || isNaN(amt) || amt < 0) {
    errors.push('Amount must be a non-negative number.');
  }

  if (!category || !VALID_CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${VALID_CATEGORIES.join(', ')}.`);
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('Date must be in YYYY-MM-DD format.');
  } else {
    const d = new Date(date);
    if (isNaN(d.getTime())) errors.push('Date is invalid.');
  }

  if (type && !VALID_TYPES.includes(type.toLowerCase())) {
    errors.push("Type must be 'income' or 'expense'.");
  }

  if (mood && !VALID_MOODS.includes(mood)) {
    errors.push(`Mood must be one of: ${VALID_MOODS.join(', ')}.`);
  }

  return errors;
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// GET /api/expenses — list with optional filters
app.get('/api/expenses', (req, res) => {
  try {
    const { category, from, to, title } = req.query;

    let query = 'SELECT * FROM expenses WHERE 1=1';
    const params = [];

    if (category && VALID_CATEGORIES.includes(category)) {
      query += ' AND category = ?';
      params.push(category);
    }
    if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
      query += ' AND date >= ?';
      params.push(from);
    }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
      query += ' AND date <= ?';
      params.push(to);
    }
    if (title && title.trim()) {
      query += ' AND LOWER(title) LIKE ?';
      params.push(`%${title.trim().toLowerCase()}%`);
    }

    // Validate date range logic
    if (from && to && from > to) {
      return res.status(400).json({ error: '"from" date cannot be after "to" date.' });
    }

    query += ' ORDER BY date DESC, id DESC';

    const rows = db.prepare(query).all(...params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch expenses.' });
  }
});

// GET /api/expenses/summary — monthly summary (current month)
app.get('/api/expenses/summary', (req, res) => {
  try {
    const { month } = req.query; // optional: YYYY-MM, defaults to current month
    const target = month && /^\d{4}-\d{2}$/.test(month)
      ? month
      : new Date().toISOString().slice(0, 7);

    const rows = db.prepare(
      `SELECT category, SUM(amount) as total
       FROM expenses
       WHERE date LIKE ?
       GROUP BY category`
    ).all(`${target}%`);

    const totalRow = db.prepare(
      `SELECT SUM(amount) as total FROM expenses WHERE date LIKE ?`
    ).get(`${target}%`);

    res.json({
      month: target,
      total: totalRow.total || 0,
      breakdown: rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch summary.' });
  }
});

// POST /api/expenses — create
app.post('/api/expenses', (req, res) => {
  const errors = validateExpense(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const { title, amount, category, date, note = '', type = 'expense', mood = 'Normal', time } = req.body;
    const result = db.prepare(
      `INSERT INTO expenses (title, amount, category, date, note, type, mood, time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(title.trim(), parseFloat(amount), category, date, note.trim(), type, mood, time);

    const created = db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create expense.' });
  }
});

// PUT /api/expenses/:id — update
app.put('/api/expenses/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID.' });

  const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Expense not found.' });

  const errors = validateExpense(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const { title, amount, category, date, note = '', type = 'expense', mood = 'Normal', time } = req.body;
    db.prepare(
      `UPDATE expenses SET title=?, amount=?, category=?, date=?, note=?, type=?, mood=?, time=? WHERE id=?`
    ).run(title.trim(), parseFloat(amount), category, date, note.trim(), type, mood, time, id);

    const updated = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update expense.' });
  }
});

// DELETE /api/expenses — delete all
app.delete('/api/expenses', (req, res) => {
  try {
    db.prepare('DELETE FROM expenses').run();
    res.json({ message: 'All expenses deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to clear expenses.' });
  }
});

// DELETE /api/expenses/:id — delete
app.delete('/api/expenses/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID.' });

  const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Expense not found.' });

  try {
    db.prepare('DELETE FROM expenses WHERE id = ?').run(id);
    res.json({ message: 'Deleted successfully.', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete expense.' });
  }
});

// Fallback → serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✅ Spendly running at http://localhost:${PORT}\n`);
});
