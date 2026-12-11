/* Müllabfuhr-Kachel (Leerungstermine). Quelle: Abfuhrkalender als ICS-Datei (data/leerung.ics),
   z. B. vom Portal des Abfallzweckverbands. Die Datei enthält nur Datum und Tonne, keine Adresse.
   Ohne ladbare Datei (z. B. beim Öffnen per Doppelklick) werden die Termine aus MUELL_FALLBACK (js/data.js) genutzt.
   Jedes Jahr die neue ICS-Datei in den Ordner data/ legen. */

const MUELL_DATEI = 'data/leerung.ics';
const MUELL_ARTEN = [
  { suche: /papier/i, name: 'Papiertonne',       farbe: '#2f6fd0' },
  { suche: /gelb/i,   name: 'Gelbe Tonne / Sack', farbe: '#e8b923' },
  { suche: /rest/i,   name: 'Restmülltonne',      farbe: '#59616b' },
];
let muellTermine = [];   // [{ datum: Date, art: {name, farbe} }]

const artVon = text => MUELL_ARTEN.find(a => a.suche.test(text)) || { name: text, farbe: '#888' };
const tagStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/* ICS lesen: nur ganztägige Termine (DTSTART;VALUE=DATE) mit SUMMARY */
function leseIcs(text) {
  const t = text.replace(/\r?\n[ \t]/g, '');   // gefaltete Zeilen zusammenfügen
  return t.split('BEGIN:VEVENT').slice(1).map(ev => {
    const d = ev.match(/DTSTART[^:\n]*:(\d{4})(\d{2})(\d{2})/), s = ev.match(/SUMMARY[^:\n]*:([^\r\n]*)/);
    return d && s ? { datum: new Date(+d[1], d[2] - 1, +d[3]), art: artVon(s[1].replace(/\\,/g, ',').trim()) } : null;
  }).filter(Boolean).sort((a, b) => a.datum - b.datum);
}

/* Für den Monatskalender: { Tag: Farbe der ersten Tonne } */
function muellImMonat(jahr, monat) {
  const tage = {};
  muellTermine.filter(m => m.datum.getFullYear() === jahr && m.datum.getMonth() === monat)
    .forEach(m => { tage[m.datum.getDate()] = tage[m.datum.getDate()] || m.art.farbe; });
  return tage;
}

function renderMuell() {
  const heute = tagStart(new Date());
  // Kommende Termine nach Datum gruppieren (mehrere Tonnen am selben Tag)
  const gruppen = [];
  muellTermine.filter(m => m.datum >= heute).forEach(m => {
    const g = gruppen.find(x => +x.datum === +m.datum);
    g ? g.arten.push(m.art) : gruppen.push({ datum: m.datum, arten: [m.art] });
  });
  const naechste = gruppen.slice(0, 4);
  const tage = d => Math.round((d - heute) / 864e5);
  const wann = n => n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`;
  const namen = g => g.arten.map(a => a.name).join(' + ');

  let hinweis = '';
  const dran = naechste.find(g => tage(g.datum) <= 1);
  if (dran) hinweis = tage(dran.datum) === 0
    ? `<div class="mhinweis">🗑️ Heute wird geleert: ${namen(dran)}</div>`
    : `<div class="mhinweis">🗑️ Morgen: ${namen(dran)}. Heute Abend rausstellen!</div>`;

  $('muellListe').innerHTML = hinweis + (naechste.length
    ? naechste.map(g => {
        const n = tage(g.datum);
        return `<div class="mrow${n <= 1 ? ' bald' : ''}">
          ${g.arten.map(a => `<span class="tonne" style="background:${a.farbe}"></span>`).join('')}
          <span>${namen(g)}</span>
          <span class="when">${TAGE[g.datum.getDay()].slice(0, 2)}, ${pad(g.datum.getDate())}.${pad(g.datum.getMonth() + 1)}. · ${wann(n)}</span>
        </div>`;
      }).join('')
    : '<div class="sub">Keine weiteren Termine. Neue Datei data/leerung.ics einspielen.</div>');
}

async function ladeMuell() {
  try {
    const r = await fetch(MUELL_DATEI, { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    muellTermine = leseIcs(await r.text());
  } catch (e) {
    muellTermine = MUELL_FALLBACK.map(f => {
      const [j, m, t] = f.datum.split('-').map(Number);
      return { datum: new Date(j, m - 1, t), art: artVon(f.text) };
    });
  }
  renderMuell();
  renderKalender();   // Markierungen im Monatskalender
}

function initMuell() {
  ladeMuell();
  setInterval(renderMuell, 5 * 60000);
}
