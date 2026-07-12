// UI layer. All comparison/filtering lives in logic.mjs; this file only owns
// DOM, state transitions, and the four render states.
import { COLUMNS, filterRows, sortRows } from "./logic.mjs";
import { EMPLOYEES } from "./data.mjs";

// --- state (single source of truth) -----------------------------------------
const state = {
  status: "loading",      // "loading" | "ready" | "error"
  loadingVisible: false,  // spinner shown only after a short delay (anti-flash)
  rows: [],               // rows once loaded
  query: "",
  sortKey: "name",
  sortDir: "asc",         // "asc" | "desc"
};

// --- element handles ---------------------------------------------------------
const els = {
  search:    document.getElementById("search"),
  status:    document.getElementById("status"),
  loading:   document.getElementById("loading"),
  error:     document.getElementById("error"),
  errorMsg:  document.getElementById("error-msg"),
  retry:     document.getElementById("retry"),
  tableWrap: document.getElementById("table-wrap"),
  headRow:   document.getElementById("head-row"),
  body:      document.getElementById("body"),
};

// --- formatters --------------------------------------------------------------
const salaryFmt = new Intl.NumberFormat(undefined, {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
function formatSalary(n) { return salaryFmt.format(n); }

// Parse the ISO date as UTC and render in UTC so "2019-03-12" never slips a day
// across time zones.
const dateFmt = new Intl.DateTimeFormat(undefined, {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});
function formatDate(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return dateFmt.format(new Date(Date.UTC(y, m - 1, d)));
}

// --- data source (simulated async load) --------------------------------------
// Resolves after 500ms with the dataset; rejects when ?fail=1 is present so the
// error state is reachable without editing code.
function loadEmployees() {
  const shouldFail = new URLSearchParams(location.search).get("fail") === "1";
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error("Simulated network failure (fail=1)"));
      else resolve(EMPLOYEES);
    }, 500);
  });
}

// --- header build (once) -----------------------------------------------------
function buildHeader() {
  for (const col of COLUMNS) {
    const th = document.createElement("th");
    th.scope = "col";
    th.setAttribute("aria-sort", "none");
    if (col.type === "number") th.classList.add("col-number");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "th-btn";
    btn.dataset.key = col.key;

    const labelSpan = document.createElement("span");
    labelSpan.textContent = col.label;

    const arrow = document.createElement("span");
    arrow.className = "arrow arrow--idle";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↕"; // ↕ idle hint

    btn.append(labelSpan, arrow);
    btn.addEventListener("click", () => onSort(col.key));
    th.append(btn);
    els.headRow.append(th);
  }
}

function onSort(key) {
  if (state.sortKey === key) {
    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
  } else {
    state.sortKey = key;
    state.sortDir = "asc";
  }
  render();
}

// Reflect current sort onto header cells (aria-sort + visible arrow).
function updateHeader() {
  const ths = els.headRow.querySelectorAll("th");
  ths.forEach((th, i) => {
    const col = COLUMNS[i];
    const arrow = th.querySelector(".arrow");
    if (col.key === state.sortKey) {
      const asc = state.sortDir === "asc";
      th.setAttribute("aria-sort", asc ? "ascending" : "descending");
      arrow.textContent = asc ? "▲" : "▼"; // ▲ / ▼
      arrow.classList.remove("arrow--idle");
    } else {
      th.setAttribute("aria-sort", "none");
      arrow.textContent = "↕"; // ↕
      arrow.classList.add("arrow--idle");
    }
  });
}

// --- row rendering -----------------------------------------------------------
function renderRows(rows) {
  els.body.replaceChildren();

  if (rows.length === 0) {
    const tr = document.createElement("tr");
    tr.className = "empty-row";
    const td = document.createElement("td");
    td.colSpan = COLUMNS.length;
    td.append(document.createTextNode("No employees match "));
    const strong = document.createElement("strong");
    strong.textContent = `“${state.query.trim()}”`;
    td.append(strong, document.createTextNode(". Try a different search."));
    tr.append(td);
    els.body.append(tr);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const row of rows) {
    const tr = document.createElement("tr");
    for (const col of COLUMNS) {
      const td = document.createElement("td");
      if (col.type === "number") td.classList.add("col-number");
      if (col.key === "name") td.classList.add("name");
      if (col.key === "salary") td.textContent = formatSalary(row.salary);
      else if (col.key === "hireDate") td.textContent = formatDate(row.hireDate);
      else td.textContent = String(row[col.key]);
      tr.append(td);
    }
    frag.append(tr);
  }
  els.body.append(frag);
}

// --- top-level render (pure function of `state`) -----------------------------
function render() {
  const { status } = state;

  els.loading.hidden   = !(status === "loading" && state.loadingVisible);
  els.error.hidden     = status !== "error";
  els.tableWrap.hidden = status !== "ready";

  if (status === "loading") {
    els.status.textContent = "Loading employees…";
    return;
  }
  if (status === "error") {
    els.status.textContent = "Could not load employees.";
    return;
  }

  // ready
  const filtered = filterRows(state.rows, state.query);
  const sorted = sortRows(filtered, state.sortKey, state.sortDir);
  updateHeader();
  renderRows(sorted);

  const total = state.rows.length;
  const shown = sorted.length;
  els.status.textContent = state.query.trim()
    ? `Showing ${shown} of ${total} employees`
    : `${total} employees`;
}

// --- load flow ---------------------------------------------------------------
function startLoad() {
  state.status = "loading";
  state.loadingVisible = false;
  render();

  // Reveal the spinner only if loading outlasts ~150ms, to avoid a flash.
  const spinnerTimer = setTimeout(() => {
    if (state.status === "loading") {
      state.loadingVisible = true;
      render();
    }
  }, 150);

  loadEmployees()
    .then((rows) => {
      clearTimeout(spinnerTimer);
      state.rows = rows;
      state.status = "ready";
      render();
    })
    .catch((err) => {
      clearTimeout(spinnerTimer);
      console.error("Employee load failed:", err); // real error logged, not rendered
      state.status = "error";
      els.errorMsg.textContent =
        "We couldn't reach the employee directory. Check your connection and retry.";
      render();
    });
}

// --- wiring ------------------------------------------------------------------
function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function init() {
  buildHeader();

  const onInput = debounce((value) => {
    state.query = value;
    render();
  }, 250);
  els.search.addEventListener("input", (e) => onInput(e.target.value));

  els.retry.addEventListener("click", startLoad);

  startLoad();
}

init();
