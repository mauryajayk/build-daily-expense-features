// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const expensesRouter = require('./routes/expenses');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend (plain HTML/CSS/JS — no templating engine)
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/expenses', expensesRouter);

// Fallback: send index.html for the root (static file, not a rendered template)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Generic error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

app.listen(PORT, () => {
  console.log(`🚀 Expense Tracker running at http://localhost:${PORT}`);
});
