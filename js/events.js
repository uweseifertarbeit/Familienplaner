/* Termine-Kachel mit Kalenderauswahl und Google-Status. Daten kommen aus js/quelle.js. */

function renderGoogleStatus() {
  const el = $('googleStatus');
  if (!googleAktiv()) el.textContent = 'Beispieldaten. Für Google Kalender die Client-ID in js/data.js eintragen (siehe README).';
  else if (quelle.live) el.innerHTML = 'Verbunden mit Google Kalender · <button class="chip" data-google="trennen">Trennen</button>'
    + (quelle.fehler ? ` · ${quelle.fehler}` : '');
  else el.innerHTML = (quelle.fehler ? quelle.fehler + ' · ' : '') + '<button class="chip" data-google="verbinden">🔗 Mit Google verbinden</button>';
}

function renderTermine() {
  const waehlbar = quelle.kalender.filter(k => !k.geburtstage);   // Geburtstage haben eine eigene Kachel
  $('kalenderAuswahl').innerHTML = waehlbar.map(k =>
    `<button class="chip" data-kalender="${quelle.kalender.indexOf(k)}" aria-pressed="${quelle.auswahl.has(k.id)}"><b style="background:${k.farbe}"></b>${k.name}</button>`
  ).join('');

  const liste = quelle.heute.filter(t => quelle.auswahl.has(t.kalender));
  $('terminListe').innerHTML = liste.length
    ? liste.map(t => {
        const k = quelle.kalender.find(x => x.id === t.kalender);
        return `<div class="ev"><time>${t.zeit}</time><div class="bar" style="background:${k ? k.farbe : 'var(--mut)'}"></div><div>${t.titel}<small>${t.wer}</small></div></div>`;
      }).join('')
    : '<div class="sub">Keine Termine heute.</div>';
  renderGoogleStatus();
}

function initTermine() {
  $('kalenderAuswahl').addEventListener('click', e => {
    const b = e.target.closest('[data-kalender]');
    if (!b) return;
    const k = quelle.kalender[+b.dataset.kalender];
    quelle.auswahl.has(k.id) ? quelle.auswahl.delete(k.id) : quelle.auswahl.add(k.id);
    if (quelle.live) speichereWert('fp-kalender-auswahl', [...quelle.auswahl]);
    renderTermine(); renderKalender();
  });
  // Verbinden/Trennen: das Verbinden muss direkt im Klick starten
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-google]');
    if (!g) return;
    if (g.dataset.google === 'verbinden') verbindeUndLade(); else trenneGoogle();
  });
  renderTermine();
}
