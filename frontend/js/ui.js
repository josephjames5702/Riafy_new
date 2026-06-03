/**
 * ui.js — pure UI helpers: rendering, formatting, modals, toast
 */

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];

const CAT_META = {
  Food:          { icon: 'ti-fork',                    emoji: '🍽' },
  Transport:     { icon: 'ti-bus',                     emoji: '🚌' },
  Shopping:      { icon: 'ti-shopping-bag',             emoji: '🛍' },
  Bills:         { icon: 'ti-file-invoice',             emoji: '📄' },
  Entertainment: { icon: 'ti-device-tv',                emoji: '🎬' },
  Other:         { icon: 'ti-dots-circle-horizontal',   emoji: '📦' },
};

function formatCurrency(n) {
  return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(isoDate) {
  // isoDate: YYYY-MM-DD
  const [y, m, d] = isoDate.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
}

function monthLabel(ym) {
  // ym: YYYY-MM
  const [y, m] = ym.split('-');
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
}

// ── Toast ──────────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast${type === 'error' ? ' toast-error' : ''}`;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

// ── Expense item renderer ──────────────────────────────────────────────────
function renderExpenseItem(e) {
  const meta = CAT_META[e.category] || CAT_META.Other;
  const catClass = `cat-${e.category}`;

  const div = document.createElement('div');
  div.className = `expense-item ${catClass}`;
  div.setAttribute('role', 'listitem');
  div.dataset.id = e.id;

  div.innerHTML = `
    <div class="ei-icon" style="background:var(--cat-bg);border:1px solid color-mix(in srgb,var(--cat-border) 30%,transparent);">
      <i class="ti ${meta.icon}" style="color:var(--cat-text);" aria-hidden="true"></i>
    </div>
    <div class="ei-main">
      <div class="ei-title">${escapeHtml(e.title)}</div>
      <div class="ei-meta">
        <span class="ei-cat-pill" style="background:var(--cat-bg);border-color:color-mix(in srgb,var(--cat-border) 40%,transparent);color:var(--cat-text);">${e.category}</span>
        <span>${formatDate(e.date)}</span>
      </div>
      ${e.note ? `<div class="ei-note">${escapeHtml(e.note)}</div>` : ''}
    </div>
    <div class="ei-amount">${formatCurrency(e.amount)}</div>
    <div class="ei-actions">
      <button class="btn btn-ghost btn-sm btn-edit" data-id="${e.id}" aria-label="Edit ${escapeHtml(e.title)}">
        <i class="ti ti-edit" aria-hidden="true"></i>
      </button>
      <button class="btn btn-danger btn-sm btn-delete" data-id="${e.id}" aria-label="Delete ${escapeHtml(e.title)}">
        <i class="ti ti-trash" aria-hidden="true"></i>
      </button>
    </div>
  `;
  return div;
}

// ── Breakdown bars ─────────────────────────────────────────────────────────
function renderBreakdown(breakdown, month) {
  const container = document.getElementById('breakdown-bars');
  const emptyMsg  = document.getElementById('breakdown-empty');
  const badge     = document.getElementById('breakdown-month');

  badge.textContent = monthLabel(month);
  container.innerHTML = '';

  if (!breakdown || breakdown.length === 0) {
    emptyMsg.classList.remove('hidden');
    return;
  }
  emptyMsg.classList.add('hidden');

  const max = Math.max(...breakdown.map(r => r.total), 1);

  // Sort by total descending
  [...breakdown].sort((a, b) => b.total - a.total).forEach(row => {
    const pct = Math.round((row.total / max) * 100);
    const catClass = `cat-${row.category}`;
    const div = document.createElement('div');
    div.className = `bk-row ${catClass}`;
    div.innerHTML = `
      <div class="bk-label">${row.category}</div>
      <div class="bk-bar-wrap">
        <div class="bk-bar" style="width:0%;background:var(--cat-bar);" data-pct="${pct}"></div>
      </div>
      <div class="bk-amt">${formatCurrency(row.total)}</div>
    `;
    container.appendChild(div);
    // Animate on next frame
    requestAnimationFrame(() => {
      const bar = div.querySelector('.bk-bar');
      requestAnimationFrame(() => { bar.style.width = pct + '%'; });
    });
  });
}

// ── Summary cards ──────────────────────────────────────────────────────────
function renderSummary(summary, allExpenses) {
  const total   = summary.total || 0;
  const month   = summary.month;
  const breakdown = summary.breakdown || [];

  document.getElementById('sc-total').textContent = formatCurrency(total);
  document.getElementById('sc-month-label').textContent = monthLabel(month);

  // count this month
  const count = allExpenses.filter(e => e.date.startsWith(month)).length;
  document.getElementById('sc-count').textContent = count;

  // top category
  const top = [...breakdown].sort((a, b) => b.total - a.total)[0];
  document.getElementById('sc-top-cat').textContent = top ? top.category : '—';

  // all-time
  const allTime = allExpenses.reduce((s, e) => s + Number(e.amount), 0);
  document.getElementById('sc-alltime').textContent = formatCurrency(allTime);
  document.getElementById('sc-alltime-count').textContent = `${allExpenses.length} entr${allExpenses.length === 1 ? 'y' : 'ies'}`;
}

// ── State helpers ──────────────────────────────────────────────────────────
function showState(id) {
  ['state-loading','state-empty','state-error'].forEach(s => {
    document.getElementById(s).classList.toggle('hidden', s !== id);
  });
  document.getElementById('expense-list').classList.toggle('hidden', id !== null);
}
function hideStates() {
  ['state-loading','state-empty','state-error'].forEach(s => document.getElementById(s).classList.add('hidden'));
  document.getElementById('expense-list').classList.remove('hidden');
}

// ── Modal helpers ──────────────────────────────────────────────────────────
function openModal(expense = null) {
  const overlay = document.getElementById('modal-overlay');
  const title   = document.getElementById('modal-title');
  const submit  = document.getElementById('btn-submit');
  const errBox  = document.getElementById('form-errors');

  errBox.classList.add('hidden');
  errBox.innerHTML = '';

  if (expense) {
    title.textContent  = 'Edit expense';
    submit.innerHTML   = '<i class="ti ti-check"></i> Save changes';
    document.getElementById('edit-id').value    = expense.id;
    document.getElementById('f-title').value    = expense.title;
    document.getElementById('f-amount').value   = expense.amount;
    document.getElementById('f-category').value = expense.category;
    document.getElementById('f-date').value     = expense.date;
    document.getElementById('f-note').value     = expense.note || '';
  } else {
    title.textContent  = 'Add expense';
    submit.innerHTML   = '<i class="ti ti-plus"></i> Add expense';
    document.getElementById('expense-form').reset();
    document.getElementById('edit-id').value  = '';
    // Default date to today
    document.getElementById('f-date').value  = new Date().toISOString().slice(0, 10);
  }

  overlay.classList.remove('hidden');
  document.getElementById('f-title').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

function showFormErrors(errors) {
  const box = document.getElementById('form-errors');
  box.innerHTML = errors.length === 1
    ? `<p>${escapeHtml(errors[0])}</p>`
    : `<ul>${errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`;
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Utilities ──────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

window.UI = {
  formatCurrency, formatDate, monthLabel,
  showToast, renderExpenseItem, renderBreakdown, renderSummary,
  showState, hideStates, openModal, closeModal, showFormErrors,
  escapeHtml, CATEGORIES, CAT_META,
};
