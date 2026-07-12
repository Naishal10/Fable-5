// tests.mjs — run with: node --test tests.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRows, sortRows, nextSortState } from './logic.mjs';
import { EMPLOYEES, COLUMNS } from './data.mjs';

const sample = [
  { name: 'Charlie', department: 'Sales', salary: 90000, hireDate: '2020-01-15' },
  { name: 'alice', department: 'Engineering', salary: 120000, hireDate: '2018-06-01' },
  { name: 'Bob', department: 'Sales', salary: 90000, hireDate: '2019-12-31' },
  { name: 'Dana', department: 'Finance', salary: 105000, hireDate: '2021-03-09' },
];

// ---------------------------------------------------------------- filterRows

test('filterRows: empty query returns all rows (as a copy)', () => {
  const out = filterRows(sample, '');
  assert.equal(out.length, sample.length);
  assert.notEqual(out, sample, 'should return a new array, not the same reference');
});

test('filterRows: whitespace-only query returns all rows', () => {
  assert.equal(filterRows(sample, '   ').length, sample.length);
});

test('filterRows: null/undefined query returns all rows', () => {
  assert.equal(filterRows(sample, null).length, sample.length);
  assert.equal(filterRows(sample, undefined).length, sample.length);
});

test('filterRows: is case-insensitive', () => {
  const out = filterRows(sample, 'ALICE');
  assert.deepEqual(out.map((r) => r.name), ['alice']);
});

test('filterRows: matches across any field (department)', () => {
  const out = filterRows(sample, 'sales');
  assert.deepEqual(out.map((r) => r.name).sort(), ['Bob', 'Charlie']);
});

test('filterRows: matches numeric field via string coercion', () => {
  const out = filterRows(sample, '120000');
  assert.deepEqual(out.map((r) => r.name), ['alice']);
});

test('filterRows: matches partial date', () => {
  const out = filterRows(sample, '2020');
  assert.deepEqual(out.map((r) => r.name), ['Charlie']);
});

test('filterRows: trims surrounding whitespace in query', () => {
  const out = filterRows(sample, '  bob  ');
  assert.deepEqual(out.map((r) => r.name), ['Bob']);
});

test('filterRows: no match returns empty array', () => {
  assert.deepEqual(filterRows(sample, 'zzzz'), []);
});

test('filterRows: does not mutate input', () => {
  const copy = JSON.parse(JSON.stringify(sample));
  filterRows(sample, 'sales');
  assert.deepEqual(sample, copy);
});

// ------------------------------------------------------------------ sortRows

test('sortRows: strings ascending (case-insensitive)', () => {
  const out = sortRows(sample, 'name', 'asc', 'string');
  assert.deepEqual(out.map((r) => r.name), ['alice', 'Bob', 'Charlie', 'Dana']);
});

test('sortRows: strings descending', () => {
  const out = sortRows(sample, 'name', 'desc', 'string');
  assert.deepEqual(out.map((r) => r.name), ['Dana', 'Charlie', 'Bob', 'alice']);
});

test('sortRows: numbers ascending', () => {
  const out = sortRows(sample, 'salary', 'asc', 'number');
  assert.deepEqual(out.map((r) => r.salary), [90000, 90000, 105000, 120000]);
});

test('sortRows: numbers descending', () => {
  const out = sortRows(sample, 'salary', 'desc', 'number');
  assert.deepEqual(out.map((r) => r.salary), [120000, 105000, 90000, 90000]);
});

test('sortRows: numbers are compared numerically, not lexically', () => {
  const nums = [{ v: 2 }, { v: 10 }, { v: 1 }];
  const out = sortRows(nums, 'v', 'asc', 'number');
  assert.deepEqual(out.map((r) => r.v), [1, 2, 10]);
});

test('sortRows: dates ascending', () => {
  const out = sortRows(sample, 'hireDate', 'asc', 'date');
  assert.deepEqual(out.map((r) => r.hireDate), [
    '2018-06-01', '2019-12-31', '2020-01-15', '2021-03-09',
  ]);
});

test('sortRows: dates descending', () => {
  const out = sortRows(sample, 'hireDate', 'desc', 'date');
  assert.deepEqual(out.map((r) => r.hireDate), [
    '2021-03-09', '2020-01-15', '2019-12-31', '2018-06-01',
  ]);
});

test('sortRows: is stable for equal keys (ascending)', () => {
  // Charlie and Bob both earn 90000; Charlie appears first in the source.
  const out = sortRows(sample, 'salary', 'asc', 'number');
  const ninety = out.filter((r) => r.salary === 90000).map((r) => r.name);
  assert.deepEqual(ninety, ['Charlie', 'Bob']);
});

test('sortRows: is stable for equal keys (descending too)', () => {
  const out = sortRows(sample, 'salary', 'desc', 'number');
  const ninety = out.filter((r) => r.salary === 90000).map((r) => r.name);
  assert.deepEqual(ninety, ['Charlie', 'Bob']);
});

test('sortRows: does not mutate input array', () => {
  const copy = JSON.parse(JSON.stringify(sample));
  sortRows(sample, 'name', 'desc', 'string');
  assert.deepEqual(sample, copy);
});

test('sortRows: defaults to ascending string sort', () => {
  const out = sortRows(sample, 'name');
  assert.deepEqual(out.map((r) => r.name), ['alice', 'Bob', 'Charlie', 'Dana']);
});

test('sortRows: invalid/missing values sink to the end in both directions', () => {
  const withGaps = [
    { name: 'A', salary: 50 },
    { name: 'B', salary: null },
    { name: 'C', salary: 20 },
  ];
  const asc = sortRows(withGaps, 'salary', 'asc', 'number').map((r) => r.name);
  const desc = sortRows(withGaps, 'salary', 'desc', 'number').map((r) => r.name);
  assert.equal(asc[asc.length - 1], 'B', 'null last when ascending');
  assert.equal(desc[desc.length - 1], 'B', 'null last when descending');
});

test('sortRows: empty key returns a copy unchanged', () => {
  const out = sortRows(sample, '');
  assert.deepEqual(out.map((r) => r.name), sample.map((r) => r.name));
  assert.notEqual(out, sample);
});

// ------------------------------------------------------------- nextSortState

test('nextSortState: clicking a new column starts ascending', () => {
  assert.deepEqual(
    nextSortState({ key: 'name', direction: 'asc' }, 'salary'),
    { key: 'salary', direction: 'asc' }
  );
});

test('nextSortState: clicking the active column flips direction', () => {
  assert.deepEqual(
    nextSortState({ key: 'salary', direction: 'asc' }, 'salary'),
    { key: 'salary', direction: 'desc' }
  );
  assert.deepEqual(
    nextSortState({ key: 'salary', direction: 'desc' }, 'salary'),
    { key: 'salary', direction: 'asc' }
  );
});

test('nextSortState: handles null current state', () => {
  assert.deepEqual(
    nextSortState(null, 'name'),
    { key: 'name', direction: 'asc' }
  );
});

// ------------------------------------------------- integration with real data

test('dataset: has exactly 30 rows with the expected shape', () => {
  assert.equal(EMPLOYEES.length, 30);
  for (const emp of EMPLOYEES) {
    assert.equal(typeof emp.name, 'string');
    assert.equal(typeof emp.department, 'string');
    assert.equal(typeof emp.salary, 'number');
    assert.match(emp.hireDate, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('dataset: every column key exists on every row', () => {
  for (const col of COLUMNS) {
    for (const emp of EMPLOYEES) {
      assert.ok(col.key in emp, `${String(col.key)} missing on a row`);
    }
  }
});

test('sortRows: real salary sort is monotonically non-decreasing (asc)', () => {
  const out = sortRows(EMPLOYEES, 'salary', 'asc', 'number');
  for (let i = 1; i < out.length; i++) {
    assert.ok(out[i].salary >= out[i - 1].salary);
  }
});

test('sortRows: real hireDate sort is chronological (asc)', () => {
  const out = sortRows(EMPLOYEES, 'hireDate', 'asc', 'date');
  for (let i = 1; i < out.length; i++) {
    assert.ok(new Date(out[i].hireDate) >= new Date(out[i - 1].hireDate));
  }
});
