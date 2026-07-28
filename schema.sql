-- Run this once in MySQL to set up the database
CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional sample data
INSERT INTO expenses (title, amount, category, expense_date, notes) VALUES
('Groceries', 1450.50, 'Food', '2026-07-01', 'Weekly grocery run'),
('Electricity Bill', 2200.00, 'Utilities', '2026-07-05', NULL),
('Movie Night', 600.00, 'Entertainment', '2026-07-10', 'With friends');
