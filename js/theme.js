// The System, Light and Dark switch. Loaded in the head, so a saved choice applies before the page is drawn.
'use strict';

{
  const KEY = 'al-planner-theme';
  const root = document.documentElement;
  const isForced = theme => theme === 'light' || theme === 'dark';

  // With no theme set on the page, the colours follow the device.
  const apply = theme => {
    if (isForced(theme)) root.dataset.theme = theme;
    else delete root.dataset.theme;
  };
  const saved = () => {
    try { return localStorage.getItem(KEY); } catch { return null; }
  };
  const showChoice = () => {
    document.querySelector(`input[name="theme"][value="${root.dataset.theme || 'system'}"]`).checked = true;
  };

  apply(saved());

  document.addEventListener('DOMContentLoaded', () => {
    showChoice();
    document.getElementById('theme').addEventListener('change', e => {
      apply(e.target.value);
      try { localStorage.setItem(KEY, e.target.value); } catch { /* Still works for this visit. */ }
    });
  });
  // Keep other open tabs in step.
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return;
    apply(e.newValue);
    showChoice();
  });
}
