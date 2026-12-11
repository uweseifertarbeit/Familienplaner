/* Google-Anmeldung (Google Identity Services) und Calendar-API (nur Lesen).
   Ohne CONFIG.googleClientId bleibt die App im Demo-Modus mit Beispieldaten.
   Hinweis: Das Zugriffstoken gilt ca. 1 Stunde. Danach wird es still erneuert. Klappt das nicht
   (z. B. Popup blockiert), erscheint „Bitte erneut verbinden“. Dauerhaft löst das ein kleiner Server. */

const GOOGLE_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/photospicker.mediaitems.readonly';
let googleToken = null, googleTokenEnde = 0, tokenClient = null, wartend = null;

const googleAktiv = () => !!CONFIG.googleClientId;
const googleVerbunden = () => !!googleToken && Date.now() < googleTokenEnde;

function ladeSkript(src) {
  return new Promise((ok, fehler) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = fehler;
    document.head.appendChild(s);
  });
}

async function googleInit() {
  await ladeSkript('https://accounts.google.com/gsi/client');
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CONFIG.googleClientId,
    scope: GOOGLE_SCOPE,
    callback: r => {
      const ok = !!(r && r.access_token);
      if (ok) {
        googleToken = r.access_token;
        googleTokenEnde = Date.now() + (r.expires_in - 60) * 1000;
        speichereWert('fp-google-verbunden', true);
      }
      if (wartend) wartend(ok);
      wartend = null;
    },
    error_callback: () => { if (wartend) wartend(false); wartend = null; },
  });
}

/* Muss direkt aus einem Klick heraus gestartet werden, sonst blockiert der Browser das Fenster. */
function googleAnmelden() {
  return new Promise(ok => { wartend = ok; tokenClient.requestAccessToken({ prompt: '' }); });
}

function googleTrennen() {
  if (googleToken) google.accounts.oauth2.revoke(googleToken, () => {});
  googleToken = null; googleTokenEnde = 0;
  speichereWert('fp-google-verbunden', false);
}

async function googleApi(pfad, params) {
  if (!googleVerbunden() && !(await googleAnmelden())) throw new Error('nicht verbunden');
  const url = new URL('https://www.googleapis.com/calendar/v3' + pfad);
  Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, v));
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + googleToken } });
  if (r.status === 401) { googleToken = null; throw new Error('Anmeldung abgelaufen'); }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

/* Alle Kalender des Kontos. Der Geburtstagskalender (aus Google Kontakte) wird gesondert markiert. */
async function googleKalenderListe() {
  const j = await googleApi('/users/me/calendarList', { minAccessRole: 'reader' });
  return (j.items || []).map(k => ({
    id: k.id,
    name: k.summaryOverride || k.summary,
    farbe: k.backgroundColor || '#1d6f78',
    primaer: !!k.primary,
    geburtstage: k.id.includes('addressbook#contacts'),
  }));
}

async function googleEvents(kalenderId, von, bis) {
  const j = await googleApi('/calendars/' + encodeURIComponent(kalenderId) + '/events', {
    timeMin: von.toISOString(), timeMax: bis.toISOString(),
    singleEvents: true, orderBy: 'startTime', maxResults: 250,
  });
  return j.items || [];
}
