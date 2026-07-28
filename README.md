# Expense Tracker (Node.js + Express + MySQL2 + Vanilla JS)

No templating engine — the frontend is plain static HTML/CSS/JS served by Express,
and it talks to the backend purely through a JSON REST API (`fetch`).

## Project structure

```
expense-tracker/
├── package.json
├── .env.example
├── schema.sql
├── db.js
├── server.js
├── routes/
│   └── expenses.js
└── public/
    ├── index.html
    ├── style.css
    └── script.js
```

## 1. Install dependencies

```bash
cd expense-tracker
npm install express mysql2 dotenv cors
npm install --save-dev nodemon
```

Or simply:

```bash
npm install
```

(package.json already lists everything above.)

## 2. Set up MySQL

Make sure MySQL Server is installed and running. Then run the schema file:

```bash
mysql -u root -p < schema.sql
```

This creates the `expense_tracker` database and `expenses` table (with a few sample rows).

## 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your MySQL credentials:

```bash
cp .env.example .env
```

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=expense_tracker
DB_PORT=3306
PORT=5000
```

## 4. Run the app

```bash
npm start
```

or, for auto-restart during development:

```bash
npm run dev
```

Then open **http://localhost:5000** in your browser.

## API Endpoints

| Method | Endpoint                 | Description                          |
|--------|---------------------------|--------------------------------------|
| GET    | /api/expenses              | List all expenses (supports `?search=` & `?category=`) |
| GET    | /api/expenses/summary      | Total spend + spend grouped by category |
| GET    | /api/expenses/:id          | Get a single expense |
| POST   | /api/expenses              | Create a new expense |
| PUT    | /api/expenses/:id          | Update an existing expense |
| DELETE | /api/expenses/:id          | Delete an expense |

### Example request body (POST/PUT)

```json
{
  "title": "Groceries",
  "amount": 1450.50,
  "category": "Food",
  "expense_date": "2026-07-01",
  "notes": "Weekly grocery run"
}
```
