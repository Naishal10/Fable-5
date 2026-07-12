// data.mjs — hardcoded employee dataset and column metadata.
// No external dependencies. Pure data module.

/**
 * @typedef {Object} Employee
 * @property {string} name
 * @property {string} department
 * @property {number} salary        annual salary in USD
 * @property {string} hireDate      ISO 8601 date string (YYYY-MM-DD)
 */

/**
 * Column definitions consumed by the UI and the sort logic.
 * `type` drives how the column is compared when sorting.
 * @type {ReadonlyArray<{key: keyof Employee, label: string, type: 'string'|'number'|'date', numeric?: boolean}>}
 */
export const COLUMNS = [
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'department', label: 'Department', type: 'string' },
  { key: 'salary', label: 'Salary', type: 'number', numeric: true },
  { key: 'hireDate', label: 'Hire Date', type: 'date' },
];

/** @type {ReadonlyArray<Employee>} */
export const EMPLOYEES = [
  { name: 'Ada Lovelace', department: 'Engineering', salary: 142000, hireDate: '2018-03-12' },
  { name: 'Grace Hopper', department: 'Engineering', salary: 158000, hireDate: '2015-07-01' },
  { name: 'Alan Turing', department: 'Engineering', salary: 165000, hireDate: '2014-11-23' },
  { name: 'Katherine Johnson', department: 'Finance', salary: 121000, hireDate: '2019-01-30' },
  { name: 'Margaret Hamilton', department: 'Engineering', salary: 149500, hireDate: '2016-09-15' },
  { name: 'Dorothy Vaughan', department: 'Finance', salary: 118000, hireDate: '2017-05-08' },
  { name: 'Hedy Lamarr', department: 'Design', salary: 112000, hireDate: '2020-02-19' },
  { name: 'Claude Shannon', department: 'Engineering', salary: 171000, hireDate: '2013-06-04' },
  { name: 'Rosalind Franklin', department: 'Research', salary: 134000, hireDate: '2018-10-11' },
  { name: 'Marie Curie', department: 'Research', salary: 139000, hireDate: '2012-04-27' },
  { name: 'Tim Berners-Lee', department: 'Engineering', salary: 160000, hireDate: '2016-01-14' },
  { name: 'Barbara Liskov', department: 'Engineering', salary: 155000, hireDate: '2015-11-30' },
  { name: 'Donald Knuth', department: 'Engineering', salary: 168000, hireDate: '2011-08-22' },
  { name: 'Sophie Wilson', department: 'Design', salary: 108000, hireDate: '2021-03-03' },
  { name: 'Shafi Goldwasser', department: 'Research', salary: 137000, hireDate: '2017-12-09' },
  { name: 'Radia Perlman', department: 'Engineering', salary: 151000, hireDate: '2014-02-17' },
  { name: 'Anita Borg', department: 'People', salary: 122500, hireDate: '2019-06-25' },
  { name: 'Frances Allen', department: 'Engineering', salary: 147000, hireDate: '2016-04-06' },
  { name: 'Edsger Dijkstra', department: 'Engineering', salary: 163000, hireDate: '2012-09-18' },
  { name: 'John von Neumann', department: 'Research', salary: 174000, hireDate: '2010-05-13' },
  { name: 'Jean Bartik', department: 'People', salary: 99000, hireDate: '2022-01-10' },
  { name: 'Vint Cerf', department: 'Engineering', salary: 159000, hireDate: '2013-10-29' },
  { name: 'Karen Sparck Jones', department: 'Research', salary: 128000, hireDate: '2018-07-21' },
  { name: 'Linus Torvalds', department: 'Engineering', salary: 166000, hireDate: '2015-03-16' },
  { name: 'Adele Goldberg', department: 'Design', salary: 114000, hireDate: '2019-09-02' },
  { name: 'Peter Norvig', department: 'Research', salary: 145000, hireDate: '2016-11-11' },
  { name: 'Carol Shaw', department: 'Design', salary: 106000, hireDate: '2021-08-24' },
  { name: 'Ken Thompson', department: 'Engineering', salary: 167000, hireDate: '2011-12-05' },
  { name: 'Mary Kenneth Keller', department: 'People', salary: 101000, hireDate: '2022-04-19' },
  { name: 'Evelyn Boyd Granville', department: 'Finance', salary: 124000, hireDate: '2017-02-28' },
];

export default EMPLOYEES;
