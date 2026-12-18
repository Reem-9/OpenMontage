// Eine Szene aus Ich-Sicht: Standbild + Kamerabewegung (Wackeln, Zoom, Schwenk)
// + Kopfdreh-Uebergang. Herbert haengt in jeder Szene im Bild.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {bild} from '../schrift';
import type {Szene, Uebergang} from '../typen';
import {BREITE, FPS, KOPFDREH_FRAMES, rauschen} from '../zeit';
import {Herbert} from './Herbert';

type Props = {
  szene: Szene;
  /** Laenge der Szene in Frames (ohne Ueberlappung) */
  laenge: number;
  /** Uebergang der NAECHSTEN Szene (bestimmt, wie diese Szene hinausgeht) */
  naechsterUebergang?: Uebergang;
  /** Puls zur aktuellen Zeit (fuer das Wackeln) */
  puls: number;
};

const richtung = (u?: Uebergang) => (u === 'kopfdreh-links' ? -1 : u === 'kopfdreh-rechts' ? 1 : 0);

export const PovSzene: React.FC<Props> = ({szene, laenge, naechsterUebergang, puls}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const st = szene.staerke ?? 1;
  const k = Math.min(1, Math.max(0, frame / laenge));
  const weich = Easing.inOut(Easing.cubic)(k);

  // Nur so weit vergroessern, wie die Bewegung Rand braucht (sonst wird zu viel abgeschnitten)
  const schwenk = szene.kamera === 'schwenk-links' || szene.kamera === 'schwenk-rechts';
  let scale = schwenk ? 1.08 + 0.15 * st : 1.06;
  let tx = 0;
  let ty = 0;
  let rot = 0;

  // leichtes "Atmen" ist immer da
  tx += 6 * Math.sin(t * 0.9);
  ty += 4 * Math.sin(t * 1.3);

  switch (szene.kamera) {
    case 'zoom':
      scale += 0.12 * st * weich;
      break;
    case 'zoom-raus':
      scale += 0.12 * st * (1 - weich);
      break;
    case 'schwenk-links':
      tx += 70 * st * (2 * weich - 1);
      break;
    case 'schwenk-rechts':
      tx -= 70 * st * (2 * weich - 1);
      break;
    default:
      break;
  }

  // Wackeln: bei 'wackeln' immer, sonst leicht ab hohem Puls
  const pulsFaktor = Math.max(0, (puls - 90) / 70);
  const wackel = szene.kamera === 'wackeln' ? st * (4 + 8 * pulsFaktor) : szene.kamera === 'ruhig' ? 0 : 3 * pulsFaktor * st;
  if (wackel > 0) {
    tx += wackel * rauschen(t * 9, 1);
    ty += wackel * rauschen(t * 11, 2);
    rot += wackel * 0.08 * rauschen(t * 7, 3);
  }

  // Kopfdreh: herein und hinaus
  let blur = 0;
  let drehY = 0;
  const ein = richtung(szene.uebergang);
  if (ein !== 0 && frame < KOPFDREH_FRAMES) {
    const p = Easing.out(Easing.cubic)(frame / KOPFDREH_FRAMES);
    tx += ein * BREITE * 0.75 * (1 - p);
    blur = 12 * (1 - p);
    drehY = -ein * 18 * (1 - p);
  }
  const aus = richtung(naechsterUebergang);
  if (aus !== 0 && frame >= laenge) {
    const p = Easing.in(Easing.cubic)(Math.min(1, (frame - laenge) / KOPFDREH_FRAMES));
    tx -= aus * BREITE * 0.75 * p;
    blur = 12 * p;
    drehY = aus * 18 * p;
  }

  // Standard: am Rueckspiegel der Frontscheibe
  const h = szene.herbert ?? {x: 640, y: 320};
  const opacity = aus !== 0 && frame >= laenge ? interpolate(frame - laenge, [KOPFDREH_FRAMES - 6, KOPFDREH_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;

  return (
    <AbsoluteFill style={{overflow: 'hidden', perspective: 1400, opacity}}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}px, ${ty}px) rotateY(${drehY}deg) rotate(${rot}deg) scale(${scale})`,
          filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
        }}
      >
        <Img src={bild(szene.bild)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <Herbert x={h.x} y={h.y} groesse={h.groesse ?? 1} unruhe={Math.min(1, pulsFaktor)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
