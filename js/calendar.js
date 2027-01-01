// Builds the twelve months and shows the plan on them.
'use strict';

const cells = new Map();       // date -> its day in the calendar
const blockRows = new Map();   // date -> the strip for blocks under its week

// The holiday's icon, or "PH" if it has none or the file is missing.
function holidayMark(iso) {
  if (!ICONS[iso]) return 'PH';
  const img = el('img');
  img.alt = '';
  img.draggable = false;
  img.onerror = () => img.replaceWith('PH');
  img.src = 'icons/' + ICONS[iso];
  return img;
}

function buildCalendar() {
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');

  MONTHS.forEach((name, m) => {
    const month = el('section', 'month');
    month.append(el('h2', '', name));
    const grid = el('div', 'week');
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(d => grid.append(el('div', 'dow', d)));
    const holidays = el('ul', 'holidays');

    let strip;
    let row = 0;
    const prefix = `${YEAR}-${String(m + 1).padStart(2, '0')}-`;
    for (let iso = prefix + '01'; iso.startsWith(prefix); iso = addDays(iso, 1)) {
      const number = Number(iso.slice(8));
      const cell = el(isWorkday(iso) ? 'button' : 'div', 'day');
      if (isWorkday(iso)) { cell.type = 'button'; cell.tabIndex = -1; }
      cell.dataset.date = iso;
      cell.append(el('span', 'num', number), el('span', 'tag'));
      if (number === 1 || column(iso) === 1) {
        row += 2;
        strip = el('div', 'blocks');
        strip.style.gridRow = row + 1;
        grid.append(strip);
      }
      cell.style.gridArea = `${row} / ${column(iso)}`;
      blockRows.set(iso, strip);
      if (iso === today) { cell.classList.add('today'); cell.setAttribute('aria-current', 'date'); }
      if (isWeekend(iso)) cell.classList.add('weekend');
      if (HOLIDAYS[iso]) {
        cell.classList.add('holiday');
        cell.title = HOLIDAYS[iso];
        cell.lastElementChild.append(holidayMark(iso));
        const item = el('li');
        item.append(el('b', '', number), el('span', '', HOLIDAYS[iso]));
        if (OIL_HOLIDAYS.includes(iso)) item.append(el('em', '', '+1 OIL'));
        holidays.append(item);
      }
      cells.set(iso, cell);
      strip.before(cell);
    }
    month.append(grid);
    if (holidays.children.length) month.append(holidays);
    $('months').append(month);
  });
  const first = [...cells.keys()].find(isWorkday);
  cells.get(first).tabIndex = 0;
}

const TYPE_NAMES = { AL: 'annual leave', AM: 'annual leave, morning', PM: 'annual leave, afternoon', OIL: 'off-in-lieu' };

// Updates every day to match the plan.
function renderDays(breaks) {
  const breakAt = iso => breaks.find(b => iso >= b.start && iso <= b.end);

  for (const [iso, cell] of cells) {
    const type = state.plan[iso];
    const run = breakAt(iso);
    TYPES.forEach(t => cell.classList.toggle(t, t === type));
    cell.classList.toggle('in-break', !!run);
    cell.classList.toggle('run-start', !!run && iso === run.start);
    cell.classList.toggle('run-end', !!run && iso === run.end);
    if (isWorkday(iso)) {
      cell.lastElementChild.textContent = type || '';
      cell.setAttribute('aria-label', label(iso) + (type ? ', ' + TYPE_NAMES[type] : ''));
    }
  }
}

// Picks out one break in the calendar, or none.
function spotlight(run) {
  for (const [iso, cell] of cells) {
    cell.classList.toggle('spot', !!run && iso >= run.start && iso <= run.end);
  }
}
