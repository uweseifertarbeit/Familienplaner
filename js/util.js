/* Hilfsfunktionen, von allen Dateien genutzt */

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');

const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* Lokaler Speicher des Browsers (nur auf diesem Tablet) */
function ladeWert(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return fallback; }
}
function speichereWert(key, wert) {
  try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* Speicher nicht verfügbar */ }
}

/* Zufallsauswahl nach Gewichten. Gibt den Index zurück. Gewicht 0 wird nie gewählt. */
function gewichteteAuswahl(gewichte) {
  let x = Math.random() * gewichte.reduce((a, b) => a + b, 0);
  for (let i = 0; i < gewichte.length; i++) {
    x -= gewichte[i];
    if (x <= 0 && gewichte[i] > 0) return i;
  }
  return Math.max(0, gewichte.findIndex(g => g > 0));
}
