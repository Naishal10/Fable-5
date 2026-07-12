// Pure data operations for the employee table. No DOM, no state — fully unit-testable.

export const COLUMNS = [
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'department', label: 'Department', type: 'string' },
  { key: 'salary', label: 'Salary', type: 'number' },
  { key: 'hireDate', label: 'Hire date', type: 'date' },
];

// Case-insensitive substring match across every field's string form.
// Empty/whitespace query returns all rows. Never mutates input.
export function filterRows(rows, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return rows.slice();
  return rows.filter((row) =>
    Object.values(row).some((value) => String(value).toLowerCase().includes(q)),
  );
}

// Normalizes a cell for comparison. Returns null for missing/unparseable
// values so they can be placed last regardless of direction.
function rank(value, type) {
  if (value == null || value === '') return null;
  if (type === 'number') {
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
  }
  if (type === 'date') {
    const t = new Date(value).getTime();
    return Number.isNaN(t) ? null : t;
  }
  return String(value);
}

// Returns a new array sorted by `key`. direction: 'asc' | 'desc'.
// type: 'string' | 'number' | 'date'. Stable (spec-guaranteed since ES2019);
// missing/unparseable values always sort last, in either direction.
export function sortRows(rows, key, direction, type) {
  const sign = direction === 'desc' ? -1 : 1;
  return rows.slice().sort((a, b) => {
    const ra = rank(a[key], type);
    const rb = rank(b[key], type);
    if (ra === null || rb === null) {
      if (ra === null && rb === null) return 0;
      return ra === null ? 1 : -1; // nulls last — placement is not sign-flipped
    }
    const cmp =
      type === 'string'
        ? ra.localeCompare(rb, undefined, { sensitivity: 'base' })
        : ra < rb ? -1 : ra > rb ? 1 : 0;
    return cmp * sign;
  });
}
