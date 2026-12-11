/* Bekleidungstipps pro Person (Kinder zuerst), mit Empfindlichkeit Frostbeule / Normal / Hitzkopf. */

const EMPFINDLICHKEIT = [['🥶', -3, 'Frostbeule'], ['🙂', 0, 'Normal'], ['🥵', 3, 'Hitzkopf']];   // Korrektur der gefühlten Temperatur
let gewaehltePerson = PERSONEN[0].name;
const empfindlichkeitProPerson = ladeWert('fp-empfind', {});                          // Name -> Index in EMPFINDLICHKEIT

function gefuehl(te) {
  return te <= 0 ? ['Eiskalt.', 'Richtig einpacken.']
    : te < 8  ? ['Kalt.', 'Warm einpacken.']
    : te < 15 ? ['Frisch.', 'Jacke nicht vergessen.']
    : te < 22 ? ['Mild.', 'Leicht anziehen.']
    : te < 28 ? ['Warm.', 'Luftig anziehen.']
    : ['Heiß.', 'Sonne und Wasser nicht vergessen.'];
}

/* Liste aus [Symbol, Name, Hinweis, muss?] */
function outfit(temp, regen, person) {
  const te = temp + EMPFINDLICHKEIT[empfindlichkeitProPerson[person.name] ?? 1][1];
  const kind = person.kind, klein = kind && person.alter <= 6, L = [];
  const add = (symbol, name, hinweis, muss) => L.push([symbol, name, hinweis, muss]);

  if (te <= 0) {
    add('🧢', 'Mütze', 'Ohren warm halten', 1);
    add('🧣', 'Schal', kind ? 'Schlauchschal statt langem Schal' : 'Hals einpacken', 1);
    add('🧤', 'Handschuhe', klein ? 'Fäustlinge, gern mit Band' : 'Finger bleiben warm', 1);
    add('🧥', 'Dicke Winterjacke', 'Gefüttert, Reißverschluss zu', 1);
    add('🧶', 'Dicker Pullover', 'Gern aus Wolle');
    add('👖', kind ? 'Warme Hose' : 'Lange Hose', kind ? 'Gefüttert oder Skihose' : 'Jeans passt');
    add('🥾', 'Winterstiefel', 'Warm gefüttert', 1);
  } else if (te < 8) {
    add('🧢', 'Mütze', 'Ohren warm halten', 1);
    add('🧣', 'Schal', kind ? 'Schlauchschal' : 'Hals einpacken');
    if (te < 4) add('🧤', 'Handschuhe', klein ? 'Fäustlinge' : 'Finger warm halten', 1);
    add('🧥', 'Warme Jacke', 'Gefüttert', 1);
    add('🧶', 'Pullover', 'Warm, aber nicht zu dick');
    add('👖', 'Lange Hose', 'Warm halten');
    add('👟', 'Feste Schuhe', 'Dicke Socken dazu');
  } else if (te < 15) {
    add('🧥', 'Übergangsjacke', 'Für draußen', 1);
    add('🧶', 'Pullover', 'Zum Drüberziehen');
    add('👖', 'Lange Hose', '');
    add('👟', 'Feste Schuhe', '');
  } else if (te < 22) {
    add('👕', 'Langarmshirt', '');
    add('🧥', 'Leichte Jacke', 'Für den Abend dabei');
    add('👖', 'Lange Hose', 'Leggings oder Jeans');
    add('👟', 'Sneaker', '');
  } else if (te < 28) {
    add('👕', 'T-Shirt', 'Luftig');
    add('🩳', 'Kurze Hose', '');
    add('👟', 'Luftige Schuhe', 'Sandalen oder Sneaker');
  } else {
    add('👕', 'Luftiges T-Shirt', '');
    add('🩳', 'Kurze Hose', '');
    add('👒', 'Sonnenhut', 'Schützt Kopf und Nacken', 1);
    add('🧴', 'Sonnencreme', 'Vorher eincremen', 1);
    add('💧', 'Trinkflasche', 'Genug trinken');
  }

  if (regen >= 60) {
    add('🌧️', 'Regenjacke', 'Mit Kapuze', 1);
    add('🥾', 'Gummistiefel', 'Für Pfützen', 1);
    if (kind && person.alter <= 8) add('👖', 'Matschhose', 'Für Spielplatz und Pfützen');
    if (klein) add('🎒', 'Wechselkleidung', 'Ersatzhose und Socken');
  } else if (regen >= 30) {
    add('🌂', kind ? 'Regenjacke' : 'Schirm', kind ? 'In den Ranzen oder die Kita-Tasche' : 'Falls es regnet');
  }
  return L;
}

function renderKleidung() {
  const person = PERSONEN.find(p => p.name === gewaehltePerson);
  const index = empfindlichkeitProPerson[person.name] ?? 1;
  const [titel, untertitel] = gefuehl(wetter.temp + EMPFINDLICHKEIT[index][1]);
  const L = outfit(wetter.temp, wetter.regen, person);

  $('kleidung').innerHTML = `
    <div class="seg" style="flex-wrap:wrap;align-self:flex-start">
      ${PERSONEN.map(p => `<button data-person="${p.name}" aria-pressed="${p.name === gewaehltePerson}">${p.name}</button>`).join('')}
    </div>
    <div class="who" style="margin:0">${person.name} ist eher … <b>${EMPFINDLICHKEIT[index][2]}</b></div>
    <div class="seg sens" style="flex-wrap:wrap;align-self:flex-start">
      ${EMPFINDLICHKEIT.map((e, j) => `<button data-empfind="${j}" aria-pressed="${j === index}" title="${e[2]}" aria-label="${e[2]}">${e[0]}</button>`).join('')}
    </div>
    <div class="feel"><b>${titel}</b><span>${untertitel}</span></div>
    <div class="flat">${L.map(x => x[0]).join('')}</div>
    ${L.map(x => `<div class="tip"><span>${x[0]}</span><div><b>${x[1]}</b><small>${x[2]}</small></div>${x[3] ? '<em class="must">MUSS</em>' : ''}</div>`).join('')}`;
}

function initKleidung() {
  $('kleidung').addEventListener('click', e => {
    const p = e.target.closest('[data-person]'), s = e.target.closest('[data-empfind]');
    if (p) gewaehltePerson = p.dataset.person;
    if (s) { empfindlichkeitProPerson[gewaehltePerson] = +s.dataset.empfind; speichereWert('fp-empfind', empfindlichkeitProPerson); }
    if (p || s) renderKleidung();
  });
}
