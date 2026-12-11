/* Wetter-Kachel mit Live-Daten von Open-Meteo (kostenlos, ohne API-Key, Quelle: open-meteo.com).
   - Aktuelle Temperatur und die nächsten 3 Stunden, Aktualisierung alle 15 Minuten
   - Letzte Daten werden zwischengespeichert (Offline-Betrieb)
   - Demo-Regler zum Ausprobieren der Bekleidungstipps (schaltet Live-Daten vorübergehend aus) */

const WETTER_URL = 'https://api.open-meteo.com/v1/forecast'
  + `?latitude=${CONFIG.breite}&longitude=${CONFIG.laenge}`
  + '&current=temperature_2m,weather_code'
  + '&hourly=temperature_2m,precipitation_probability,weather_code'
  + '&forecast_hours=4&timezone=auto';

/* stunden: [{stunde, temp, regen, code}] für die nächsten 3 Stunden.
   regen = höchste Regenwahrscheinlichkeit der nächsten Stunden (Grundlage für die Kleidungstipps). */
const wetter = { temp: 8, regen: 20, code: null, stunden: null, stand: null, demo: false, quelle: 'start' };
const VORSCHAU = [{ dt: 0, dr: 0 }, { dt: 0, dr: 10 }, { dt: -2, dr: -10 }];   // nur für den Demo-Modus

/* WMO-Wettercode von Open-Meteo -> Symbol */
function wetterSymbol(code, temp, regen) {
  if (code == null) return regen > 60 ? '🌧️' : regen > 30 ? '⛅' : temp > 22 ? '☀️' : '🌤️';
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  if (code <= 86) return '🌨️';
  return '⛈️';
}

/* Antwort von Open-Meteo in unser Format umwandeln */
function wetterAusAntwort(j) {
  const h = j.hourly;
  const alle = h.time.map((t, i) => ({
    stunde: +t.slice(11, 13),
    temp: Math.round(h.temperature_2m[i]),
    regen: h.precipitation_probability[i] ?? 0,
    code: h.weather_code[i],
  }));
  return {
    temp: Math.round(j.current.temperature_2m),
    code: j.current.weather_code,
    regen: alle.length ? Math.max(...alle.map(s => s.regen)) : 0,
    stunden: alle.slice(1, 4),          // erster Eintrag ist die aktuelle Stunde
    stand: new Date().toISOString(),
  };
}

async function ladeWetter() {
  if (wetter.demo) return;
  try {
    const abbruch = new AbortController();
    const timer = setTimeout(() => abbruch.abort(), 10000);
    const antwort = await fetch(WETTER_URL, { signal: abbruch.signal });
    clearTimeout(timer);
    if (!antwort.ok) throw new Error('HTTP ' + antwort.status);
    const daten = wetterAusAntwort(await antwort.json());
    Object.assign(wetter, daten, { quelle: 'live' });
    speichereWert('fp-wetter', daten);
  } catch (e) {
    wetter.quelle = 'offline';
  }
  renderWetter();
}

const uhrzeitVon = iso => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

function statusText() {
  if (wetter.demo) return 'Demo-Werte';
  if (!wetter.stand) return wetter.quelle === 'offline' ? 'Keine Wetterdaten, Beispielwerte' : 'Wird geladen …';
  const stand = uhrzeitVon(wetter.stand);
  return wetter.quelle === 'live' ? `Live · Stand ${stand} · Open-Meteo.com` : `Offline · letzte Daten von ${stand}`;
}

function renderWetter() {
  const stundeJetzt = new Date().getHours();
  const live = !wetter.demo && wetter.stunden;
  const stunden = live ? wetter.stunden : VORSCHAU.map((v, i) => ({
    stunde: (stundeJetzt + i + 1) % 24,
    temp: wetter.temp + v.dt,
    regen: Math.min(100, Math.max(0, wetter.regen + v.dr)),
    code: null,
  }));

  $('wetterTemp').textContent = `${wetter.temp}°`;
  $('wetterIcon').textContent = wetterSymbol(live ? wetter.code : null, wetter.temp, wetter.regen);
  $('wetterStatus').textContent = statusText();
  $('wetterStunden').innerHTML = stunden.map(s =>
    `<div class="h3">${pad(s.stunde)} Uhr<span class="ic">${wetterSymbol(s.code, s.temp, s.regen)}</span><b>${s.temp}°</b><div>${s.regen} % Regen</div></div>`
  ).join('');

  // Demo-Regler mitführen
  $('reglerTemp').value = wetter.temp;
  $('reglerRegen').value = wetter.regen;
  $('werteTemp').textContent = `${wetter.temp} °C`;
  $('werteRegen').textContent = `${wetter.regen} %`;

  renderKleidung();   // Tipps hängen vom Wetter ab
}

function initWetter() {
  $('ortName').textContent = CONFIG.stadt;

  // Zwischengespeicherte Daten (max. 3 Stunden alt) sofort zeigen
  const cache = ladeWert('fp-wetter', null);
  if (cache && cache.stand && Date.now() - new Date(cache.stand) < 3 * 36e5) Object.assign(wetter, cache, { quelle: 'cache' });

  // Demo-Regler: ab dem ersten Verschieben gelten die Reglerwerte
  const demo = () => {
    wetter.demo = true;
    wetter.temp = +$('reglerTemp').value;
    wetter.regen = +$('reglerRegen').value;
    renderWetter();
  };
  $('reglerTemp').oninput = demo;
  $('reglerRegen').oninput = demo;
  $('wetterLive').onclick = () => { wetter.demo = false; ladeWetter(); };

  renderWetter();
  ladeWetter();
  setInterval(ladeWetter, 15 * 60000);
}
