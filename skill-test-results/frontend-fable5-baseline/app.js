import { EMPLOYEES } from './data.mjs';
import { COLUMNS, filterRows, sortRows } from './logic.mjs';

const view = document.getElementById('view');
const statusEl = document.getElementById('status');
const filterInput = document.getElementById('filter');

const state = {
  rows: [],
  query: '',
  sortKey: 'name',
  sortDir: 'asc',
};

const currency = new Intl.NumberFormat(undefined, {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
});
const dateFmt = new Intl.DateTimeFormat(undefined, {
  year: 'numeric', month: 'short', day: 'numeric',
});

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

// Simulated API call: 500ms latency, rejects when ?fail=1 is present.
function loadData() {
  const shouldFail = new URLSearchParams(location.search).get('fail') === '1';
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error('Simulated network failure'));
      else resolve(EMPLOYEES);
    }, 500);
  });
}

function formatCell(row, col) {
  const value = row[col.key];
  if (col.type === 'number') return currency.format(value);
  if (col.type === 'date') return dateFmt.format(new Date(value));
  return escapeHtml(value);
}

function visibleRows() {
  const col = COLUMNS.find((c) => c.key === state.sortKey);
  return sortRows(filterRows(state.rows, state.query), state.sortKey, state.sortDir, col.type);
}

function renderLoading() {
  statusEl.textContent = '';
  view.innerHTML = `
    <div class="table-wrap"><div class="state-box">
      <div class="spinner" aria-hidden="true"></div>
      <p>Loading employees…</p>
    </div></div>`;
}

function renderError(message) {
  statusEl.textContent = 'Failed to load employees.';
  view.innerHTML = `
    <div class="table-wrap"><div class="state-box">
      <h2 class="error-title">Couldn’t load employees</h2>
      <p>${escapeHtml(message)}. Check your connection and try again.</p>
      <button type="button" id="retry">Retry</button>
    </div></div>`;
  document.getElementById('retry').addEventListener('click', init);
}

function renderEmpty() {
  view.innerHTML = `
    <div class="table-wrap"><div class="state-box">
      <h2>No matching employees</h2>
      <p>Nothing matches “${escapeHtml(state.query.trim())}”. Try a different name or department.</p>
      <button type="button" id="clear-filter">Clear filter</button>
    </div></div>`;
  document.getElementById('clear-filter').addEventListener('click', () => {
    filterInput.value = '';
    state.query = '';
    filterInput.focus();
    renderTable();
  });
}

function renderTable() {
  const rows = visibleRows();
  statusEl.textContent = state.query.trim()
    ? `${rows.length} of ${state.rows.length} employees match`
    : `${state.rows.length} employees`;

  if (rows.length === 0) {
    renderEmpty();
    return;
  }

  const headers = COLUMNS.map((col) => {
    const isActive = col.key === state.sortKey;
    const ariaSort = isActive ? ` aria-sort="${state.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
    const arrow = isActive ? `<span class="arrow" aria-hidden="true">${state.sortDir === 'asc' ? '▲' : '▼'}</span>` : '';
    const numClass = col.type === 'number' ? ' class="num"' : '';
    return `<th scope="col"${ariaSort}${numClass}>
      <button type="button" class="sort-btn" data-key="${col.key}">${col.label}${arrow}</button>
    </th>`;
  }).join('');

  const body = rows.map((row) => `
    <tr>${COLUMNS.map((col) =>
      `<td${col.type === 'number' ? ' class="num"' : ''}>${formatCell(row, col)}</td>`,
    ).join('')}</tr>`).join('');

  view.innerHTML = `
    <div class="table-wrap">
      <table>
        <caption>Employee directory, sortable by column</caption>
        <thead><tr>${headers}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;

  for (const btn of view.querySelectorAll('.sort-btn')) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = key;
        state.sortDir = 'asc';
      }
      renderTable();
      // Re-render replaces the header buttons; put focus back on the one used.
      view.querySelector(`.sort-btn[data-key="${key}"]`)?.focus();
    });
  }
}

let debounceTimer;
filterInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    state.query = filterInput.value;
    if (state.rows.length > 0) renderTable();
  }, 250);
});

async function init() {
  // Show the spinner only if loading takes longer than 150ms, to avoid a flash.
  const spinnerTimer = setTimeout(renderLoading, 150);
  try {
    state.rows = await loadData();
    clearTimeout(spinnerTimer);
    renderTable();
  } catch (err) {
    clearTimeout(spinnerTimer);
    renderError(err.message);
  }
}

init();
