// =====================================================================
//  HIER SCHREIBST DU DEINE GESCHICHTE
//  Alles in Sekunden. Bilder liegen in public/herbert/bilder/, Sounds in public/herbert/sounds/.
//  Nach dem Speichern zeigt die Vorschau (npm start, dann links "HerbertVideo" anklicken) sofort das Ergebnis.
// =====================================================================
import type {Geschichte} from './typen';

export const GESCHICHTE: Geschichte = {
  kanal: '@DEINKANAL',

  titel: {
    klein: 'DIE',
    gross: 'BREMSEN',
    teil: 'TEIL 1',
    hook: ['30 Kinder an Bord...', '...und die Bremsen sind weg.'],
    dauer: 2.5,
  },

  // Jede Person bekommt eine feste Farbe fuer ihre Untertitel.
  sprecher: {
    ich: {name: 'Ich', farbe: '#FFFFFF'},
    kind: {name: 'Kind', farbe: '#FFD23F'},
    lehrerin: {name: 'Frau Ray', farbe: '#7FE3FF'},
    funk: {name: 'Funk', farbe: '#FF8FA3'},
  },

  szenen: [
    {bild: 'szene-fahrer.png', dauer: 4, kamera: 'zoom', staerke: 1},
    {bild: 'szene-bus-hinten.png', dauer: 3.5, kamera: 'wackeln', uebergang: 'kopfdreh-rechts',
      herbert: {x: 540, y: 270}},
    {bild: 'szene-lkw.png', dauer: 3.5, kamera: 'schwenk-rechts', uebergang: 'kopfdreh-links', staerke: 1.2},
    {bild: 'szene-bus-hinten.png', dauer: 3, kamera: 'wackeln', staerke: 2, uebergang: 'kopfdreh-rechts',
      herbert: {x: 540, y: 270}},
    {bild: 'szene-lkw.png', dauer: 2.5, kamera: 'zoom', staerke: 2.5, uebergang: 'kopfdreh-links'},
  ],

  puls: [
    [0, 84],
    [4, 96],
    [7.5, 112],
    [10, 138],
    [13.5, 158],
    [16.5, 172],
  ],

  untertitel: [
    {von: 2.6, bis: 4.0, sprecher: 'ich', text: 'Nur noch der Pass, dann sind wir da.'},
    {von: 4.3, bis: 7.3, sprecher: 'kind', text: 'Warum werden wir immer schneller?!'},
    {von: 8.0, bis: 10.5, sprecher: 'ich', text: 'Da vorne... ein LKW!'},
    {von: 11.2, bis: 13.8, sprecher: 'lehrerin', text: 'Alle festhalten! FESTHALTEN!'},
    {von: 14.2, bis: 16.5, sprecher: 'funk', text: 'Bus 12, bitte melden!'},
  ],

  schluss: {
    frage: 'WAS WÜRDEST DU TUN?',
    optionA: 'NOTSPUR NEHMEN',
    optionB: 'DEM LKW AUSWEICHEN',
    hinweis: 'Schreib es in die Kommentare!',
    herbertSpruch: 'Herbert glaubt an dich.',
    dauer: 4,
  },

  motorGeraeusch: true,
};
