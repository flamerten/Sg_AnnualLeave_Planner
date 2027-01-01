// The leave plan: counting AL and OIL, finding breaks, and saving in the browser.
'use strict';

const TYPES = ['AL', 'AM', 'PM', 'OIL'];
const COST = { AL: 1, AM: 0.5, PM: 0.5, OIL: 0 };

const countAL = plan => Object.values(plan).reduce((sum, type) => sum + COST[type], 0);
const countOIL = plan => Object.values(plan).filter(type => type === 'OIL').length;

// Walks the year in half days. A break is an unbroken run of time off, so weekends,
// holidays and OIL join AL days together, and any worked half day splits them.
function findBreaks(plan) {
  const breaks = [];
  let run = null;
  for (let iso = FIRST; iso <= TIMELINE_END; iso = addDays(iso, 1)) {
    for (const half of ['AM', 'PM']) {
      const type = plan[iso];
      const isAL = type === 'AL' || type === half;
      const isOff = isAL || type === 'OIL' || !isWorkday(iso);
      if (!isOff) { run = null; continue; }
      if (!run) {
        run = { start: iso, startHalf: half, al: 0, oil: 0, days: 0 };
        breaks.push(run);
      }
      run.end = iso;
      run.endHalf = half;
      run.days += 0.5;
      if (isAL) {
        run.al += 0.5;
        run.alStart = run.alStart || iso;
        run.alEnd = iso;
      }
      if (type === 'OIL') run.oil += 0.5;
    }
  }
  return breaks.filter(b => b.al || b.oil);
}

// blocks: [{ from, to, text }], the user's own notes. They never affect AL or OIL.
let state = { entitlement: null, plan: {}, blocks: [] };

function cleanEntitlement(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? Math.min(365, Math.max(0, Math.round(n * 2) / 2)) : null;
}
function load() {
  try {
    // The first version of this page saved Singapore 2027 plans under another name.
    const old = STORE === 'al-planner-singapore-2027' ? localStorage.getItem('sg-al-planner-2027') : null;
    const saved = JSON.parse(localStorage.getItem(STORE) ?? old) || {};
    state.entitlement = cleanEntitlement(saved.entitlement);
    for (const [iso, type] of Object.entries(saved.plan || {})) {
      if (isWorkday(iso) && TYPES.includes(type)) state.plan[iso] = type;
    }
    const inYear = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso) && iso >= FIRST && iso <= LAST;
    state.blocks = (saved.blocks || []).filter(b => b.text && inYear(b.from) && inYear(b.to) && b.from <= b.to);
  } catch { /* Nothing saved, or storage is unavailable: start fresh. */ }
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* Still works for this visit. */ }
}
