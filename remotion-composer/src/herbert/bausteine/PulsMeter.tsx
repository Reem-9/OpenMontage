// Puls-Meter oben rechts: Ring + Zahl + schlagendes Herz + EKG-Linie.
// Farbe geht von Gruen ueber Gelb und Orange zu Rot. Ab ca. 130 kommt ein roter Rand ums Bild.
import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {SCHRIFT, umriss} from '../schrift';
import {FPS, seitSchlag} from '../zeit';

export const pulsFarbe = (bpm: number) =>
  interpolateColors(bpm, [90, 112, 132, 150], ['#3DDC5A', '#FFD23F', '#FF8A1F', '#FF2D2D']);

/** Ab diesem Puls erscheint der rote Rand */
export const ROTER_RAND_AB = 130;

type Props = {puls: number; schlaege: number[]};

const Herz: React.FC<{farbe: string; s: number}> = ({farbe, s}) => (
  <svg width={40} height={36} viewBox="-20 -18 40 36" style={{transform: `scale(${s})`}}>
    <path d="M0,14 C-26,-4 -12,-22 0,-8 C12,-22 26,-4 0,14 Z" fill={farbe} stroke="#19191e" strokeWidth="3" />
  </svg>
);

export const PulsMeter: React.FC<Props> = ({puls, schlaege}) => {
  const frame = useCurrentFrame();
  const farbe = pulsFarbe(puls);
  const seit = seitSchlag(schlaege, frame);
  const schlag = Math.exp(-seit * 9);
  const anteil = Math.min(1, Math.max(0, (puls - 60) / 120));
  const R = 92;
  const U = 2 * Math.PI * R;

  // EKG: die letzten 2 Sekunden, Zacke bei jedem Herzschlag
  const W = 200;
  const H = 54;
  const punkte: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = (i / 100) * W;
    const fr = frame - (1 - i / 100) * 2 * FPS;
    const d = seitSchlag(schlaege, fr) * FPS; // Frames seit Schlag an dieser Stelle
    let y = 0;
    if (d < 1) y = -d * 8;
    else if (d < 2) y = -8 + (d - 1) * 30;
    else if (d < 3) y = 22 - (d - 2) * 60;
    else if (d < 4) y = -38 + (d - 3) * 38;
    else if (d > 8 && d < 12) y = -5 * Math.sin(((d - 8) / 4) * Math.PI);
    punkte.push(`${x.toFixed(1)},${(H / 2 + y * 0.55).toFixed(1)}`);
  }

  const rand = Math.min(1, Math.max(0, (puls - (ROTER_RAND_AB - 4)) / 30));

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {rand > 0 && (
        <AbsoluteFill
          style={{
            // schmaler roter Rand, der mit dem Herzschlag aufleuchtet; das Bild bleibt frei
            boxShadow: `inset 0 0 ${50 + 30 * schlag}px ${6 + 10 * rand}px rgba(255, 30, 30, ${0.25 + 0.45 * rand * schlag})`,
            border: `${Math.round(4 + 6 * rand)}px solid rgba(255, 40, 40, ${0.45 + 0.5 * rand * (0.4 + 0.6 * schlag)})`,
          }}
        />
      )}
      <div style={{position: 'absolute', right: 40, top: 70, width: 220, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 220, height: 220}}>
          <svg width={220} height={220} viewBox="-110 -110 220 220">
            <circle r={R + 14} fill="#1c1d22" stroke="#19191e" strokeWidth="6" />
            <circle r={R} fill="none" stroke="#3a3c44" strokeWidth="16" />
            <circle
              r={R}
              fill="none"
              stroke={farbe}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${U * anteil} ${U}`}
              transform="rotate(-90)"
            />
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Herz farbe={farbe} s={1 + 0.35 * schlag} />
            <div style={{fontFamily: SCHRIFT, fontWeight: 900, fontSize: 66, color: '#fff', lineHeight: 1, ...umriss(6)}}>
              {Math.round(puls)}
            </div>
            <div style={{fontFamily: SCHRIFT, fontWeight: 800, fontSize: 20, color: '#c9cbd2', letterSpacing: 3}}>PULS</div>
          </div>
        </div>
        <div style={{marginTop: 8, width: W + 16, height: H + 12, background: '#15161a', border: '4px solid #19191e', borderRadius: 12, padding: '6px 8px', boxSizing: 'border-box'}}>
          <svg width={W} height={H - 8} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
            <polyline points={punkte.join(' ')} fill="none" stroke={farbe} strokeWidth="4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
