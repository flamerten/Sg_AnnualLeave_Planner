// The balances in the top bar, and the AL and OIL lists in the side panel.
'use strict';

function setStat(id, value, caption, over) {
  const node = $(id);
  node.firstElementChild.textContent = value;
  node.lastElementChild.textContent = caption;
  node.classList.toggle('over', over);
}

// The balances in the top bar.
function renderStats() {
  const used = countAL(state.plan);
  const oilUsed = countOIL(state.plan);
  if (state.entitlement === null) {
    setStat('al-stat', used, 'AL marked', false);
  } else {
    const left = state.entitlement - used;
    setStat('al-stat', Math.abs(left), left < 0 ? 'AL over limit' : 'AL left', left < 0);
  }
  // The pool can shrink below what is marked if the holiday file is edited later.
  const oilLeft = OIL_HOLIDAYS.length - oilUsed;
  if (oilLeft < 0) setStat('oil-stat', -oilLeft, 'OIL over limit', true);
  else setStat('oil-stat', `${oilLeft} of ${OIL_HOLIDAYS.length}`, 'OIL left', false);
  const noOIL = !OIL_HOLIDAYS.length && !oilUsed;
  ['oil-stat', 'oil-tool', 'oil-section'].forEach(id => { $(id).hidden = noOIL; });
}

function alDate(iso) {
  const type = state.plan[iso];
  return label(iso) + (type === 'AM' || type === 'PM' ? ' ' + type : '');
}

// Lists each stretch of AL to apply for, with the days off it gives.
function renderAL(breaks) {
  const box = $('al-list');
  if (!breaks.length) {
    box.replaceChildren(el('p', 'empty', 'No AL marked yet. Choose a working day to start.'));
    return;
  }
  const table = el('table');
  const head = table.createTHead().insertRow();
  ['Start', 'End', 'AL', 'Days off'].forEach(text => {
    const th = el('th', '', text);
    th.scope = 'col';
    head.append(th);
  });
  for (const b of breaks) {
    const body = table.createTBody();
    const row = body.insertRow();
    const jump = el('button', 'jump', alDate(b.alStart));
    jump.type = 'button';
    jump.title = 'Show in calendar';
    const start = el('td');
    start.append(jump);
    body.addEventListener('click', () => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      cells.get(b.alStart).scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      spotlight(b);
      setTimeout(spotlight, 1800);
    });
    body.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') spotlight(b); });
    body.addEventListener('pointerleave', () => spotlight());
    row.append(start, el('td', '', alDate(b.alEnd)), el('td', 'n', b.al), el('td', 'n', b.days));
    const from = label(b.start) + (b.startHalf === 'PM' ? ' PM' : '');
    const to = label(b.end) + (b.endHalf === 'AM' ? ' AM' : '');
    const span = from === to || (b.start === b.end) ? alDate(b.start) : `${from} to ${to}`;
    const detail = el('td', 'break', `Full break: ${span}${b.oil ? `, including ${b.oil} OIL` : ''}`);
    detail.colSpan = 4;
    body.insertRow().append(detail);
  }
  const total = table.createTFoot().insertRow();
  const name = el('td', '', 'Total');
  name.colSpan = 2;
  total.append(name, el('td', 'n', countAL(state.plan)),
    el('td', 'n', breaks.reduce((sum, b) => sum + b.days, 0)));
  box.replaceChildren(table);
}

// OIL days are interchangeable, so marked days are simply listed in order.
function renderOIL() {
  const placed = Object.keys(state.plan).filter(iso => state.plan[iso] === 'OIL').sort();
  const row = (left, right) => {
    const li = el('li');
    li.append(el('span', '', left), el('span', '', right));
    return li;
  };
  $('oil-list').replaceChildren(
    ...OIL_HOLIDAYS.map(iso => row(label(iso), HOLIDAYS[iso])),
    row('Marked on', placed.length ? placed.map(label).join(', ') : 'None yet')
  );
}
