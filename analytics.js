// Only a successful PNG export. The artwork and the event detail stay in the editor.
(() => {
  'use strict';
  const dialog = document.getElementById('downloadDialog');
  const button = document.getElementById('export');
  document.addEventListener('omochi-action', event => {
    try {
      if (event.detail?.name === 'export_generated' && dialog?.open && button?.disabled)
        window.minaTrack?.('export_generated');
    } catch { /* Saving the image must never depend on measurement. */ }
  });
})();
