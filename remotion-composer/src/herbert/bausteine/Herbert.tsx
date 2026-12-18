// Herbert: kleine, glaenzende goldene Banane. Haengt an einem Faden, pendelt ruhig,
// ein Lichtreflex wandert ueber ihn und kleine Sterne funkeln.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS} from '../zeit';

type Props = {
  /** Aufhaengepunkt (oberes Ende des Fadens) in Pixeln */
  x: number;
  y: number;
  /** 1 = normale Groesse (ca. 170 px breit) */
  groesse?: number;
  /** 0 = ganz ruhig, 1 = unruhig (z. B. bei hohem Puls) */
  unruhe?: number;
  /** Fadenlaenge in Pixeln (bei groesse 1) */
  faden?: number;
};

const BANANE = 'M18,118 C30,30 170,30 182,118 L172,124 C155,70 45,70 28,124 Z';

const Stern: React.FC<{x: number; y: number; r: number; hell: number}> = ({x, y, r, hell}) => (
  <path
    d={`M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r} Z`}
    fill="#FFF8D0"
    opacity={hell}
  />
);

export const Herbert: React.FC<Props> = ({x, y, groesse = 1, unruhe = 0, faden = 60}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const winkel =
    (7 + 6 * unruhe) * Math.sin(t * 2 * Math.PI * 0.55) + (1.5 + 4 * unruhe) * Math.sin(t * 2 * Math.PI * 1.7);
  // Lichtreflex: wandert alle 2,6 s einmal von links nach rechts
  const reflex = ((t % 2.6) / 2.6) * 320 - 110;
  const funkel = (i: number) => Math.max(0, Math.sin(t * 3.2 + i * 2.1)) ** 3;
  const id = `herbert-${Math.round(x)}-${Math.round(y)}`;
  const breite = 200 * 0.85 * groesse;
  const fadenPx = faden * groesse;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - breite / 2,
        top: y,
        width: breite,
        height: fadenPx + breite * 0.7,
        transformOrigin: `${breite / 2}px 0px`,
        transform: `rotate(${winkel}deg)`,
        filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))',
      }}
    >
      <svg width={breite} height={fadenPx + breite * 0.7} viewBox={`0 ${-faden} 200 ${faden + 140}`} style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#FFF6B0" />
            <stop offset="0.35" stopColor="#FFD21F" />
            <stop offset="0.75" stopColor="#E0A000" />
            <stop offset="1" stopColor="#A86A00" />
          </linearGradient>
          <linearGradient id={`${id}-glanz`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <path d={BANANE} />
          </clipPath>
        </defs>
        {/* Faden */}
        <line x1="100" y1={-faden} x2="100" y2="52" stroke="#19191e" strokeWidth="3" />
        {/* Stiel und Spitze */}
        <path d="M18,118 L10,136 L20,139 L28,124 Z" fill="#7A5200" stroke="#19191e" strokeWidth="4" strokeLinejoin="round" />
        <path d="M182,118 L188,128 L172,124 Z" fill="#5A3A00" stroke="#19191e" strokeWidth="4" strokeLinejoin="round" />
        {/* Koerper */}
        <path d={BANANE} fill={`url(#${id}-gold)`} stroke="#19191e" strokeWidth="5" strokeLinejoin="round" />
        {/* feste Glanzkante oben */}
        <path d="M40,92 C60,52 140,52 160,92" fill="none" stroke="#FFFBE0" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        {/* wandernder Lichtreflex */}
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={reflex} y="20" width="40" height="120" fill={`url(#${id}-glanz)`} transform={`skewX(-20)`} />
        </g>
        {/* Augen */}
        {[88, 112].map((ex) => (
          <g key={ex}>
            <ellipse cx={ex} cy="64" rx="6.5" ry="7.5" fill="#fff" stroke="#19191e" strokeWidth="2.5" />
            <circle cx={ex + 1} cy="65" r="3" fill="#19191e" />
          </g>
        ))}
        {/* Funkeln */}
        <Stern x={190} y={40} r={12} hell={funkel(0)} />
        <Stern x={6} y={70} r={9} hell={funkel(1)} />
        <Stern x={150} y={136} r={8} hell={funkel(2)} />
      </svg>
    </div>
  );
};
