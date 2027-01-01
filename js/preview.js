// Previews the break a day would give, before it is marked.
'use strict';

// Shows what the break would be if the pointed-at day were marked with the current tool.
let pointedAt = null;
let blockStart = null;   // Where a drag with the Block tool began
function showPreview(iso = pointedAt) {
  pointedAt = iso;
  const tip = $('tip');
  tip.hidden = true;
  document.querySelectorAll('.preview, .picking, [class*="ghost-"]').forEach(cell => {
    cell.classList.remove('preview', 'picking', ...TYPES.map(t => 'ghost-' + t));
    if (!cell.classList.contains('in-break')) cell.classList.remove('run-start', 'run-end');
  });
  if (!iso) return;

  const tool = currentTool();
  const marked = state.plan[iso];
  let plan = state.plan;
  let text = '';
  if (tool === 'BLOCK') {
    const [from, to] = [blockStart || iso, iso].sort();
    for (const [day, cell] of cells) cell.classList.toggle('picking', day >= from && day <= to);
    text = rangeLabel(from, to);
  } else if (!marked) {
    if (tool === 'CLEAR') return;
    if (tool === 'OIL' && countOIL(plan) >= OIL_HOLIDAYS.length) text = 'No OIL left';
    else plan = { ...plan, [iso]: tool };
  }
  if (!text) {
    const run = findBreaks(plan).find(b => iso >= b.start && iso <= b.end);
    const cost = [run.al && `${run.al} AL`, run.oil && `${run.oil} OIL`].filter(Boolean).join(' + ');
    text = `${cost}, ${plural(run.days, 'day')} off`;
    if (!marked) {
      cells.get(iso).classList.add('ghost-' + tool);
      for (const [day, cell] of cells) {
        if (day < run.start || day > run.end || cell.classList.contains('in-break')) continue;
        cell.classList.add('preview');
        cell.classList.toggle('run-start', day === run.start);
        cell.classList.toggle('run-end', day === run.end);
      }
    }
  }

  tip.textContent = text;
  tip.hidden = false;
  const box = cells.get(iso).getBoundingClientRect();
  const left = Math.min(Math.max(8, box.left + box.width / 2 - tip.offsetWidth / 2),
    document.documentElement.clientWidth - tip.offsetWidth - 8);
  const above = box.top - tip.offsetHeight - 4;
  const top = above > document.querySelector('.bar').getBoundingClientRect().bottom ? above : box.bottom + 4;
  tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}
