// Starts the page: loads the holiday file, then builds and draws everything.
'use strict';

// Call this after any change to the plan. It redraws everything that depends on it.
function render() {
  const breaks = findBreaks(state.plan);
  renderDays(breaks);
  renderStats();
  renderBatches(breaks.filter(b => b.al));
  renderOIL();
  renderBlockList();
  showPreview();
}

// The page title, and the note at the bottom saying where the holidays came from.
function showHolidayInfo(info) {
  document.title = $('title').textContent = `${COUNTRY} Annual Leave Planner ${YEAR}`;
  const source = $('source');
  source.textContent = 'Public holidays are from ';
  if (/^https?:\/\//i.test(info.source || '')) {
    const link = el('a', '', new URL(info.source).hostname);
    link.href = info.source;
    source.append(link);
  } else {
    source.append(info.source || 'an unnamed source');
  }
  if (info.retrieved) source.append(`, retrieved ${info.retrieved}`);
  if (info['source last updated']) source.append(` (source last updated ${info['source last updated']})`);
  source.append('.');
}

function start(text) {
  let holidays;
  try {
    holidays = parseHolidays(text);
  } catch (error) {
    askForFile(`The holiday file needs fixing:\n${error.message}`);
    return;
  }
  useHolidays(holidays);
  load();
  showHolidayInfo(holidays.info);
  buildCalendar();
  drawBlocks();
  wireUpCalendar();
  wireUpControls();
  wireUpBlocks();
  render();
  $('setup').hidden = true;
  $('app').hidden = false;
}

function askForFile(text) {
  $('setup').hidden = false;
  $('setup-text').textContent = text;
}

$('setup-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) start(await file.text());
});

(async () => {
  let text;
  try {
    const response = await fetch(HOLIDAY_FILE, { cache: 'no-cache' });
    if (!response.ok) throw new Error(response.status);
    text = await response.text();
  } catch {
    askForFile(location.protocol === 'file:'
      ? `Browsers don't let a page opened straight from disk read other files. Choose ${HOLIDAY_FILE} from this page's folder to continue.`
      : `${HOLIDAY_FILE} could not be loaded. Reload the page, or choose a holiday file to continue.`);
    return;
  }
  start(text);
})();
