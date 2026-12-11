/* Monatskalender-Kachel mit Blättern. Zeigt Termin-Punkte und 🎂 an Geburtstagen. */

const kalenderAnsicht = { jahr: new Date().getFullYear(), monat: new Date().getMonth() };

function renderKalender() {
  const { jahr, monat } = kalenderAnsicht;
  const heute = new Date();
  const gitter = $('monatGitter');
  const geburtstagsTage = geburtstageIn(jahr, monat).map(g => g.tag);
  const terminTage = tageMitTerminen(jahr, monat);
  const muellTage = muellImMonat(jahr, monat);

  $('monatName').textContent = `${MONATE[monat]} ${jahr}`;
  gitter.innerHTML = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(t => `<div class="h">${t}</div>`).join('');

  const erster = (new Date(jahr, monat, 1).getDay() + 6) % 7;      // Montag = 0
  const tageImMonat = new Date(jahr, monat + 1, 0).getDate();
  const tageVorMonat = new Date(jahr, monat, 0).getDate();
  const zeilen = 6;   // immer 6 Wochen, damit die Kachel in jedem Monat gleich hoch bleibt

  for (let i = 0; i < zeilen * 7; i++) {
    let tag = i - erster + 1, ausserhalb = false;
    if (tag < 1) { tag += tageVorMonat; ausserhalb = true; }
    else if (tag > tageImMonat) { tag -= tageImMonat; ausserhalb = true; }
    const istHeute = !ausserhalb && jahr === heute.getFullYear() && monat === heute.getMonth() && tag === heute.getDate();
    const klassen = ['d', ausserhalb && 'out', i % 7 > 4 && 'we', istHeute && 'today'].filter(Boolean).join(' ');
    const punkt = !ausserhalb && !istHeute && terminTage.includes(tag) ? '<i></i>' : '';
    const torte = !ausserhalb && geburtstagsTage.includes(tag) ? '<u class="bdm">🎂</u>' : '';
    const tonne = !ausserhalb && muellTage[tag] ? `<u class="mm" style="background:${muellTage[tag]}" title="Müllabfuhr"></u>` : '';
    gitter.insertAdjacentHTML('beforeend', `<div class="${klassen}">${tag}${punkt}${torte}${tonne}</div>`);
  }
  renderGeburtstage();
  sichereMonat(jahr, monat);   // im Live-Modus Monat nachladen
}

function initKalender() {
  $('monatZurueck').onclick = () => { blaettere(-1); };
  $('monatVor').onclick = () => { blaettere(1); };
  renderKalender();
}

function blaettere(schritt) {
  const d = new Date(kalenderAnsicht.jahr, kalenderAnsicht.monat + schritt, 1);
  kalenderAnsicht.jahr = d.getFullYear();
  kalenderAnsicht.monat = d.getMonth();
  renderKalender();
}
