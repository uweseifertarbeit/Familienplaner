/* Darstellung von Motto und Rezepten (Mittag, Abend) inklusive 👍/👎-Knöpfen. */

const nachWechsel = () => new Date().getHours() >= CONFIG.wechselStunde;   // dann zeigen wir „morgen“

function stimmenZeile(key) {
  const v = plan.stimmen[key] || { hoch: 0, runter: 0, verlauf: '' };
  return `<div class="nav" style="margin-top:10px">
    <button data-stimme="${key}" data-richtung="1" aria-label="Daumen hoch">👍 ${v.hoch}</button>
    <button data-stimme="${key}" data-richtung="-1" aria-label="Daumen runter">👎 ${v.runter}</button>
    <button data-zurueck="${key}" aria-label="Letzte Stimme zurücknehmen" ${v.verlauf ? '' : 'disabled'}>↶</button>
  </div>`;
}

/* Aktionstag für ein Datum, oder null */
function aktionstagAm(d) { return AKTIONSTAGE[`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`] || null; }

/* Die nächsten n Aktionstage nach dem Datum d (höchstens 14 Tage vorausgeschaut) */
function naechsteAktionstage(d, n) {
  const liste = [];
  for (let i = 1; i <= 14 && liste.length < n; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), a = aktionstagAm(x);
    if (a) liste.push(`${pad(x.getDate())}.${pad(x.getMonth() + 1)}. ${a.emoji} ${a.name}`);
  }
  return liste;
}

function aktionstagHtml() {
  const [j, m, t] = plan.tag.split('-').map(Number), tag = new Date(j, m - 1, t);   // der Tag, für den das Motto gilt
  const heute = aktionstagAm(tag), danach = naechsteAktionstage(tag, 2);
  return `<div class="aktion"><span class="am">${heute ? heute.emoji : '📅'}</span>
      <div><small>${nachWechsel() ? 'Morgen ist' : 'Heute ist'}</small><b>${heute ? heute.name : 'kein besonderer Aktionstag'}</b></div></div>
    ${danach.length ? `<div class="sub" style="font-size:12px;margin-top:6px">Danach: ${danach.join(' · ')}</div>` : ''}`;
}

function renderMotto() {
  $('mottoTitel').textContent = nachWechsel() ? 'Motto für morgen' : 'Motto des Tages';
  $('mottoInhalt').innerHTML = `
    <div class="who">Abstimmung ist anonym. Ehrlich sein erlaubt 😉</div>
    <div class="quote">„${MOTTOS[plan.motto].text}“</div>
    ${aktionstagHtml()}
    ${stimmenZeile('m:' + plan.motto)}
    <div class="sub" style="margin-top:8px">${auswertungText()}</div>
    <div class="sub" style="font-size:12px">Neues Motto um ${CONFIG.wechselStunde} Uhr.</div>
    <div class="sub" style="margin-top:6px">
      <button class="chip" data-demo>Demo: ${CONFIG.wechselStunde} Uhr</button>
      <button class="chip" data-reset>Zurücksetzen</button>
    </div>`;
}

function rezepteHtml(art) {
  return plan.mahlzeiten[art].map(i => {
    const r = REZEPTE[art][i];
    return `<div class="r"><span class="em">${r.emoji}</span><div><b>${r.name}</b><p>${r.zeit} · ${r.tag}</p>${stimmenZeile(art + ':' + i)}</div></div>`;
  }).join('');
}

function renderRezepte() {
  const morgen = nachWechsel() ? ' morgen' : '';
  $('mittagTitel').textContent = 'Mittagessen' + morgen;
  $('abendTitel').textContent = 'Abendessen' + morgen;
  $('rezepteMittag').innerHTML = rezepteHtml('mittag') + `<div class="sub">${auswertungText()}</div>`;
  $('rezepteAbend').innerHTML = rezepteHtml('abend') + `<div class="sub">${auswertungText()}</div>`;
}

function renderTagesplan() { renderMotto(); renderRezepte(); }

function initTagesplan() {
  pruefeTageswechsel();
  // Ein Klick-Handler für alle Knöpfe (Stimmen, Zurücknehmen, Demo, Zurücksetzen)
  document.addEventListener('click', e => {
    const stimme = e.target.closest('[data-stimme]'), zurueck = e.target.closest('[data-zurueck]');
    if (stimme) stimmeAb(stimme.dataset.stimme, +stimme.dataset.richtung);
    else if (zurueck) zuruecknehmen(zurueck.dataset.zurueck);
    else if (e.target.closest('[data-demo]')) demoWechsel();
    else if (e.target.closest('[data-reset]')) auswertungZuruecksetzen();
    else return;
    renderTagesplan();
  });
  renderTagesplan();
}
