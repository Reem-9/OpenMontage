// Schrift, Pfade und Cartoon-Umriss fuer alle Herbert-Bausteine.
import {staticFile} from 'remotion';
import {loadMontserrat} from '../lib/localFonts';

// Montserrat liegt im Projekt (src/fonts), das Rendern braucht kein Internet.
loadMontserrat();

export const SCHRIFT = 'Montserrat, Arial Black, sans-serif';

// Bilder und Sounds liegen in public/herbert/
export const bild = (name: string) => staticFile(`herbert/bilder/${name}`);
export const clip = (name: string) => staticFile(`herbert/clips/${name}`);
export const sound = (name: string) => staticFile(`herbert/sounds/${name}`);

/** Dicker dunkler Rand um Text (Cartoon-Look) */
export const umriss = (px: number, farbe = '#19191e') => ({
  WebkitTextStroke: `${px}px ${farbe}`,
  paintOrder: 'stroke fill' as const,
});
