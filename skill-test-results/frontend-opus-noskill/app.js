// app.js — ES module. Renders the accessible, searchable, sortable table.
import { EMPLOYEES, COLUMNS } from './data.mjs';
import { filterRows, sortRows, nextSortState } from './logic.mjs';

const LOAD_DELAY_MS = 500;

/** @type {{ status: 'loading'|'error'|'ready', query: string, sort: {key: string|null, direction: 'asc'|'desc'}, focusKey: string|null }} */
const state = {
  status: 'loading',
  query: '',
  sort: { key: null, direction: 'asc' },
  focusKey: null, // header key to restore focus to after a re-render
};

const region = document.getElementById('table-region');
const filterInput = document.getElementById('filter');
const statusEl = document.getElementById('result-status');

const currencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const dateFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatCell(value, col) {
  if (col.type === 'number') return currencyFmt.format(value);
  if (col.type === 'date') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value) : dateFmt.format(d);
  }
  return String(value);
}

/** Compute the rows to display given the current query + sort. */
function computeRows() {
  const filtered = filterRows(EMPLOYEES, state.query);
  if (!state.sort.key) return filtered;
  const col = COLUMNS.find((c) => c.key === state.sort.key);
  return sortRows(filtered, state.sort.key, state.sort.direction, col ? col.type : 'string');
}

function ariaSortFor(key) {
  if (state.sort.key !== key) return 'none';
  return state.sort.direction === 'asc' ? 'ascending' : 'descending';
}

function indicatorFor(key) {
  if (state.sort.key !== key) return '';
  return state.sort.direction === 'asc' ? '▲' /* ▲ */ : '▼' /* ▼ */;
}

/** Escape text for safe insertion into HTML. */
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStatus(count, total) {
  if (state.status !== 'ready') {
    statusEl.textContent = '';
    return;
  }
  if (state.query.trim() === '') {
    statusEl.textContent = `${total} employees`;
  } else {
    statusEl.textContent = `${count} of ${total} match "${state.query.trim()}"`;
  }
}

function renderTable(rows) {
  const total = EMPLOYEES.length;
  renderStatus(rows.length, total);

  if (rows.length === 0) {
    region.innerHTML = `
      <div class="panel" role="status">
        <h2>No matching employees</h2>
        <p>No results for "${esc(state.query.trim())}". Try a different search.</p>
      </div>`;
    return;
  }

  const headCells = COLUMNS.map((col) => {
    const numericClass = col.numeric ? ' numeric' : '';
    const indicator = indicatorFor(col.key);
    return `
      <th scope="col" class="sortable${numericClass}" aria-sort="${ariaSortFor(col.key)}">
        <button type="button" class="sort-btn" data-key="${esc(col.key)}">
          <span class="sort-label">${esc(col.label)}</span>
          <span class="sort-indicator" aria-hidden="true">${indicator}</span>
        </button>
      </th>`;
  }).join('');

  const bodyRows = rows.map((row) => {
    const cells = COLUMNS.map((col) => {
      const numericClass = col.numeric ? ' class="numeric"' : '';
      return `<td${numericClass}>${esc(formatCell(row[col.key], col))}</td>`;
    }).join('');
    return `<tr>${cells}</tr>`;
  }).join('');

  region.innerHTML = `
    <div class="table-scroll">
      <table>
        <caption class="visually-hidden">
          Employees, sortable by column. Activate a column header to sort.
        </caption>
        <thead><tr>${headCells}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </div>`;

  // Wire up header sort buttons.
  region.querySelectorAll('button.sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => onSort(btn.dataset.key));
  });

  // Restore keyboard focus to the header the user just activated.
  if (state.focusKey) {
    const btn = region.querySelector(`button.sort-btn[data-key="${CSS.escape(state.focusKey)}"]`);
    if (btn) btn.focus();
    state.focusKey = null;
  }
}

function renderLoading() {
  statusEl.textContent = '';
  region.innerHTML = `
    <div class="panel" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <h2>Loading employees…</h2>
      <p>Please wait a moment.</p>
    </div>`;
}

function renderError() {
  statusEl.textContent = '';
  region.innerHTML = `
    <div class="panel panel--error" role="alert">
      <h2>Couldn't load employees</h2>
      <p>Something went wrong while fetching the directory. Please try again later.</p>
    </div>`;
}

function render() {
  if (state.status === 'loading') return renderLoading();
  if (state.status === 'error') return renderError();
  renderTable(computeRows());
}

function onSort(key) {
  state.sort = nextSortState(state.sort, key);
  state.focusKey = key; // keep focus on the activated header after re-render
  render();
}

// --- Filter input (debounced so the live region isn't chatty) ---
let debounceId = null;
filterInput.addEventListener('input', (e) => {
  const value = e.target.value;
  clearTimeout(debounceId);
  debounceId = setTimeout(() => {
    state.query = value;
    if (state.status === 'ready') render();
  }, 150);
});

// --- Boot: simulate a 500ms fetch, honour ?fail=1 to force the error state ---
function boot() {
  const shouldFail = new URLSearchParams(window.location.search).get('fail') === '1';
  state.status = 'loading';
  render();

  setTimeout(() => {
    state.status = shouldFail ? 'error' : 'ready';
    render();
  }, LOAD_DELAY_MS);
}

boot();
