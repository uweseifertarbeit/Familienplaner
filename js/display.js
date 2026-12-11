/* Vollbild und „Display an“ (Wake Lock). Beides muss per Tippen gestartet werden. */

let wachSperre = null;

function initAnzeige() {
  const vollbild = $('btnVollbild'), wach = $('btnWach');

  // Vollbild
  if (!document.documentElement.requestFullscreen) vollbild.style.display = 'none';
  vollbild.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (e) { vollbild.textContent = 'Vollbild hier nicht erlaubt'; }
  };
  document.addEventListener('fullscreenchange', () => {
    const an = !!document.fullscreenElement;
    vollbild.textContent = an ? '✕ Vollbild beenden' : '⛶ Vollbild';
    vollbild.setAttribute('aria-pressed', an);
  });

  // Display an
  async function sperreAnfordern() {
    try {
      wachSperre = await navigator.wakeLock.request('screen');
      wachSperre.addEventListener('release', () => { wachSperre = null; wach.setAttribute('aria-pressed', false); });
      wach.setAttribute('aria-pressed', true);
    } catch (e) { wach.textContent = '💡 nicht verfügbar'; wach.dataset.want = '0'; }
  }
  wach.onclick = () => {
    const will = wach.dataset.want !== '1';
    wach.dataset.want = will ? '1' : '0';
    if (will) { if (navigator.wakeLock) sperreAnfordern(); else wach.textContent = '💡 nicht verfügbar'; }
    else if (wachSperre) wachSperre.release();
  };
  // Nach Tab-Wechsel die Sperre wieder holen
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wach.dataset.want === '1' && !wachSperre) sperreAnfordern();
  });
}
