/* Foto-Kachel: Überblendung mit Bildern aus Google Fotos (Picker API) oder vom Gerät.
   Die gewählten Fotos werden verkleinert im Browser des Tablets gespeichert (IndexedDB).
   Dadurch läuft der Durchlauf auch offline und unabhängig von der Anmeldung.
   Ohne Fotos zeigt die Kachel Farbflächen als Platzhalter.

   Wichtig zur Google-Fotos-Schnittstelle: Der Picker liefert die vom Nutzer gewählten Fotos,
   nicht ein ganzes Album. Im Picker das Album öffnen und alle Fotos auswählen. */

const FOTO_MAX = 100;                       // so viele Fotos holen wir höchstens
const PICKER = 'https://photospicker.googleapis.com/v1';
let fotoUrls = [], fotoTimer = null;

/* ---------- Speicher (IndexedDB) ---------- */
function dbOeffnen() {
  return new Promise((ok, fehler) => {
    const r = indexedDB.open('familienplaner', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fehler(r.error);
  });
}
async function fotosSpeichern(liste, alleErsetzen) {
  const db = await dbOeffnen();
  return new Promise((ok, fehler) => {
    const t = db.transaction('fotos', 'readwrite'), s = t.objectStore('fotos');
    if (alleErsetzen) s.clear();
    liste.forEach(f => s.put(f));
    t.oncomplete = ok; t.onerror = () => fehler(t.error);
  });
}
async function fotosLaden() {
  const db = await dbOeffnen();
  return new Promise((ok, fehler) => {
    const r = db.transaction('fotos').objectStore('fotos').getAll();
    r.onsuccess = () => ok(r.result); r.onerror = () => fehler(r.error);
  });
}

/* ---------- Hilfen ---------- */
const warte = ms => new Promise(ok => setTimeout(ok, ms));
const dauer = s => parseFloat(s || '5') * 1000;                       // "5s" -> 5000
const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fotoTitel = d => { const x = new Date(d); return isNaN(x) ? '' : `${MONATE[x.getMonth()]} ${x.getFullYear()}`; };

async function verkleinern(blob, max = 1600) {
  const bmp = await createImageBitmap(blob);
  const f = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
}

/* ---------- Google Fotos Picker ---------- */
async function pickerApi(methode, pfad, body) {
  const r = await fetch(PICKER + pfad, {
    method: methode,
    headers: { Authorization: 'Bearer ' + googleToken, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error('Picker HTTP ' + r.status);
  const text = await r.text();
  return text ? JSON.parse(text) : {};
}

/* 1. Sitzung anlegen, 2. Nutzer wählt in Google Fotos, 3. Auswahl abholen, 4. Bilder laden, 5. Sitzung löschen */
async function googleFotosWaehlen() {
  if (!googleVerbunden() && !(await googleAnmelden())) throw new Error('Bitte zuerst mit Google verbinden');
  fotoStatus('Sitzung wird erstellt …');
  const sitzung = await pickerApi('POST', '/sessions', { pickingConfig: { maxItemCount: String(FOTO_MAX) } });
  zeigeFotoLink(sitzung.pickerUri + '/autoclose');   // „autoclose“ schließt den Tab nach der Auswahl

  // Warten, bis die Auswahl fertig ist
  const ende = Date.now() + dauer((sitzung.pollingConfig || {}).timeoutIn || '300s');
  let stand = sitzung;
  while (!stand.mediaItemsSet) {
    if (Date.now() > ende) throw new Error('Zeit abgelaufen, bitte erneut versuchen');
    await warte(dauer((stand.pollingConfig || {}).pollInterval));
    stand = await pickerApi('GET', '/sessions/' + sitzung.id);
  }
  zeigeFotoLink('');

  // Gewählte Fotos auflisten (ggf. mehrere Seiten)
  let items = [], seite = '';
  do {
    const j = await pickerApi('GET', `/mediaItems?sessionId=${sitzung.id}&pageSize=100${seite ? '&pageToken=' + seite : ''}`);
    items = items.concat(j.mediaItems || []);
    seite = j.nextPageToken || '';
  } while (seite);
  items = items.filter(i => i.type === 'PHOTO' || (i.mediaFile && i.mediaFile.mimeType.startsWith('image/'))).slice(0, FOTO_MAX);
  if (!items.length) throw new Error('Keine Fotos gewählt');

  // Bilder herunterladen (die Adresse braucht den Anmelde-Header) und lokal speichern
  const fertig = [];
  for (let i = 0; i < items.length; i++) {
    fotoStatus(`Foto ${i + 1} von ${items.length} wird geladen …`);
    const r = await fetch(items[i].mediaFile.baseUrl + '=w1600-h1200', { headers: { Authorization: 'Bearer ' + googleToken } });
    if (!r.ok) throw new Error('Foto konnte nicht geladen werden (HTTP ' + r.status + ')');
    fertig.push({ id: 'g-' + items[i].id, blob: await r.blob(), titel: fotoTitel(items[i].createTime) });
  }
  await fotosSpeichern(fertig, true);
  try { await pickerApi('DELETE', '/sessions/' + sitzung.id); } catch (e) { /* Aufräumen ist optional */ }
  return fertig.length;
}

/* ---------- Fotos vom Gerät (Ersatz, falls Google Fotos nicht geht) ---------- */
async function geraeteFotosHinzufuegen(dateien) {
  const liste = [];
  for (const d of dateien) {
    if (!d.type.startsWith('image/')) continue;
    fotoStatus(`Foto ${liste.length + 1} wird verarbeitet …`);
    liste.push({ id: `d-${Date.now()}-${liste.length}`, blob: await verkleinern(d), titel: fotoTitel(d.lastModified) });
  }
  await fotosSpeichern(liste, false);
  return liste.length;
}

/* ---------- Anzeige ---------- */
function fotoStatus(text) { $('fotoStatus').textContent = text; }
function zeigeFotoLink(url) {
  $('fotoLink').innerHTML = url
    ? `<div class="sub">Google Fotos öffnen, Album wählen und die Fotos auswählen. Oder diesen Link auf dem Handy öffnen:</div>
       <a class="chip" href="${url}" target="_blank" rel="noopener">📷 Google Fotos öffnen</a>
       <button class="chip" data-foto="kopieren" data-url="${url}">Link kopieren</button>`
    : '';
}

async function renderFotos() {
  clearInterval(fotoTimer);
  fotoUrls.forEach(u => URL.revokeObjectURL(u)); fotoUrls = [];
  const liste = await fotosLaden().catch(() => []);
  const folien = liste.length
    ? mischen(liste).map(f => { const u = URL.createObjectURL(f.blob); fotoUrls.push(u); return { stil: `background:center/cover url('${u}')`, titel: f.titel }; })
    : FOTOS.map(f => ({ stil: 'background:' + f.farbe, titel: f.titel }));
  $('fotoBuehne').innerHTML = folien.map((f, i) =>
    `<div class="slide${i ? '' : ' on'}" style="${f.stil}">${f.titel ? `<span>${f.titel}</span>` : ''}</div>`).join('');
  $('fotoAnzahl').textContent = liste.length ? `${liste.length} Fotos gespeichert.` : 'Noch keine Fotos gewählt (Platzhalter).';

  let aktuell = 0;
  fotoTimer = setInterval(() => {
    const s = $('fotoBuehne').querySelectorAll('.slide');
    if (s.length < 2) return;
    s[aktuell].classList.remove('on');
    aktuell = (aktuell + 1) % s.length;
    s[aktuell].classList.add('on');
  }, 6000);
}

function initFotos() {
  const box = $('fotos');
  box.innerHTML = `
    <div id="fotoBuehne"></div>
    <button class="chip fotobtn" data-foto="panel" aria-label="Fotos verwalten">📷</button>
    <div class="fotopanel" id="fotoPanel" hidden>
      <h2>Fotos <button class="chip" data-foto="panel">Schließen</button></h2>
      <div class="sub" id="fotoAnzahl"></div>
      <div class="sub" id="fotoStatus"></div>
      <div id="fotoLink"></div>
      <div class="nav" style="flex-wrap:wrap">
        <button class="chip" data-foto="google"${googleAktiv() ? '' : ' disabled title="Client-ID fehlt (siehe README)"'}>Aus Google Fotos wählen</button>
        <label class="chip">Vom Gerät hinzufügen<input type="file" id="fotoDatei" accept="image/*" multiple hidden></label>
        <button class="chip" data-foto="leeren">Alle entfernen</button>
      </div>
      <div class="note">Google liefert die gewählten Fotos, kein ganzes Album: im Picker das Album öffnen und alle Fotos auswählen (bis ${FOTO_MAX}). Zum Aktualisieren erneut wählen.</div>
    </div>`;

  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-foto]');
    if (!b) return;
    const was = b.dataset.foto;
    if (was === 'panel') $('fotoPanel').hidden = !$('fotoPanel').hidden;
    else if (was === 'kopieren') { try { await navigator.clipboard.writeText(b.dataset.url); b.textContent = 'Kopiert ✓'; } catch (x) { b.textContent = 'Nicht möglich'; } }
    else if (was === 'leeren') { await fotosSpeichern([], true); fotoStatus('Alle Fotos entfernt.'); renderFotos(); }
    else if (was === 'google') {
      try { const n = await googleFotosWaehlen(); fotoStatus(`${n} Fotos gespeichert.`); }
      catch (err) { zeigeFotoLink(''); fotoStatus('Fehler: ' + err.message); }
      renderFotos();
    }
  });
  $('fotoDatei').addEventListener('change', async e => {
    try { const n = await geraeteFotosHinzufuegen([...e.target.files]); fotoStatus(`${n} Fotos hinzugefügt.`); }
    catch (err) { fotoStatus('Fehler: ' + err.message); }
    e.target.value = '';
    renderFotos();
  });
  renderFotos();
}
