// Beschreibt, wie eine Geschichte aufgebaut ist. Hier musst du normalerweise nichts aendern.

/** Wie sich die "Kamera" (dein Blick) in einer Szene bewegt. */
export type Kamera =
  | 'ruhig' // fast still, nur leichtes Atmen
  | 'wackeln' // Kamerawackeln, wird staerker je hoeher der Puls
  | 'zoom' // langsames Heranfahren
  | 'zoom-raus' // langsames Wegfahren
  | 'schwenk-links' // Blick wandert nach links
  | 'schwenk-rechts'; // Blick wandert nach rechts

/** Wie die Szene beginnt. */
export type Uebergang =
  | 'schnitt' // harter Schnitt
  | 'kopfdreh-links' // Kopf dreht sich nach links (Bild wischt mit Unschaerfe)
  | 'kopfdreh-rechts';

export type Szene = {
  /** Dateiname in public/herbert/bilder/ (Standbild; bei einem Clip als Ersatz/Schlusskarten-Hintergrund) */
  bild: string;
  /** Optional: bewegter Clip (z. B. von Kling), Dateiname in public/herbert/clips/. Ersetzt das Standbild. */
  video?: string;
  /** Ab welcher Sekunde im Clip die Szene beginnt (Standard 0) */
  videoStart?: number;
  /** false = Herbert nicht einblenden (wenn er schon im Bild/Clip ist). Standard: true */
  herbertEinblenden?: boolean;
  /** Laenge in Sekunden */
  dauer: number;
  kamera: Kamera;
  /** Wie stark die Bewegung ist. 1 = normal, 2 = doppelt so stark. */
  staerke?: number;
  uebergang?: Uebergang;
  /** Wo Herbert in diesem Bild haengt (Pixel im 1080x1920-Bild). Standard: am Rueckspiegel. */
  herbert?: {x: number; y: number; groesse?: number};
  /** Kamera faehrt auf diesen Bildpunkt zu (Pixel im 1080x1920-Bild), zoom z. B. 1.6 */
  fokus?: {x: number; y: number; zoom?: number};
  /** Heftiger Ruck mit Blitz am Anfang der Szene (Schreckmoment) */
  stoss?: boolean;
};

export type Sprecher = {name: string; farbe: string};

export type Untertitel = {
  /** Sekunde, ab der der Text erscheint */
  von: number;
  /** Sekunde, bis zu der er bleibt */
  bis: number;
  /** Schluessel aus "sprecher" (z. B. 'ich') */
  sprecher: string;
  text: string;
};

export type Geschichte = {
  kanal: string;
  titel: {
    klein: string;
    gross: string;
    teil: string;
    /** Der Hook: 1-2 kurze Zeilen, die in Sekunde 0-2 neugierig machen */
    hook: string[];
    /** Wie lange die Titelkarte stehen bleibt (Sekunden) */
    dauer: number;
  };
  sprecher: Record<string, Sprecher>;
  szenen: Szene[];
  /** Puls-Verlauf: [Sekunde, Schlaege pro Minute]. Dazwischen wird weich uebergeblendet. */
  puls: [number, number][];
  untertitel: Untertitel[];
  schluss: {
    frage: string;
    optionA: string;
    optionB: string;
    hinweis: string;
    herbertSpruch: string;
    dauer: number;
  };
  /** Leises Motorbrummen im Hintergrund an/aus */
  motorGeraeusch: boolean;
  /** Optional: fertige Sprachaufnahme (z. B. von ElevenLabs), Dateiname in public/herbert/sounds/ */
  sprachspur?: string;
};
