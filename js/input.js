// Mouse, touch and keyboard: marking days, and the controls.
'use strict';

const currentTool = () => document.querySelector('input[name="tool"]:checked').value;
const actionFor = iso => (state.plan[iso] === currentTool() ? 'CLEAR' : currentTool());

function mark(iso, action) {
  if ((state.plan[iso] || 'CLEAR') === action) return;
  if (action === 'OIL' && countOIL(state.plan) >= OIL_HOLIDAYS.length) {
    say(`All ${OIL_HOLIDAYS.length} OIL days are marked. Clear one to move it.`);
    return;
  }
  const before = countAL(state.plan);
  if (action === 'CLEAR') delete state.plan[iso];
  else state.plan[iso] = action;
  const after = countAL(state.plan);
  if (state.entitlement !== null && after > before && after > state.entitlement) {
    say(`You are ${plural(after - state.entitlement, 'day')} over your AL.`);
  }
  save();
  render();
}

function focusDay(iso) {
  document.querySelectorAll('.day[tabindex="0"]').forEach(c => { c.tabIndex = -1; });
  cells.get(iso).tabIndex = 0;
  cells.get(iso).focus();
  if (cells.get(iso).matches(':focus-visible')) showPreview(iso);
}

// Blocks can go on any day, leave only on working days.
const dayAt = target => {
  const cell = target.closest(currentTool() === 'BLOCK' ? '.day' : 'button.day');
  return cell ? cell.dataset.date : null;
};

function wireUpCalendar() {
  const calendar = $('months');
  let drag = null;
  let pointer = '';

  // Mouse: mark on press so a drag can continue across days.
  // Touch and keyboard: mark on click, so swiping still scrolls the page.
  calendar.addEventListener('pointerdown', e => {
    pointer = e.pointerType;
    const iso = dayAt(e.target);
    if (!iso || pointer !== 'mouse' || e.button !== 0) return;
    if (currentTool() === 'BLOCK') {
      blockStart = iso;
      showPreview(iso);
      return;
    }
    drag = actionFor(iso);
    mark(iso, drag);
  });
  calendar.addEventListener('pointerover', e => {
    if (!(e.buttons & 1)) drag = blockStart = null;
    const iso = drag && dayAt(e.target);
    if (iso) mark(iso, drag);
    // While a block is being dragged, gaps and bars keep the last day pointed at.
    if (e.pointerType === 'mouse') showPreview(dayAt(e.target) || (blockStart ? pointedAt : null));
  });
  calendar.addEventListener('pointerleave', () => { if (!blockStart) showPreview(null); });
  calendar.addEventListener('focusin', e => {
    if (e.target.matches('button.day:focus-visible')) showPreview(e.target.dataset.date);
  });
  calendar.addEventListener('focusout', e => {
    if (e.target.dataset.date === pointedAt) showPreview(null);
  });
  window.addEventListener('scroll', () => { if (!blockStart) showPreview(null); }, { passive: true });
  const showTool = () => calendar.classList.toggle('blocking', currentTool() === 'BLOCK');
  $('tools').addEventListener('change', showTool);
  showTool();
  window.addEventListener('pointerup', () => {
    if (blockStart) {
      const range = [blockStart, pointedAt || blockStart].sort();
      blockStart = null;
      editBlock(null, ...range);
    }
    drag = null;
  });
  window.addEventListener('pointercancel', () => { drag = blockStart = null; });
  calendar.addEventListener('click', e => {
    const iso = dayAt(e.target);
    const pressed = iso && (e.detail === 0 || pointer !== 'mouse');
    if (currentTool() === 'BLOCK') {
      if (pressed) editBlock(null, iso);
      return;
    }
    if (pressed) mark(iso, actionFor(iso));
    if (iso) focusDay(iso);
  });
  calendar.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    let iso = dayAt(e.target);
    if (!step || !iso) return;
    e.preventDefault();
    do { iso = addDays(iso, step); } while (cells.has(iso) && !isWorkday(iso));
    if (cells.has(iso)) focusDay(iso);
  });
}

function wireUpControls() {
  const input = $('entitlement');
  input.value = state.entitlement ?? '';
  input.addEventListener('input', () => {
    state.entitlement = cleanEntitlement(input.value);
    save();
    render();
  });
  input.addEventListener('change', () => { input.value = state.entitlement ?? ''; });

  $('reset').addEventListener('click', () => {
    if (!Object.keys(state.plan).length) return say('No days are marked.');
    if (!confirm('Clear all marked AL and OIL days? Your blocks will stay.')) return;
    state.plan = {};
    save();
    render();
  });
}
