// Date and text helpers. Dates are ISO strings like 2027-01-31, handled in UTC.
'use strict';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const toDate = iso => new Date(iso + 'T00:00:00Z');
const addDays = (iso, n) => {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const dow = iso => toDate(iso).getUTCDay();
const isWeekend = iso => dow(iso) === 0 || dow(iso) === 6;
const label = iso => {
  const d = toDate(iso);
  const year = d.getUTCFullYear() === YEAR ? '' : ' ' + d.getUTCFullYear();
  return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}${year}`;
};
// Monday is 1, Sunday is 7.
const column = iso => (dow(iso) + 6) % 7 + 1;
const rangeLabel = (from, to) => (from === to ? label(from) : `${label(from)} to ${label(to)}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
