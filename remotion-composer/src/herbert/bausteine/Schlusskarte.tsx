// Feste Schlusskarte: "Was wuerdest du tun?" + 2 Buttons + Herbert + Signature Sound.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame} from 'remotion';
import {bild, SCHRIFT, umriss} from '../schrift';
import type {Geschichte} from '../typen';
import {FPS} from '../zeit';
import {Herbert} from './Herbert';

const Knopf: React.FC<{text: string; farbe: string; symbol: string; p: number}> = ({text, farbe, symbol, p}) => (
  <div
    style={{
      width: 880,
      minHeight: 150,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: 30,
      padding: '18px 40px',
      background: farbe,
      border: '8px solid #19191e',
      borderRadius: 30,
      boxShadow: '0 12px 0 #19191e',
      transform: `scale(${p})`,
      opacity: Math.min(1, p * 2),
    }}
  >
    <div style={{fontSize: 70}}>{symbol}</div>
    <div style={{fontFamily: SCHRIFT, fontWeight: 900, fontSize: 56, color: '#fff', lineHeight: 1.05, ...umriss(8)}}>{text}</div>
  </div>
);

export const Schlusskarte: React.FC<{g: Geschichte; hintergrund: string}> = ({g, hintergrund}) => {
  const frame = useCurrentFrame();
  const pop = (start: number) => spring({frame: frame - start, fps: FPS, config: {damping: 10, stiffness: 180}});
  const blitz = interpolate(frame, [0, 6], [0.9, 0], {extrapolateRight: 'clamp'});
  const atmen = 1 + 0.03 * Math.sin((frame / FPS) * 2 * Math.PI * 0.8);

  return (
    <AbsoluteFill style={{background: '#1b1c24'}}>
      <Img src={bild(hintergrund)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(22px) brightness(0.45)', transform: 'scale(1.15)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 230, fontFamily: SCHRIFT, fontWeight: 900}}>
        <div style={{fontSize: 108, lineHeight: 1.05, color: '#fff', textAlign: 'center', maxWidth: 960, ...umriss(18), transform: `scale(${pop(2) * atmen})`}}>
          {g.schluss.frage}
        </div>
        <div style={{height: 70}} />
        <Knopf text={g.schluss.optionA} farbe="#E5322D" symbol="⚠️" p={pop(10)} />
        <div style={{fontSize: 60, color: '#FFD21F', margin: '26px 0', ...umriss(10), opacity: pop(16)}}>ODER</div>
        <Knopf text={g.schluss.optionB} farbe="#2E6BE6" symbol="🚨" p={pop(20)} />
        <div style={{marginTop: 50, fontSize: 46, color: '#fff', ...umriss(10), opacity: pop(28)}}>{g.schluss.hinweis}</div>
      </AbsoluteFill>
      <Herbert x={540} y={1370} groesse={2} faden={40} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120}}>
        <div style={{fontFamily: SCHRIFT, fontWeight: 900, fontSize: 48, color: '#FFD21F', ...umriss(10), opacity: pop(34)}}>
          {g.schluss.herbertSpruch}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: blitz}} />
    </AbsoluteFill>
  );
};
