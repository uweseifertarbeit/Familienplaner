/* Tagesplan: ein Motto und je drei Rezepte für Mittag und Abend.
   - Bleibt bis zur Wechselstunde (CONFIG.wechselStunde) gleich.
   - Stimmen sind anonym (nur Zähler). Beim Tageswechsel fließen sie in die Auswertung (VERLAUF).
   - Schlüssel für Stimmen: "m:<Index>" fürs Motto, "mittag:<Index>" / "abend:<Index>" für Rezepte. */

const VERLAUF = ladeWert('fp-verlauf', {});   // Thema -> Punkte aus früheren Tagen
let plan = ladeWert('fp-plan', null);          // { tag, motto, mahlzeiten:{mittag:[..],abend:[..]}, stimmen:{} }

/* Ab der Wechselstunde gilt schon der nächste Kalendertag. */
function tagesSchluessel() {
  const n = new Date(Date.now() + (24 - CONFIG.wechselStunde) * 36e5);
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}

function speicherePlan() {
  speichereWert('fp-plan', plan);
  speichereWert('fp-verlauf', VERLAUF);
}

function themaVon(key) {
  const [art, i] = key.split(':');
  return art === 'm' ? MOTTOS[i].tag : REZEPTE[art][i].tag;
}

/* Punkte eines Themas: frühere Tage plus heutige Stimmen */
function punkte(thema) {
  let s = VERLAUF[thema] || 0;
  for (const k in plan.stimmen) if (themaVon(k) === thema) s += plan.stimmen[k].hoch - plan.stimmen[k].runter;
  return s;
}

/* Zufällig wählen: Themen mit mehr Punkten sind wahrscheinlicher. */
function waehle(anzahl, themaFuer, ausser) {
  const gewichte = Array.from({ length: anzahl }, (_, i) =>
    ausser.includes(i) ? 0 : Math.max(0.15, 1 + punkte(themaFuer(i)) * 0.4));
  return gewichteteAuswahl(gewichte);
}

/* VORGEMERKT (Claude API): Das Motto soll später zum Aktionstag des Tages (AKTIONSTAGE in js/aktionstage.js),
   zum Wetter und zur Auswertung passen. Bis dahin wählt waehle() zufällig nach Themenpunkten. */
function neuerTag() {
  if (plan) {   // Stimmen des alten Tages in die Auswertung übernehmen
    for (const k in plan.stimmen) {
      const t = themaVon(k), v = plan.stimmen[k];
      VERLAUF[t] = (VERLAUF[t] || 0) + v.hoch - v.runter;
    }
  }
  plan = { tag: tagesSchluessel(), stimmen: {}, mahlzeiten: {} };
  plan.motto = waehle(MOTTOS.length, i => MOTTOS[i].tag, []);
  for (const art of ['mittag', 'abend']) {
    const gewaehlt = [];
    while (gewaehlt.length < 3) gewaehlt.push(waehle(REZEPTE[art].length, i => REZEPTE[art][i].tag, gewaehlt));
    plan.mahlzeiten[art] = gewaehlt;
  }
  speicherePlan();
}

/* Beim Start und regelmäßig aufrufen. Gibt true zurück, wenn ein neuer Tag begonnen hat. */
function pruefeTageswechsel() {
  if (plan && plan.tag === tagesSchluessel()) return false;
  neuerTag();
  return true;
}

function stimmeAb(key, richtung) {
  const v = plan.stimmen[key] = plan.stimmen[key] || { hoch: 0, runter: 0, verlauf: '' };
  if (richtung > 0) v.hoch++; else v.runter++;
  v.verlauf += richtung > 0 ? 'h' : 'r';
  speicherePlan();
}

/* Nimmt die letzte (anonyme) Stimme zu diesem Eintrag zurück. */
function zuruecknehmen(key) {
  const v = plan.stimmen[key];
  if (!v || !v.verlauf) return;
  if (v.verlauf.slice(-1) === 'h') v.hoch--; else v.runter--;
  v.verlauf = v.verlauf.slice(0, -1);
  speicherePlan();
}

function auswertungText() {
  const themen = new Set([...Object.keys(VERLAUF), ...Object.keys(plan.stimmen).map(themaVon)]);
  const mehr = [], weniger = [];
  themen.forEach(t => { const p = punkte(t); if (p > 0) mehr.push(t); else if (p < 0) weniger.push(t); });
  if (!mehr.length && !weniger.length) return 'Auswertung: noch keine Stimmen.';
  return 'Auswertung: ' + [mehr.length && 'mehr ' + mehr.join(', '), weniger.length && 'weniger ' + weniger.join(', ')].filter(Boolean).join(' · ');
}

function auswertungZuruecksetzen() {
  Object.keys(VERLAUF).forEach(k => delete VERLAUF[k]);
  plan.stimmen = {};
  speicherePlan();
}

/* Nur für die Vorführung: löst den Tageswechsel sofort aus. */
function demoWechsel() {
  plan.tag = 'alt';
  pruefeTageswechsel();
}
