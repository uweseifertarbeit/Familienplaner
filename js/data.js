/* Alle Beispieldaten und Einstellungen an einer Stelle.
   Später ersetzt durch: Google Kalender/Fotos, Wetter-API, Claude API. */

const CONFIG = {
  stadt: 'Annaberg-Buchholz', breite: 50.58, laenge: 13.00,
  googleClientId: '717039711885-i38hfd9asbtq5bgmavohjfrieqe7fomj.apps.googleusercontent.com',                // OAuth-Client-ID für Google Kalender (siehe README). Leer = Beispieldaten
  wechselStunde: 20,                 // ab dieser Uhrzeit gilt Motto und Essen für den nächsten Tag
};

/*const PERSONEN = [
  { name: 'Lena',  alter: 8, kind: true },
  { name: 'Jonas', alter: 5, kind: true },
  { name: 'Mama',  kind: false },
  { name: 'Papa',  kind: false },
];*/

const KALENDER = [
  { id: 'fam',  name: 'Familie',       farbe: 'var(--c1)', an: true },
  { id: 'mama', name: 'Mama',          farbe: 'var(--c2)', an: true },
  { id: 'papa', name: 'Papa',          farbe: 'var(--c3)', an: true },
  { id: 'kids', name: 'Schule & Kita', farbe: 'var(--c4)', an: false },
];

const TERMINE = [
  { zeit: '07:45', titel: 'Schulbus',        kalender: 'kids', wer: 'Lena & Jonas' },
  { zeit: '09:30', titel: 'Teammeeting',     kalender: 'papa', wer: 'Papa' },
  { zeit: '14:00', titel: 'Zahnarzt',        kalender: 'mama', wer: 'Mama · Dr. Weber' },
  { zeit: '16:30', titel: 'Fußballtraining', kalender: 'kids', wer: 'Jonas' },
  { zeit: '18:30', titel: 'Elternabend',     kalender: 'fam',  wer: 'Grundschule' },
];
const TERMIN_TAGE = [3, 7, 12, 19, 24, 27];   // Punkte im Monatskalender

const GEBURTSTAGE = [   // jahr = Geburtsjahr (für „wird X“)
  { monat: 11, tag: 3,  name: 'Opa Karl',     jahr: 1950 },
  { monat: 11, tag: 12, name: 'Oma Helga',    jahr: 1952 },
  { monat: 11, tag: 19, name: 'Lena',         jahr: 2017 },
  { monat: 11, tag: 27, name: 'Tante Sabine', jahr: 1985 },
  { monat: 12, tag: 5,  name: 'Jonas',        jahr: 2019 },
  { monat: 12, tag: 24, name: 'Onkel Peter',  jahr: 1978 },
  { monat: 1,  tag: 15, name: 'Papa',         jahr: 1982 },
  { monat: 1,  tag: 30, name: 'Mama',         jahr: 1984 },
  { monat: 3,  tag: 8,  name: 'Cousin Ben',   jahr: 2014 },
  { monat: 6,  tag: 21, name: 'Oma Ursula',   jahr: 1955 },
];

/* Nur genutzt, wenn data/leerung.ics nicht geladen werden kann (z. B. Doppelklick auf index.html) */
const MUELL_FALLBACK = [
  { datum: '2026-11-27', text: 'Gelber Sack, Gelbe Tonne' },
  { datum: '2026-12-01', text: 'Restmuelltonne' },
  { datum: '2026-12-10', text: 'Papiertonne' },
  { datum: '2026-12-11', text: 'Gelber Sack, Gelbe Tonne' },
  { datum: '2026-12-15', text: 'Restmuelltonne' },
  { datum: '2026-12-19', text: 'Gelber Sack, Gelbe Tonne' },
  { datum: '2026-12-29', text: 'Restmuelltonne' },
];

const FOTOS = [   // Platzhalter: später Google Photos Picker oder lokaler Ordner
  { farbe: 'linear-gradient(135deg,#f6b26b,#d4586b)', titel: 'Sommerurlaub am Meer' },
  { farbe: 'linear-gradient(135deg,#6aa84f,#1d6f78)', titel: 'Wanderung im Harz' },
  { farbe: 'linear-gradient(135deg,#6fa8dc,#3d4f9f)', titel: 'Geburtstag von Lena' },
  { farbe: 'linear-gradient(135deg,#e2a14b,#7a5ac8)', titel: 'Weihnachten 2025' },
];

/* „tag“ ist das Thema. Daraus lernt die Auswertung (mehr Humor, weniger Suppe …). */
const MOTTOS = [
  { text: 'Heute ist ein guter Tag, um jemandem eine Freude zu machen.', tag: 'Freundlichkeit' },
  { text: 'Kleine Schritte zählen auch.',                                tag: 'Mut' },
  { text: 'Gemeinsam schmeckt alles besser.',                            tag: 'Familie' },
  { text: 'Fehler sind erlaubt, Aufgeben nicht.',                        tag: 'Mut' },
  { text: 'Erst tief durchatmen, dann loslegen.',                        tag: 'Ruhe' },
  { text: 'Neugier ist die beste Hausaufgabe.',                          tag: 'Neugier' },
  { text: 'Wer lacht, hat den Tag schon halb gewonnen.',                 tag: 'Humor' },
  { text: 'Regen? Perfekt für einen Spieleabend.',                       tag: 'Humor' },
  { text: 'Wer zuerst Danke sagt, gewinnt den Tag.',                     tag: 'Freundlichkeit' },
  { text: 'Heute darf es auch mal langsam gehen.',                       tag: 'Ruhe' },
];

const REZEPTE = {
  mittag: [
    { emoji: '🍝', name: 'Spaghetti mit Gemüsesauce',  zeit: '25 Min.', tag: 'Pasta' },
    { emoji: '🥣', name: 'Kürbissuppe mit Brot',       zeit: '35 Min.', tag: 'Suppe' },
    { emoji: '🌯', name: 'Wraps mit Hähnchen',         zeit: '20 Min.', tag: 'Schnell' },
    { emoji: '🥗', name: 'Nudelsalat',                 zeit: '20 Min.', tag: 'Pasta' },
    { emoji: '🍲', name: 'Kartoffelsuppe',             zeit: '40 Min.', tag: 'Suppe' },
    { emoji: '🥪', name: 'Gemüse-Quesadilla',          zeit: '15 Min.', tag: 'Schnell' },
    { emoji: '🍛', name: 'Reis mit Gemüsecurry',       zeit: '30 Min.', tag: 'Vegetarisch' },
  ],
  abend: [
    { emoji: '🥘', name: 'Linseneintopf',              zeit: '40 Min.', tag: 'Suppe' },
    { emoji: '🥞', name: 'Kartoffelpuffer mit Apfelmus', zeit: '30 Min.', tag: 'Vegetarisch' },
    { emoji: '🍕', name: 'Selbstgemachte Pizza',       zeit: '45 Min.', tag: 'Ofen' },
    { emoji: '🥔', name: 'Ofenkartoffeln mit Quark',   zeit: '50 Min.', tag: 'Ofen' },
    { emoji: '🍳', name: 'Rührei mit Brot',            zeit: '10 Min.', tag: 'Schnell' },
    { emoji: '🍝', name: 'Nudeln mit Tomatensauce',    zeit: '20 Min.', tag: 'Pasta' },
    { emoji: '🥙', name: 'Gemüse-Gratin',              zeit: '45 Min.', tag: 'Ofen' },
  ],
};
