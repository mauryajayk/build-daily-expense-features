// script.js
const API_BASE = '/api/expenses';

const form = document.getElementById('expenseForm');
const expenseIdField = document.getElementById('expenseId');
const titleField = document.getElementById('title');
const amountField = document.getElementById('amount');
const categoryField = document.getElementById('category');
const dateField = document.getElementById('expense_date');
const notesField = document.getElementById('notes');

const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formError = document.getElementById('formError');

const tableBody = document.getElementById('expenseTableBody');
const emptyState = document.getElementById('emptyState');

const searchInput = document.getElementById('searchInput');
const filterCategory = document.getElementById('filterCategory');

const totalSpentEl = document.getElementById('totalSpent');
const totalEntriesEl = document.getElementById('totalEntries');
const topCategoryEl = document.getElementById('topCategory');

let debounceTimer = null;

// ---------- Helpers ----------
function formatCurrency(n) {
  return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(d) {
  const date = new Date(d);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function showError(msg) {
  formError.textContent = msg;
  formError.classList.remove('hidden');
}

function clearError() {
  formError.textContent = '';
  formError.classList.add('hidden');
}

function resetForm() {
  form.reset();
  expenseIdField.value = '';
  formTitle.textContent = 'Add Expense';
  submitBtn.textContent = 'Add Expense';
  cancelEditBtn.classList.add('hidden');
  clearError();
}

// ---------- API calls ----------
async function fetchExpenses() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (filterCategory.value) params.set('category', filterCategory.value);

  const res = await fetch(`${API_BASE}?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load expenses');
  return res.json();
}

async function fetchSummary() {
  const res = await fetch(`${API_BASE}/summary`);
  if (!res.ok) throw new Error('Failed to load summary');
  return res.json();
}

async function createExpense(payload) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data.errors && data.errors.join(', ')) || data.error || 'Failed to create expense');
  return data;
}

async function updateExpense(id, payload) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data.errors && data.errors.join(', ')) || data.error || 'Failed to update expense');
  return data;
}

async function deleteExpense(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete expense');
  return data;
}

// ---------- Rendering ----------
function renderTable(expenses) {
  tableBody.innerHTML = '';

  if (expenses.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  expenses.forEach(exp => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${formatDate(exp.expense_date)}</td>
      <td>${escapeHtml(exp.title)}</td>
      <td><span class="category-badge">${escapeHtml(exp.category)}</span></td>
      <td>${formatCurrency(exp.amount)}</td>
      <td>${exp.notes ? escapeHtml(exp.notes) : '—'}</td>
      <td class="actions-cell">
        <button class="secondary" data-action="edit" data-id="${exp.id}">Edit</button>
        <button class="danger" data-action="delete" data-id="${exp.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderSummary(summary) {
  totalSpentEl.textContent = formatCurrency(summary.total);
  totalEntriesEl.textContent = summary.byCategory.reduce((sum, c) => sum + c.count, 0);
  topCategoryEl.textContent = summary.byCategory.length
    ? `${summary.byCategory[0].category} (${formatCurrency(summary.byCategory[0].total)})`
    : '—';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Main load ----------
async function loadAll() {
  try {
    const [expenses, summary] = await Promise.all([fetchExpenses(), fetchSummary()]);
    renderTable(expenses);
    renderSummary(summary);
  } catch (err) {
    console.error(err);
    emptyState.textContent = 'Could not load expenses. Is the server running?';
    emptyState.classList.remove('hidden');
  }
}

// ---------- Event handlers ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const payload = {
    title: titleField.value.trim(),
    amount: parseFloat(amountField.value),
    category: categoryField.value,
    expense_date: dateField.value,
    notes: notesField.value.trim()
  };

  try {
    submitBtn.disabled = true;
    const id = expenseIdField.value;
    if (id) {
      await updateExpense(id, payload);
    } else {
      await createExpense(payload);
    }
    resetForm();
    await loadAll();
  } catch (err) {
    showError(err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

cancelEditBtn.addEventListener('click', resetForm);

tableBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'delete') {
    if (!confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  }

  if (action === 'edit') {
    try {
      const res = await fetch(`${API_BASE}/${id}`);
      const exp = await res.json();
      if (!res.ok) throw new Error(exp.error || 'Failed to load expense');

      expenseIdField.value = exp.id;
      titleField.value = exp.title;
      amountField.value = exp.amount;
      categoryField.value = exp.category;
      dateField.value = exp.expense_date.slice(0, 10);
      notesField.value = exp.notes || '';

      formTitle.textContent = 'Edit Expense';
      submitBtn.textContent = 'Update Expense';
      cancelEditBtn.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      alert(err.message);
    }
  }
});

searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(loadAll, 300);
});

filterCategory.addEventListener('change', loadAll);

// ---------- Init ----------
dateField.value = new Date().toISOString().slice(0, 10);
loadAll();
