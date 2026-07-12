// logic.mjs — pure, side-effect-free functions for filtering and sorting.
// These functions never mutate their inputs; they return new arrays.

/**
 * Case-insensitive text filter across all string-coercible field values.
 *
 * @template T
 * @param {ReadonlyArray<T>} rows
 * @param {string} query  free-text query; empty/whitespace returns all rows
 * @returns {T[]} a new array (a shallow copy when nothing is filtered out)
 */
export function filterRows(rows, query) {
  const list = Array.isArray(rows) ? rows : [];
  const q = String(query ?? '').trim().toLowerCase();
  if (q === '') return list.slice();
  return list.filter((row) =>
    Object.values(row).some((value) =>
      String(value ?? '').toLowerCase().includes(q)
    )
  );
}

/**
 * Coerce a raw cell value to a comparable primitive based on the column type.
 * Returns `null` for values that cannot be compared (e.g. NaN, invalid date),
 * so that they can be pushed consistently to the end of the ordering.
 *
 * @param {unknown} value
 * @param {'string'|'number'|'date'} type
 * @returns {string|number|null}
 */
function coerce(value, type) {
  if (value === null || value === undefined) return null;
  if (type === 'number') {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isNaN(n) ? null : n;
  }
  if (type === 'date') {
    const t = value instanceof Date ? value.getTime() : new Date(value).getTime();
    return Number.isNaN(t) ? null : t;
  }
  // default: string
  return String(value).toLowerCase();
}

/**
 * Compare two already-coerced values of the same logical type.
 * @param {string|number|null} a
 * @param {string|number|null} b
 * @returns {number} negative if a<b, positive if a>b, 0 if equal
 */
function compareCoerced(a, b) {
  if (a === b) return 0;
  // null sorts as "greater" so missing/invalid values sink to the bottom
  // of an ascending sort (handled by caller re: direction is intentional here).
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b);
  }
  return a < b ? -1 : 1;
}

/**
 * Return a new array of rows sorted by `key`, honouring column `type`
 * (string / number / date) and `direction` ('asc' | 'desc').
 *
 * The sort is stable: rows that compare equal preserve their original
 * relative order regardless of direction. Invalid/missing values always
 * sink to the end (they are not flipped by direction).
 *
 * @template T
 * @param {ReadonlyArray<T>} rows
 * @param {string} key
 * @param {'asc'|'desc'} [direction='asc']
 * @param {'string'|'number'|'date'} [type='string']
 * @returns {T[]}
 */
export function sortRows(rows, key, direction = 'asc', type = 'string') {
  const list = Array.isArray(rows) ? rows : [];
  if (!key) return list.slice();
  const dir = direction === 'desc' ? -1 : 1;

  // Decorate with original index to guarantee a stable sort across engines.
  const decorated = list.map((row, index) => ({
    row,
    index,
    value: coerce(row?.[key], type),
  }));

  decorated.sort((a, b) => {
    // Keep null/invalid values pinned to the end in BOTH directions.
    const aNull = a.value === null;
    const bNull = b.value === null;
    if (aNull && bNull) return a.index - b.index;
    if (aNull) return 1;
    if (bNull) return -1;

    const cmp = compareCoerced(a.value, b.value);
    if (cmp !== 0) return cmp * dir;
    return a.index - b.index; // stable tie-break, direction-independent
  });

  return decorated.map((d) => d.row);
}

/**
 * Toggle helper: given the current sort state and a newly clicked column,
 * compute the next state. Clicking a new column starts ascending; clicking
 * the active column flips direction.
 *
 * @param {{key: string|null, direction: 'asc'|'desc'}} current
 * @param {string} clickedKey
 * @returns {{key: string, direction: 'asc'|'desc'}}
 */
export function nextSortState(current, clickedKey) {
  if (!current || current.key !== clickedKey) {
    return { key: clickedKey, direction: 'asc' };
  }
  return { key: clickedKey, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}
