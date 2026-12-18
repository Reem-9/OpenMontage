import type {Geschichte} from './typen';

export const FPS = 30;
export const BREITE = 1080;
export const HOEHE = 1920;
/** Wie viele Bilder (Frames) ein Kopfdreh-Uebergang dauert */
export const KOPFDREH_FRAMES = 12;

export const f = (sek: number) => Math.round(sek * FPS);

export const szenenStarts = (g: Geschichte) => {
  const starts: number[] = [];
  let t = 0;
  for (const s of g.szenen) {
    starts.push(t);
    t += f(s.dauer);
  }
  return {starts, ende: t};
};

export const gesamtFrames = (g: Geschichte) => szenenStarts(g).ende + f(g.schluss.dauer);

const glatt = (k: number) => k * k * (3 - 2 * k);

/** Puls (BPM) zu einer bestimmten Sekunde */
export const pulsBei = (g: Geschichte, sek: number) => {
  const p = g.puls;
  if (sek <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (sek <= p[i][0]) {
      const [t0, b0] = p[i - 1];
      const [t1, b1] = p[i];
      return b0 + (b1 - b0) * glatt((sek - t0) / (t1 - t0));
    }
  }
  return p[p.length - 1][1];
};

/** Zeitpunkte (in Frames) aller Herzschlaege bis zum Ende der Szenen */
export const herzschlaege = (g: Geschichte) => {
  const {ende} = szenenStarts(g);
  const schlaege: number[] = [];
  let phase = 0.75;
  for (let fr = 0; fr < ende; fr++) {
    phase += pulsBei(g, fr / FPS) / 60 / FPS;
    if (phase >= 1) {
      phase -= 1;
      schlaege.push(fr);
    }
  }
  return schlaege;
};

/** Wie weit der letzte Herzschlag zurueckliegt (0 = genau jetzt), in Sekunden */
export const seitSchlag = (schlaege: number[], frame: number) => {
  let letzter = -999;
  for (const s of schlaege) {
    if (s > frame) break;
    letzter = s;
  }
  return (frame - letzter) / FPS;
};

/** Deterministisches "Zufalls"-Rauschen (gleiches Ergebnis bei jedem Rendern) */
export const rauschen = (x: number, saat = 0) => {
  const s = (n: number) => {
    const v = Math.sin(n * 127.1 + saat * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const i = Math.floor(x);
  const k = glatt(x - i);
  return (s(i) * (1 - k) + s(i + 1) * k) * 2 - 1;
};
