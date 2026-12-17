import './style.css';

const STORAGE_KEY = 'pennywise.expenses.v1';
const palette = ['#7967e8', '#4ba6d8', '#f1a45e', '#53b89b', '#e87991', '#8b9cc7', '#b4a46a'];
const $ = (selector) => document.querySelector(selector);
const dialog = $('#expense-dialog');
let expenses = readExpenses();

function readExpenses() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter((item) => item && Number.isFinite(item.amount) && item.category && item.description) : [];
  } catch { return []; }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
function money(amount) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount); }
function safe(text) { const el = document.createElement('span'); el.textContent = text; return el.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;'); }
function render() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const groups = new Map();
  expenses.forEach((expense) => groups.set(expense.category, (groups.get(expense.category) || 0) + expense.amount));
  const sortedGroups = [...groups].sort((a, b) => b[1] - a[1]);
  $('#total-expenses').textContent = money(total);
  $('#transaction-count').textContent = expenses.length;
  $('#table-count').textContent = expenses.length;
  $('#top-category').textContent = sortedGroups[0]?.[0] || '—';
  $('#top-category-note').textContent = sortedGroups[0] ? `${money(sortedGroups[0][1])} spent here` : 'Add an expense to get started';
  $('#empty-state').hidden = expenses.length > 0;
  $('#category-empty').hidden = sortedGroups.length > 0;
  $('#expense-rows').innerHTML = [...expenses].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((expense) => {
    const color = palette[Math.abs([...expense.category].reduce((n, char) => n + char.charCodeAt(0), 0)) % palette.length];
    const date = new Date(expense.createdAt);
    const dateText = Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
    return `<tr><td><div class="expense-description"><span class="row-icon" style="--tone:${color}">${safe(expense.category.slice(0, 1).toUpperCase())}</span><span>${safe(expense.description)}</span></div></td><td><span class="category-tag" style="--tone:${color}">${safe(expense.category)}</span></td><td class="date-cell">${dateText}</td><td class="amount-cell">${money(expense.amount)}</td><td><button class="delete-button" data-id="${safe(String(expense.id))}" aria-label="Delete ${safe(expense.description)}" title="Delete expense">×</button></td></tr>`;
  }).join('');
  $('#category-list').innerHTML = sortedGroups.map(([category, amount], index) => `<div class="category-row"><div class="category-row-top"><span><i style="--tone:${palette[index % palette.length]}"></i>${safe(category)}</span><strong>${money(amount)}</strong></div><div class="progress-track"><span style="--tone:${palette[index % palette.length]};width:${total ? (amount / total * 100).toFixed(1) : 0}%"></span></div><div class="category-percent">${total ? (amount / total * 100).toFixed(0) : 0}% of total</div></div>`).join('');
}
function openForm() { $('#form-error').textContent = ''; $('#expense-form').reset(); dialog.showModal(); $('#amount').focus(); }
$('#open-form').addEventListener('click', openForm);
$('#empty-add').addEventListener('click', openForm);
$('#close-form').addEventListener('click', () => dialog.close());
$('#cancel-form').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
$('#expense-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const amount = Number(form.get('amount'));
  const category = String(form.get('category') || '').trim();
  const description = String(form.get('description') || '').trim();
  if (!Number.isFinite(amount) || amount <= 0 || Math.round(amount * 100) !== amount * 100 || !category || !description) { $('#form-error').textContent = 'Enter a valid amount, category, and description.'; return; }
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  expenses.push({ id, amount, category, description, createdAt: new Date().toISOString() });
  save(); render(); dialog.close(); showToast('Expense saved');
});
$('#expense-rows').addEventListener('click', (event) => {
  const button = event.target.closest('.delete-button');
  if (!button) return;
  expenses = expenses.filter((expense) => String(expense.id) !== button.dataset.id);
  save(); render(); showToast('Expense deleted');
});
let toastTimer;
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200); }
$('#today').textContent = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date());
render();
