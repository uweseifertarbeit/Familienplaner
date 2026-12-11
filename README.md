# Familienplaner (Web)

Reine HTML/CSS/JavaScript-Seite, kein Build-Schritt. `index.html` im Browser öffnen
(am besten Chrome auf dem Tablet) oder auf einen Webserver legen, z. B. GitHub Pages.

## Aufbau
index.html          Seitenstruktur, Kacheln, Reihenfolge der Skripte
css/style.css       Farben/Themen, Raster (Kachelpositionen), Bausteine, Kacheln, kleine Bildschirme
js/util.js          Hilfsfunktionen (Speicher, Zufall, Monatsnamen)
js/data.js          Einstellungen und alle Beispieldaten (Ort, Termine, Geburtstage, Mottos, Rezepte)
js/theme.js         Hell/Dunkel/nach Sonnenstand
js/display.js       Vollbild und „Display an“
js/clock.js         Uhr-Kachel und Begrüßung
js/birthdays.js     Geburtstage-Kachel
js/calendar.js      Monatskalender
js/google.js        Google-Anmeldung und Calendar-API (nur Lesen)
js/quelle.js        Datenquelle für Termine/Geburtstage: Beispieldaten oder Google
js/waste.js         Müllabfuhr-Kachel (liest data/leerung.ics)
js/events.js        Termine mit Kalenderauswahl und Google-Status
js/photos.js        Fotodurchlauf (Google Fotos Picker, Fotos vom Gerät, lokaler Speicher)
js/weather.js       Wetter live von Open-Meteo (mit Zwischenspeicher und Demo-Regler)
js/clothing.js      Bekleidungstipps pro Person
js/aktionstage.js    Zusatzkalender: Aktionstage zum Motto (Tag des Kaffees …)
js/dayplan.js       Tagesplan, anonyme Stimmen, Auswertung, Wechsel um 20 Uhr
js/daily.js         Darstellung von Motto und Rezepten
js/app.js           Startpunkt

## Häufige Änderungen
- Kachel verschieben: `grid-template-areas` in css/style.css
- Ort, Wechselzeit: `CONFIG` in js/data.js
- Sprüche, Rezepte, Termine, Geburtstage: js/data.js
- Wechselzeit der Vorschläge: `CONFIG.wechselStunde`

## Wetter
Live-Daten von open-meteo.com (kostenlos für private Nutzung, Quellenangabe in der Kachel). Ort in `CONFIG` (js/data.js).
Ohne Internet zeigt die Kachel die letzten gespeicherten Daten. Die „Demo-Regler“ testen die Kleidungstipps.

## Google Kalender einrichten (einmalig, ca. 15 Minuten)
1. https://console.cloud.google.com öffnen, neues Projekt anlegen (z. B. „Familienplaner“).
2. **APIs & Dienste → Bibliothek → Google Calendar API → Aktivieren.**
3. **OAuth-Zustimmungsbildschirm:** Typ „Extern“, App-Name eintragen, Status „Testing“.
   Unter **Testnutzer** alle Google-Konten eintragen, deren Kalender angezeigt werden sollen (Familie).
   Bereich (Scope) hinzufügen: `.../auth/calendar.readonly`.
4. **Anmeldedaten → Anmeldedaten erstellen → OAuth-Client-ID → Webanwendung.**
   Unter „Autorisierte JavaScript-Quellen“ die Adresse eintragen, unter der die Seite läuft,
   z. B. `https://deinname.github.io` oder `http://localhost:8000` (ohne Pfad, ohne Schrägstrich am Ende).
5. Die Client-ID in `js/data.js` bei `CONFIG.googleClientId` eintragen. Ein Client-Secret ist nicht nötig.
6. Seite öffnen, in der Termine-Kachel auf **Mit Google verbinden** tippen und zustimmen.
   Google zeigt im Testmodus den Hinweis „App nicht bestätigt“ an. Das ist bei eigenen Testnutzern normal.

Geburtstage kommen aus dem Google-Kalender „Geburtstage“ (aus den Kontakten). Er muss in Google Kalender
unter „Weitere Kalender“ eingeblendet sein. Das Alter wird nur angezeigt, wenn das Geburtsjahr bekannt ist (nicht bei Google).
Der Zugriff ist nur lesend. Die Auswahl der Kalender wird im Browser gespeichert.

Grenzen: Das Zugriffstoken gilt etwa 1 Stunde und wird still erneuert. Wenn der Browser das blockiert, erscheint
„Bitte erneut verbinden“. Für einen Dauerbetrieb an der Wand braucht es später einen kleinen Server.

## Müllabfuhr
Die Kachel liest `data/leerung.ics` (Abfuhrkalender vom Abfallzweckverband). Sie zeigt die nächsten Termine, erinnert
am Vortag („Heute Abend rausstellen!“) und markiert die Tage im Monatskalender. Die Datei enthält nur Datum und Tonne,
bewusst keine Adresse, weil die Seite öffentlich erreichbar sein kann. Die aktuelle Datei reicht bis Ende Dezember 2026:
im Januar die neue ICS-Datei aus dem Portal herunterladen, die Zeile `LOCATION…` (Adresse) entfernen und die Datei ersetzen.

## Fotos aus Google Fotos
Zusätzlich zur Calendar API in der Google Cloud die **Google Photos Picker API** aktivieren und im
OAuth-Zustimmungsbildschirm den Bereich `.../auth/photospicker.mediaitems.readonly` ergänzen.
Danach auf dem Tablet in der Foto-Kachel auf 📷 tippen → **Aus Google Fotos wählen** → Link öffnen →
in Google Fotos das Album öffnen und die Fotos auswählen (bis 100).

Wichtig: Seit 2025 erlaubt Google nur noch diese Auswahl per Picker. Ein ganzes Album lässt sich nicht
verknüpfen oder automatisch synchronisieren. Die gewählten Fotos werden verkleinert im Browser gespeichert
und laufen danach ohne Internet. Zum Aktualisieren erneut wählen. Als Ersatz gibt es **Vom Gerät hinzufügen**.

## Nächste Schritte (echte Daten)
1. Google Kalender dauerhaft ohne erneutes Verbinden: kleiner Server mit Refresh-Token
3. Claude API für Motto und Rezepte über einen kleinen eigenen Server (js/dayplan.js).
   Als Eingabe mitgeben: Auswertung (VERLAUF), Wetter, Termine des Tages, Allergien und den **Aktionstag**
   (AKTIONSTAGE), damit das Motto dazu passt (z. B. ein Spruch zur Freundlichkeit am Welttag der Freundlichkeit).
