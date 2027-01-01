// Reads holidays.csv, and holds the holidays and year for the rest of the page.
'use strict';

// Everything below is filled in from this file by useHolidays().
const HOLIDAY_FILE = 'holidays.csv';
let HOLIDAYS = {};       // { '2027-01-01': "New Year's Day", ... }
let OIL_HOLIDAYS = [];   // Dates of the holidays that earn an OIL day
let ICONS = {};          // { '2027-01-01': 'new-year.svg', ... }, files in icons/
let COUNTRY, YEAR, FIRST, LAST, TIMELINE_END, STORE;

const isWorkday = iso => iso >= FIRST && iso <= LAST && !isWeekend(iso) && !HOLIDAYS[iso];

// Format: "# Label: value" lines, then a "date,name,oil,icon" header, then one
// holiday per line. The icon column is optional.
function parseHolidays(text) {
  const info = {};
  const names = {};
  const icons = {};
  const oil = [];
  const problems = [];
  let sawHeader = false;

  text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).forEach((raw, i) => {
    const line = raw.trim();
    // Spreadsheet apps may quote these lines or pad them with commas.
    const note = line.match(/^"?#\s*([^:]+):\s*(.*?)[",\s]*$/);
    if (note) { info[note[1].trim().toLowerCase()] = note[2]; return; }
    if (/^"?#/.test(line) || /^,*$/.test(line)) return;

    const fields = [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)]
      .map(m => (m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]).trim());
    const [date, name, earnsOIL = '', icon = ''] = fields;
    if (!sawHeader) {
      sawHeader = true;
      if (/^date,name,oil(,icon)?,*$/i.test(fields.join())) return;
      problems.push(`Line ${i + 1}: the column names should be date,name,oil,icon.`);
      return;
    }
    const bad = why => problems.push(`Line ${i + 1}: ${why}`);
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(toDate(date)) && addDays(date, 0) === date;
    if (!isDate) bad(`"${date}" is not a date like 2027-01-31.`);
    else if (!name) bad('the holiday has no name.');
    else if (names[date]) bad(`${date} is listed twice.`);
    else if (!/^(yes|no|)$/i.test(earnsOIL)) bad(`oil should be yes or no, not "${earnsOIL}".`);
    else if (icon && !/^[\w-]+\.(svg|png|webp)$/i.test(icon)) bad(`icon should be a file name in the icons folder, like lotus.svg, not "${icon}".`);
    else {
      names[date] = name;
      if (icon) icons[date] = icon;
      if (/^yes$/i.test(earnsOIL)) oil.push(date);
    }
  });

  const years = new Set(Object.keys(names).map(date => date.slice(0, 4)));
  if (!info.country) problems.push('Add a line such as "# Country: Singapore" at the top.');
  if (years.size > 1) problems.push(`All dates must be in one year, but the file has ${[...years].sort().join(' and ')}.`);
  if (!years.size && !problems.length) problems.push('The file lists no holidays.');
  if (problems.length) throw new Error(problems.join('\n'));
  return { info, names, icons, oil: oil.sort(), year: Number([...years][0]) };
}

function useHolidays({ info, names, icons, oil, year }) {
  HOLIDAYS = names;
  ICONS = icons;
  OIL_HOLIDAYS = oil;
  COUNTRY = info.country;
  YEAR = year;
  FIRST = `${year}-01-01`;
  LAST = `${year}-12-31`;
  // A break at the end of December runs on through a weekend that follows it.
  TIMELINE_END = LAST;
  while (isWeekend(addDays(TIMELINE_END, 1))) TIMELINE_END = addDays(TIMELINE_END, 1);
  STORE = `al-planner-${COUNTRY.toLowerCase().replace(/\s+/g, '-')}-${year}`;
}
