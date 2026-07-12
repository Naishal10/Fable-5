import { test } from "node:test";
import assert from "node:assert/strict";

import { compareValues, filterRows, sortRows, COLUMNS } from "./logic.mjs";
import { EMPLOYEES } from "./data.mjs";

// --- compareValues -----------------------------------------------------------

test("compareValues orders numbers numerically, not lexicographically", () => {
  // Lexicographically "100000" < "90000"; numerically 100000 > 90000.
  assert.ok(compareValues(100000, 90000, "number") > 0);
  assert.ok(compareValues(9000, 90000, "number") < 0);
  assert.equal(compareValues(42, 42, "number"), 0);
});

test("compareValues orders dates chronologically", () => {
  assert.ok(compareValues("2019-01-01", "2020-01-01", "date") < 0);
  assert.ok(compareValues("2020-12-31", "2020-01-01", "date") > 0);
  assert.equal(compareValues("2021-05-05", "2021-05-05", "date"), 0);
});

test("compareValues compares strings case- and accent-insensitively", () => {
  assert.equal(compareValues("apple", "APPLE", "string"), 0);
  assert.equal(compareValues("José", "Jose", "string"), 0);
  assert.ok(compareValues("apple", "banana", "string") < 0);
  assert.ok(compareValues("zebra", "apple", "string") > 0);
});

test("compareValues pushes unparseable numeric/date values to the end", () => {
  assert.ok(compareValues(Number.NaN, 5, "number") > 0);
  assert.ok(compareValues("not-a-date", "2020-01-01", "date") > 0);
});

// --- filterRows --------------------------------------------------------------

test("filterRows returns all rows for an empty query", () => {
  assert.equal(filterRows(EMPLOYEES, "").length, EMPLOYEES.length);
});

test("filterRows returns all rows for a whitespace-only query", () => {
  assert.equal(filterRows(EMPLOYEES, "   ").length, EMPLOYEES.length);
});

test("filterRows treats null/undefined query as match-all", () => {
  assert.equal(filterRows(EMPLOYEES, undefined).length, EMPLOYEES.length);
  assert.equal(filterRows(EMPLOYEES, null).length, EMPLOYEES.length);
});

test("filterRows matches case-insensitively", () => {
  const upper = filterRows(EMPLOYEES, "ENGINEERING");
  const lower = filterRows(EMPLOYEES, "engineering");
  assert.ok(upper.length > 0);
  assert.equal(upper.length, lower.length);
  assert.ok(upper.every((r) => r.department === "Engineering"));
});

test("filterRows matches a partial substring", () => {
  const rows = filterRows(EMPLOYEES, "eng");
  assert.ok(rows.length > 0);
  assert.ok(rows.every((r) => r.department === "Engineering"));
});

test("filterRows matches numeric salary rendered as text", () => {
  const rows = filterRows(EMPLOYEES, "110000");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "Charlotte Wang");
});

test("filterRows matches within the hire date", () => {
  const rows = filterRows(EMPLOYEES, "2024");
  assert.ok(rows.length > 0);
  assert.ok(rows.every((r) => r.hireDate.includes("2024")));
});

test("filterRows trims surrounding whitespace before matching", () => {
  const rows = filterRows(EMPLOYEES, "   Chen   ");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "Liam Chen");
});

test("filterRows matches an accented unicode query", () => {
  const rows = filterRows(EMPLOYEES, "zoë");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "Zoë Ñíguez");
});

test("filterRows returns an empty array when nothing matches", () => {
  assert.deepEqual(filterRows(EMPLOYEES, "zzz-no-such-value"), []);
});

test("filterRows is pure: it neither mutates nor aliases the input", () => {
  const input = EMPLOYEES.slice();
  const before = input.length;
  const out = filterRows(input, "");
  assert.notEqual(out, input); // new array
  assert.equal(input.length, before); // input untouched
});

// --- sortRows ----------------------------------------------------------------

const SORT_FIXTURE = [
  { name: "Zed",   department: "X", salary: 90000,  hireDate: "2020-06-01" },
  { name: "Amy",   department: "X", salary: 100000, hireDate: "2019-01-01" },
  { name: "Bob",   department: "A", salary: 9000,   hireDate: "2020-01-01" },
];

test("sortRows does not mutate its input and returns a new array", () => {
  const input = SORT_FIXTURE.slice();
  const snapshot = input.map((r) => r.name);
  const out = sortRows(input, "name", "asc");
  assert.notEqual(out, input);
  assert.deepEqual(input.map((r) => r.name), snapshot); // input order intact
});

test("sortRows sorts strings ascending and descending", () => {
  const asc = sortRows(SORT_FIXTURE, "name", "asc").map((r) => r.name);
  const desc = sortRows(SORT_FIXTURE, "name", "desc").map((r) => r.name);
  assert.deepEqual(asc, ["Amy", "Bob", "Zed"]);
  assert.deepEqual(desc, ["Zed", "Bob", "Amy"]);
});

test("sortRows sorts numbers numerically, not lexicographically", () => {
  const asc = sortRows(SORT_FIXTURE, "salary", "asc").map((r) => r.salary);
  const desc = sortRows(SORT_FIXTURE, "salary", "desc").map((r) => r.salary);
  assert.deepEqual(asc, [9000, 90000, 100000]);
  assert.deepEqual(desc, [100000, 90000, 9000]);
});

test("sortRows sorts dates chronologically in both directions", () => {
  const asc = sortRows(SORT_FIXTURE, "hireDate", "asc").map((r) => r.hireDate);
  const desc = sortRows(SORT_FIXTURE, "hireDate", "desc").map((r) => r.hireDate);
  assert.deepEqual(asc, ["2019-01-01", "2020-01-01", "2020-06-01"]);
  assert.deepEqual(desc, ["2020-06-01", "2020-01-01", "2019-01-01"]);
});

test("sortRows is stable: rows that tie keep their original order", () => {
  const rows = [
    { department: "X", id: 1 },
    { department: "X", id: 2 },
    { department: "A", id: 3 },
    { department: "X", id: 4 },
  ];
  const asc = sortRows(rows, "department", "asc").map((r) => r.id);
  // A first; the three X rows keep their original 1,2,4 ordering.
  assert.deepEqual(asc, [3, 1, 2, 4]);
});

test("sortRows defaults to ascending for an unrecognized direction", () => {
  const weird = sortRows(SORT_FIXTURE, "name", "sideways").map((r) => r.name);
  const asc = sortRows(SORT_FIXTURE, "name", "asc").map((r) => r.name);
  assert.deepEqual(weird, asc);
});

test("sortRows defaults to ascending when direction is omitted", () => {
  const dflt = sortRows(SORT_FIXTURE, "name").map((r) => r.name);
  assert.deepEqual(dflt, ["Amy", "Bob", "Zed"]);
});

test("sortRows throws TypeError on an unknown column key", () => {
  assert.throws(() => sortRows(SORT_FIXTURE, "bogus"), TypeError);
});

test("sortRows handles the empty array", () => {
  assert.deepEqual(sortRows([], "name", "asc"), []);
});

test("sortRows handles a single-element array", () => {
  const one = [{ name: "Solo", department: "X", salary: 1, hireDate: "2020-01-01" }];
  const out = sortRows(one, "salary", "desc");
  assert.notEqual(out, one);
  assert.deepEqual(out, one);
});

test("sortRows over the full dataset puts min/max salary at the ends", () => {
  const asc = sortRows(EMPLOYEES, "salary", "asc");
  const salaries = EMPLOYEES.map((r) => r.salary);
  assert.equal(asc[0].salary, Math.min(...salaries));
  assert.equal(asc[asc.length - 1].salary, Math.max(...salaries));
  assert.equal(asc[0].name, "Evelyn Novak");
  assert.equal(asc[asc.length - 1].name, "Charlotte Wang");
});

// --- dataset contract --------------------------------------------------------

test("EMPLOYEES has exactly 30 well-formed rows", () => {
  assert.equal(EMPLOYEES.length, 30);
  for (const row of EMPLOYEES) {
    assert.equal(typeof row.name, "string");
    assert.ok(row.name.length > 0);
    assert.equal(typeof row.department, "string");
    assert.equal(typeof row.salary, "number");
    assert.ok(Number.isFinite(row.salary));
    assert.equal(typeof row.hireDate, "string");
    assert.ok(!Number.isNaN(Date.parse(row.hireDate)));
  }
});

test("COLUMNS keys all exist on every data row", () => {
  for (const col of COLUMNS) {
    assert.ok(EMPLOYEES.every((r) => col.key in r), `missing ${col.key}`);
  }
});
