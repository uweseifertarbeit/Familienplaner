/* Startpunkt: initialisiert alle Kacheln. Reihenfolge: Grundlagen, Kacheln, Tagesplan. */

initThema();
initAnzeige();
initUhr();
initKalender();     // zeichnet auch die Geburtstage-Kachel
initMuell();        // Müllabfuhr (lädt data/leerung.ics, zeichnet danach auch den Kalender neu)
initTermine();
initFotos();
initKleidung();
initWetter();       // zeichnet auch die Bekleidungstipps
initTagesplan();
initQuelle();       // Google Kalender verbinden (falls eingerichtet)

// Tageswechsel prüfen (z. B. um 20 Uhr) und Kacheln neu zeichnen
setInterval(() => { if (pruefeTageswechsel()) renderTagesplan(); }, 30000);
