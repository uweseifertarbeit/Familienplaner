/* Geburtstage-Kachel. Folgt dem Monat, der im Kalender angezeigt wird.
   Quelle: Google-Kalender „Geburtstage“ (aus Kontakten) oder Beispieldaten. */

function renderGeburtstage() {
  const { jahr, monat } = kalenderAnsicht;
  const heute = new Date();
  const liste = geburtstageIn(jahr, monat);
  $('geburtstagTitel').textContent = `Geburtstage im ${MONATE[monat]}`;
  $('geburtstagListe').innerHTML = liste.length
    ? liste.map(g => {
        const istHeute = jahr === heute.getFullYear() && monat === heute.getMonth() && g.tag === heute.getDate();
        const alter = g.jahr ? ` <small class="sub">wird ${jahr - g.jahr}</small>` : '';   // Alter nur, wenn das Geburtsjahr bekannt ist
        return `<div class="bd"><b>${g.tag}.</b><span>${istHeute ? '🎂 ' : ''}${g.name}${alter}</span></div>`;
      }).join('')
    : '<div class="sub">Keine Geburtstage in diesem Monat.</div>';
}
