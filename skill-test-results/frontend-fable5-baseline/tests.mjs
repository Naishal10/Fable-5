import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRows, sortRows } from './logic.mjs';

const rows = [
  { name: 'Zoë Baker', department: 'Design', salary: 90000, hireDate: '2017-01-25' },
  { name: 'alice nguyen', department: 'Engineering', salary: 132000, hireDate: '2019-03-11' },
  { name: 'Ben Carter', department: 'Sales', salary: 9000, hireDate: '2024-03-04' },
  { name: 'Grace Kim', department: 'Engineering', salary: 105000, hireDate: '2015-02-09' },
];

test('filter: empty query returns all rows as a new array', () => {
  const out = filterRows(rows, '');
  assert.deepEqual(out, rows);
  assert.notEqual(out, rows);
});

test('filter: whitespace-only query returns all rows', () => {
  assert.equal(filterRows(rows, '   ').length, rows.length);
});

test('filter: no match returns empty array', () => {
  assert.deepEqual(filterRows(rows, 'zzzznope'), []);
});

test('filter: case-insensitive across fields', () => {
  assert.equal(filterRows(rows, 'ENGINEERING').length, 2);
  assert.equal(filterRows(rows, 'ben carter').length, 1);
});

test('filter: matches numeric fields by string form', () => {
  assert.equal(filterRows(rows, '132000')[0].name, 'alice nguyen');
});

test('filter: unicode names are findable', () => {
  assert.equal(filterRows(rows, 'zoë')[0].name, 'Zoë Baker');
});

test('filter: does not mutate input', () => {
  const copy = structuredClone(rows);
  filterRows(rows, 'engineering');
  assert.deepEqual(rows, copy);
});

test('sort: numbers sort numerically, not lexicographically', () => {
  const out = sortRows(rows, 'salary', 'asc', 'number').map((r) => r.salary);
  assert.deepEqual(out, [9000, 90000, 105000, 132000]);
});

test('sort: descending reverses numeric order', () => {
  const out = sortRows(rows, 'salary', 'desc', 'number').map((r) => r.salary);
  assert.deepEqual(out, [132000, 105000, 90000, 9000]);
});

test('sort: strings compare case-insensitively', () => {
  const out = sortRows(rows, 'name', 'asc', 'string').map((r) => r.name);
  assert.deepEqual(out, ['alice nguyen', 'Ben Carter', 'Grace Kim', 'Zoë Baker']);
});

test('sort: dates sort chronologically', () => {
  const out = sortRows(rows, 'hireDate', 'asc', 'date').map((r) => r.hireDate);
  assert.deepEqual(out, ['2015-02-09', '2017-01-25', '2019-03-11', '2024-03-04']);
});

test('sort: missing values land last in both directions', () => {
  const withNulls = [
    { name: 'A', salary: null },
    { name: 'B', salary: 50 },
    { name: 'C', salary: undefined },
    { name: 'D', salary: 10 },
  ];
  const asc = sortRows(withNulls, 'salary', 'asc', 'number').map((r) => r.name);
  const desc = sortRows(withNulls, 'salary', 'desc', 'number').map((r) => r.name);
  assert.deepEqual(asc, ['D', 'B', 'A', 'C']);
  assert.deepEqual(desc, ['B', 'D', 'A', 'C']);
});

test('sort: unparseable dates land last', () => {
  const bad = [
    { name: 'A', hireDate: 'not-a-date' },
    { name: 'B', hireDate: '2020-01-01' },
  ];
  assert.deepEqual(
    sortRows(bad, 'hireDate', 'asc', 'date').map((r) => r.name),
    ['B', 'A'],
  );
});

test('sort: stable — equal keys keep original order', () => {
  const dupes = [
    { name: 'first', department: 'Engineering' },
    { name: 'second', department: 'Engineering' },
    { name: 'third', department: 'Design' },
  ];
  const out = sortRows(dupes, 'department', 'asc', 'string').map((r) => r.name);
  assert.deepEqual(out, ['third', 'first', 'second']);
});

test('sort: does not mutate input', () => {
  const copy = structuredClone(rows);
  sortRows(rows, 'salary', 'desc', 'number');
  assert.deepEqual(rows, copy);
});

test('sort: empty and single-element arrays are fine', () => {
  assert.deepEqual(sortRows([], 'salary', 'asc', 'number'), []);
  assert.equal(sortRows([rows[0]], 'salary', 'asc', 'number').length, 1);
});
