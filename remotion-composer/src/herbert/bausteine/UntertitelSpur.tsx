// Untertitel: jede Person hat ihre eigene Farbe (siehe "sprecher" in geschichte.ts).
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {SCHRIFT, umriss} from '../schrift';
import type {Geschichte} from '../typen';
import {f, FPS} from '../zeit';

export const UntertitelSpur: React.FC<{g: Geschichte}> = ({g}) => {
  const frame = useCurrentFrame();
  const aktiv = g.untertitel.find((u) => frame >= f(u.von) && frame < f(u.bis));
  if (!aktiv) return null;
  const lokal = frame - f(aktiv.von);
  const rest = f(aktiv.bis) - frame;
  const s = spring({frame: lokal, fps: FPS, config: {damping: 11, stiffness: 220}});
  const sp = g.sprecher[aktiv.sprecher] ?? {name: aktiv.sprecher, farbe: '#fff'};
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: 1130}}>
      <div
        style={{
          maxWidth: 920,
          textAlign: 'center',
          fontFamily: SCHRIFT,
          fontWeight: 900,
          fontSize: 68,
          lineHeight: 1.12,
          color: sp.farbe,
          ...umriss(16),
          transform: `scale(${0.7 + 0.3 * s})`,
          opacity: Math.min(1, rest / 4),
          textShadow: '0 6px 0 rgba(0,0,0,0.35)',
        }}
      >
        {aktiv.text}
      </div>
    </AbsoluteFill>
  );
};
