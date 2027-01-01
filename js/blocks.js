// The user's own blocks: bars in the calendar, the list, and the dialog.
'use strict';

// Draws each block as a bar, split where a week or month ends.
function drawBlocks() {
  new Set(blockRows.values()).forEach(strip => strip.replaceChildren());
  state.blocks.sort((a, b) => a.from.localeCompare(b.from) || b.to.localeCompare(a.to));
  for (const block of state.blocks) {
    let from = block.from;
    while (from <= block.to) {
      let to = from;
      while (to < block.to && column(to) < 7 && blockRows.get(addDays(to, 1)) === blockRows.get(from)) to = addDays(to, 1);
      const bar = el('button', 'block');
      bar.type = 'button';
      bar.title = block.text;
      bar.setAttribute('aria-label', `Block: ${block.text}, ${rangeLabel(block.from, block.to)}`);
      bar.append(el('span', '', block.text));
      bar.style.gridColumn = `${column(from)} / ${column(to) + 1}`;
      bar.classList.toggle('first', from === block.from);
      bar.classList.toggle('last', to === block.to);
      bar.dataset.block = state.blocks.indexOf(block);
      bar.addEventListener('click', () => editBlock(block));
      blockRows.get(from).append(bar);
      from = addDays(to, 1);
    }
  }
}

function renderBlockList() {
  $('no-blocks').hidden = state.blocks.length > 0;
  $('block-list').replaceChildren(...state.blocks.map(block => {
    let working = 0;
    let onLeave = 0;
    for (let iso = block.from; iso <= block.to; iso = addDays(iso, 1)) {
      const type = state.plan[iso];
      if (isWorkday(iso)) working += 1;
      if (type) onLeave += type === 'OIL' ? 1 : COST[type];
    }
    const button = el('button');
    button.type = 'button';
    button.title = 'Edit block';
    button.append(el('b', '', block.text), el('span', '', rangeLabel(block.from, block.to)),
      el('span', '', `${plural(working, 'working day')}, ${onLeave} on leave`));
    button.addEventListener('click', () => editBlock(block));
    const item = el('li');
    item.append(button);
    return item;
  }));
}

let editing = null;   // The block being edited, or null for a new one
function editBlock(block, from = '', to = from) {
  editing = block;
  $('block-title').textContent = block ? 'Edit block' : 'Add block';
  $('block-delete').hidden = !block;
  $('block-text').value = block ? block.text : '';
  $('block-from').value = block ? block.from : from;
  $('block-to').value = block ? block.to : to;
  $('block-to').min = $('block-from').value || FIRST;
  showPreview(null);
  $('block-editor').showModal();
  $('block-text').focus();
}

function wireUpBlocks() {
  const from = $('block-from');
  const to = $('block-to');
  const text = $('block-text');
  from.min = FIRST;
  from.max = to.max = LAST;
  from.addEventListener('change', () => {
    to.min = from.value || FIRST;
    if (from.value && to.value < from.value) to.value = from.value;
  });
  text.addEventListener('input', () => text.setCustomValidity(''));

  const finish = () => {
    drawBlocks();
    save();
    render();
    $('block-editor').close();
  };
  $('block-editor').querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!text.value.trim()) {
      text.setCustomValidity('Enter a comment.');
      text.reportValidity();
      return;
    }
    const block = { from: from.value, to: to.value, text: text.value.trim() };
    if (editing) state.blocks.splice(state.blocks.indexOf(editing), 1);
    state.blocks.push(block);
    finish();
    document.querySelector(`[data-block="${state.blocks.indexOf(block)}"]`).focus();
  });
  $('block-delete').addEventListener('click', () => {
    state.blocks.splice(state.blocks.indexOf(editing), 1);
    finish();
    say('Block deleted.');
  });
  $('block-cancel').addEventListener('click', () => $('block-editor').close());
  $('add-block').addEventListener('click', () => editBlock(null));
}
