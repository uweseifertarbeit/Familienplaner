/* Datenquelle für Termine, Monatspunkte und Geburtstage.
   Demo-Modus: Beispieldaten aus data.js. Live-Modus: Google Kalender (js/google.js).
   Die Kacheln fragen nur über diese Funktionen nach Daten. */

const quelle = {
  live: false,
  fehler: '',
  kalender: KALENDER.map(k => ({ ...k })),
  auswahl: new Set(KALENDER.filter(k => k.an).map(k => k.id)),
  heute: TERMINE,
  monate: {},   // "2026-11" -> { tage: {kalenderId: [Tage]}, geburtstage: [{tag, name}] }
};
const ladend = {};
const monatKey = (jahr, monat) => `${jahr}-${monat}`;

/* ---- Abfragen für die Kacheln ---- */
function tageMitTerminen(jahr, monat) {
  if (!quelle.live) return TERMIN_TAGE;
  const m = quelle.monate[monatKey(jahr, monat)];
  if (!m) return [];
  const tage = quelle.kalender.filter(k => quelle.auswahl.has(k.id)).flatMap(k => m.tage[k.id] || []);
  return [...new Set(tage)];
}

function geburtstageIn(jahr, monat) {
  if (!quelle.live) return GEBURTSTAGE.filter(g => g.monat === monat + 1).sort((a, b) => a.tag - b.tag);
  const m = quelle.monate[monatKey(jahr, monat)];
  return m ? m.geburtstage : [];
}

/* ---- Laden aus Google ---- */
function termin(e, k) {
  const ganztags = !!e.start.date;
  const start = new Date(ganztags ? e.start.date + 'T00:00' : e.start.dateTime);
  return {
    zeit: ganztags ? 'ganztägig' : `${pad(start.getHours())}:${pad(start.getMinutes())}`,
    titel: e.summary || '(ohne Titel)', kalender: k.id, wer: k.name, start,
  };
}

async function ladeHeute() {
  const von = new Date(); von.setHours(0, 0, 0, 0);
  const bis = new Date(von); bis.setDate(bis.getDate() + 1);
  const listen = await Promise.all(quelle.kalender.filter(k => !k.geburtstage).map(async k =>
    (await googleEvents(k.id, von, bis)).map(e => termin(e, k))));
  quelle.heute = listen.flat().sort((a, b) => a.start - b.start);
}

async function ladeMonat(jahr, monat) {
  const von = new Date(jahr, monat, 1), bis = new Date(jahr, monat + 1, 1);
  const eintrag = { tage: {}, geburtstage: [] };
  await Promise.all(quelle.kalender.map(async k => {
    const events = await googleEvents(k.id, von, bis);
    if (k.geburtstage) eintrag.geburtstage.push(...events.map(e => ({ tag: termin(e, k).start.getDate(), name: e.summary || '' })));
    else eintrag.tage[k.id] = events.map(e => termin(e, k).start.getDate());
  }));
  eintrag.geburtstage.sort((a, b) => a.tag - b.tag);
  quelle.monate[monatKey(jahr, monat)] = eintrag;
}

/* Lädt einen Monat nach, falls noch nicht vorhanden, und zeichnet den Kalender danach neu. */
function sichereMonat(jahr, monat) {
  const key = monatKey(jahr, monat);
  if (!quelle.live || quelle.monate[key] || ladend[key]) return;
  ladend[key] = true;
  ladeMonat(jahr, monat)
    .catch(() => { quelle.monate[key] = { tage: {}, geburtstage: [] }; })   // bei Fehler leer, damit es keine Endlosschleife gibt
    .finally(() => { delete ladend[key]; renderKalender(); });
}

/* ---- Verbinden ---- */
async function verbindeUndLade() {
  if (!(await googleAnmelden())) { quelle.fehler = 'Bitte erneut verbinden'; renderGoogleStatus(); return; }
  try {
    quelle.kalender = await googleKalenderListe();
    const gespeichert = ladeWert('fp-kalender-auswahl', null);
    quelle.auswahl = new Set(gespeichert || quelle.kalender.filter(k => k.primaer).map(k => k.id));
    quelle.live = true; quelle.fehler = ''; quelle.monate = {};
    await ladeHeute();
  } catch (e) {
    quelle.fehler = 'Kalender konnten nicht geladen werden';
  }
  renderTermine(); renderKalender();
}

function trenneGoogle() {
  googleTrennen();
  quelle.live = false; quelle.fehler = ''; quelle.monate = {};
  quelle.kalender = KALENDER.map(k => ({ ...k }));
  quelle.auswahl = new Set(KALENDER.filter(k => k.an).map(k => k.id));
  quelle.heute = TERMINE;
  renderTermine(); renderKalender();
}

async function initQuelle() {
  if (googleAktiv()) {
    try { await googleInit(); } catch (e) { quelle.fehler = 'Google konnte nicht geladen werden'; }
  }
  renderGoogleStatus();
  if (googleAktiv() && tokenClient && ladeWert('fp-google-verbunden', false)) verbindeUndLade();

  // Alle 10 Minuten aktualisieren
  setInterval(async () => {
    if (!quelle.live) return;
    try {
      await ladeHeute();
      quelle.monate = {};
      renderTermine(); renderKalender();
    } catch (e) { quelle.fehler = 'Bitte erneut verbinden'; renderGoogleStatus(); }
  }, 10 * 60000);
}
