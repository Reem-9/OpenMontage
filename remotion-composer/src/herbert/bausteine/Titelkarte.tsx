// Titelkarte in Sekunde 0-2: kleiner Titel, grosses Schlagwort, Teil-Nummer und der Hook.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {SCHRIFT, umriss} from '../schrift';
import type {Geschichte} from '../typen';
import {f, FPS} from '../zeit';

export const Titelkarte: React.FC<{g: Geschichte}> = ({g}) => {
  const frame = useCurrentFrame();
  const ende = f(g.titel.dauer);
  const raus = interpolate(frame, [ende - 8, ende], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pop = (start: number, d = 10) => spring({frame: frame - start, fps: FPS, config: {damping: d, stiffness: 200}});
  const knall = pop(5, 8);
  const zittern = frame > 5 && frame < 14 ? 10 * Math.sin(frame * 3.1) * (1 - (frame - 5) / 9) : 0;

  return (
    <AbsoluteFill style={{opacity: raus}}>
      <AbsoluteFill style={{background: 'rgba(10,10,20,0.35)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -120, fontFamily: SCHRIFT, fontWeight: 900}}>
        <div style={{fontSize: 92, color: '#fff', ...umriss(14), transform: `scale(${pop(1)})`}}>{g.titel.klein}</div>
        <div
          style={{
            fontSize: 190,
            lineHeight: 1,
            color: '#FF3B30',
            ...umriss(22, '#fff'),
            textShadow: '0 10px 0 #19191e',
            transform: `translate(${zittern}px, 0) scale(${0.4 + 0.6 * knall + (1 - knall) * 1.6})`,
            opacity: Math.min(1, knall * 3),
          }}
        >
          {g.titel.gross}
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 46,
            color: '#fff',
            background: '#FF3B30',
            border: '6px solid #fff',
            borderRadius: 14,
            padding: '6px 26px',
            transform: `scale(${pop(12)})`,
          }}
        >
          {g.titel.teil}
        </div>
        <div style={{marginTop: 50, textAlign: 'center'}}>
          {g.titel.hook.map((zeile, i) => {
            const p = pop(18 + i * 8, 12);
            return (
              <div key={i} style={{fontSize: 58, color: '#fff', ...umriss(12), opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
                {zeile}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
