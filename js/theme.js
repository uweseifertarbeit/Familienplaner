/* Farbschema: hell, dunkel oder automatisch nach Sonnenauf- und -untergang */

let themaModus = ladeWert('fp-thema', 'sun');   // 'light' | 'dark' | 'sun'

/* Näherung für Sonnenauf-/-untergang. Gibt [Aufgang, Untergang] als Dezimalstunden (Ortszeit) zurück. */
function sonnenzeiten(datum, breite, laenge) {
  const R = Math.PI / 180;
  const n = Math.floor((datum - new Date(datum.getFullYear(), 0, 0)) / 864e5);   // Tag im Jahr
  const b = R * 360 / 364 * (n - 81);
  const deklination = 23.44 * Math.sin(R * 360 / 365 * (n - 81)) * R;
  const zeitgleichung = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);   // Minuten
  const c = (Math.sin(-0.833 * R) - Math.sin(breite * R) * Math.sin(deklination)) / (Math.cos(breite * R) * Math.cos(deklination));
  const halbtag = Math.acos(Math.max(-1, Math.min(1, c))) / R / 15;
  const mittag = 12 - laenge / 15 - zeitgleichung / 60 - datum.getTimezoneOffset() / 60;
  return [mittag - halbtag, mittag + halbtag];
}

const alsUhrzeit = x => pad(Math.floor(x)) + ':' + pad(Math.floor((x % 1) * 60));

function wendeThemaAn() {
  document.querySelectorAll('[data-thema]').forEach(b => b.setAttribute('aria-pressed', b.dataset.thema === themaModus));
  const jetzt = new Date();
  const [auf, unter] = sonnenzeiten(jetzt, CONFIG.breite, CONFIG.laenge);
  const stunde = jetzt.getHours() + jetzt.getMinutes() / 60;
  const nacht = stunde < auf || stunde > unter;
  document.documentElement.dataset.theme = themaModus === 'sun' ? (nacht ? 'dark' : 'light') : themaModus;
  $('sunInfo').textContent = themaModus === 'sun'
    ? `Aufgang ${alsUhrzeit(auf)} · Untergang ${alsUhrzeit(unter)} · gerade ${nacht ? 'Nacht' : 'Tag'}`
    : 'Prototyp mit Beispieldaten';
}

function initThema() {
  document.querySelectorAll('[data-thema]').forEach(b => b.onclick = () => {
    themaModus = b.dataset.thema;
    speichereWert('fp-thema', themaModus);
    wendeThemaAn();
  });
  wendeThemaAn();
  setInterval(wendeThemaAn, 60000);
}
