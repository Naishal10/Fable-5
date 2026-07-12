// Pure, DOM-free logic for the employee table. Everything here is a function of
// its arguments with no side effects: callers (the UI and the tests) get the
// same output for the same input, and no input array is ever mutated.

/**
 * Column contract shared by the UI and the sort logic. `type` drives how a
 * column is compared: string (locale-aware), number (numeric), or date (by the
 * instant the ISO string represents).
 * @typedef {"string"|"number"|"date"} ColumnType
 */
export const COLUMNS = [
  { key: "name",       label: "Name",       type: "string" },
  { key: "department", label: "Department", type: "string" },
  { key: "salary",     label: "Salary",     type: "number" },
  { key: "hireDate",   label: "Hire date",  type: "date"   },
];

const COLUMN_TYPE = new Map(COLUMNS.map((c) => [c.key, c.type]));

/**
 * Compare two values of a known type. Returns <0, 0, or >0 (ascending order).
 * Kept separate from sortRows so the comparison rules can be unit-tested in
 * isolation.
 * @param {unknown} a
 * @param {unknown} b
 * @param {ColumnType} type
 * @returns {number}
 */
export function compareValues(a, b, type) {
  switch (type) {
    case "number": {
      // Coerce so a stray numeric string still compares numerically, never
      // lexicographically ("100000" < "90000" would be wrong).
      const na = Number(a);
      const nb = Number(b);
      if (Number.isNaN(na) && Number.isNaN(nb)) return 0;
      if (Number.isNaN(na)) return 1;   // push unparseable values to the end
      if (Number.isNaN(nb)) return -1;
      return na - nb;
    }
    case "date": {
      const ta = Date.parse(a);
      const tb = Date.parse(b);
      if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
      if (Number.isNaN(ta)) return 1;
      if (Number.isNaN(tb)) return -1;
      return ta - tb;
    }
    case "string":
    default:
      // localeCompare handles accented characters sensibly (é near e) and is
      // case-insensitive with sensitivity:"base".
      return String(a).localeCompare(String(b), undefined, {
        sensitivity: "base",
      });
  }
}

/**
 * Case-insensitive substring filter across every field. An empty or
 * whitespace-only query matches all rows. Pure — returns a new array.
 * @template {Record<string, unknown>} T
 * @param {readonly T[]} rows
 * @param {string} query
 * @returns {T[]}
 */
export function filterRows(rows, query) {
  const needle = String(query ?? "").trim().toLocaleLowerCase();
  if (needle === "") return rows.slice();
  return rows.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLocaleLowerCase().includes(needle),
    ),
  );
}

/**
 * Sort rows by a column key in the given direction. Pure: the input array is
 * never mutated; a new sorted array is returned. Sort is stable (rows that tie
 * keep their original relative order), leaning on the ES2019 stable-sort
 * guarantee.
 * @template {Record<string, unknown>} T
 * @param {readonly T[]} rows
 * @param {string} key - must be one of COLUMNS' keys
 * @param {"asc"|"desc"} [direction="asc"] - anything other than "desc" ascends
 * @returns {T[]}
 * @throws {TypeError} if key is not a known column
 */
export function sortRows(rows, key, direction = "asc") {
  const type = COLUMN_TYPE.get(key);
  if (type === undefined) {
    throw new TypeError(`sortRows: unknown column key "${key}"`);
  }
  const factor = direction === "desc" ? -1 : 1;
  return rows
    .slice()
    .sort((a, b) => factor * compareValues(a[key], b[key], type));
}
