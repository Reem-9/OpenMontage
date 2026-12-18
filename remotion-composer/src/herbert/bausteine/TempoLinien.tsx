// Tempo-Linien: weisse Striche schiessen vom Bildrand nach aussen, sobald es schnell wird.
// Je hoeher der Puls, desto mehr und deutlicher. So wirkt auch ein Standbild nach Fahrt.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BREITE, FPS, HOEHE} from '../zeit';

const ANZAHL = 28;
const zufall = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};

export const TempoLinien: React.FC<{puls: number}> = ({puls}) => {
  const frame = useCurrentFrame();
  const staerke = Math.min(1, Math.max(0, (puls - 100) / 50));
  if (staerke <= 0) return null;
  const cx = BREITE / 2;
  const cy = HOEHE * 0.42;
  const maxR = Math.hypot(BREITE, HOEHE) * 0.6;
  const linien = [];
  for (let i = 0; i < ANZAHL; i++) {
    // nur ein Teil der Linien ist je nach Puls sichtbar
    if (zufall(i * 3.3) > 0.35 + 0.65 * staerke) continue;
    const winkel = zufall(i) * Math.PI * 2;
    const tempo = 0.9 + 1.4 * zufall(i * 7.1);
    const phase = ((frame / FPS) * tempo * (1 + staerke) + zufall(i * 1.9)) % 1;
    const r1 = maxR * (0.45 + 0.55 * phase);
    const laenge = maxR * (0.12 + 0.18 * zufall(i * 5.7)) * (0.6 + staerke);
    const r2 = r1 + laenge;
    const c = Math.cos(winkel);
    const s = Math.sin(winkel);
    linien.push(
      <line
        key={i}
        x1={cx + c * r1}
        y1={cy + s * r1}
        x2={cx + c * r2}
        y2={cy + s * r2}
        stroke="#fff"
        strokeWidth={3 + 7 * zufall(i * 2.3)}
        strokeLinecap="round"
        opacity={(0.25 + 0.5 * staerke) * Math.sin(phase * Math.PI)}
      />,
    );
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={BREITE} height={HOEHE}>{linien}</svg>
    </AbsoluteFill>
  );
};
