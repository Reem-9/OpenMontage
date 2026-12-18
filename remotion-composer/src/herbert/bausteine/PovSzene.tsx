// Eine Szene aus Ich-Sicht: Standbild + Kamerabewegung (Wackeln, Zoom, Schwenk)
// + Kopfdreh-Uebergang. Herbert haengt in jeder Szene im Bild.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, useCurrentFrame} from 'remotion';
import {bild, clip} from '../schrift';
import type {Szene, Uebergang} from '../typen';
import {BREITE, FPS, HOEHE, KOPFDREH_FRAMES, rauschen} from '../zeit';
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

  const pulsFaktor = Math.max(0, (puls - 90) / 70);

  // Grund-Zoom: etwas Rand, damit Handkamera und Wackeln nie den Bildrand zeigen
  const schwenk = szene.kamera === 'schwenk-links' || szene.kamera === 'schwenk-rechts';
  let scale = schwenk ? 1.12 + 0.15 * st : 1.12;
  let tx = 0;
  let ty = 0;
  let rot = 0;

  switch (szene.kamera) {
    case 'zoom':
      scale += 0.22 * st * weich;
      break;
    case 'zoom-raus':
      scale += 0.22 * st * (1 - weich);
      break;
    case 'schwenk-links':
      tx += 80 * st * (2 * weich - 1);
      break;
    case 'schwenk-rechts':
      tx -= 80 * st * (2 * weich - 1);
      break;
    default:
      break;
  }

  // Fokus: die Kamera faehrt auf einen Bildpunkt zu (z. B. ein Gesicht oder den LKW)
  if (szene.fokus) {
    // schnell los, weich ankommen: so ist die Fahrt auch in kurzen Szenen deutlich
    const w = Easing.out(Easing.cubic)(k);
    const z = szene.fokus.zoom ?? 1.6;
    scale = scale + (z - 1) * w;
    const fx = (szene.fokus.x - BREITE / 2) * scale * w;
    const fy = (szene.fokus.y - HOEHE / 2) * scale * w;
    const maxX = ((scale - 1) * BREITE) / 2 - 20;
    const maxY = ((scale - 1) * HOEHE) / 2 - 20;
    tx -= Math.max(-maxX, Math.min(maxX, fx));
    ty -= Math.max(-maxY, Math.min(maxY, fy));
  }

  // Ruck beim harten Schnitt: Bild springt kurz naeher heran
  if (!szene.uebergang || szene.uebergang === 'schnitt') {
    scale += 0.1 * Math.exp(-frame / 4);
  }

  // Handkamera: immer leicht in Bewegung, je hoeher der Puls desto unruhiger
  const hand = szene.kamera === 'ruhig' ? 5 : 8;
  tx += hand * rauschen(t * 1.1, 4) + 3 * Math.sin(t * 0.9);
  ty += hand * rauschen(t * 1.3, 5) + 3 * Math.sin(t * 1.3);
  rot += 0.4 * rauschen(t * 0.8, 6);

  // Wackeln: bei 'wackeln' stark, sonst je nach Puls
  const wackel = (szene.kamera === 'wackeln' ? st * (8 + 14 * pulsFaktor) : 7 * pulsFaktor * st);
  // Stoss: heftiger Ruck in den ersten Frames (Aufprall, Schreck)
  const stoss = szene.stoss ? 45 * Math.exp(-frame / 5) : 0;
  if (wackel + stoss > 0) {
    tx += (wackel + stoss) * rauschen(t * 9, 1);
    ty += (wackel + stoss) * rauschen(t * 11, 2);
    rot += (wackel + stoss) * 0.06 * rauschen(t * 7, 3);
  }
  const blitz = szene.stoss ? Math.max(0, 0.8 - frame / 6) : 0;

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
        {szene.video ? (
          <OffthreadVideo
            src={clip(szene.video)}
            startFrom={Math.round((szene.videoStart ?? 0) * FPS)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        ) : (
          <Img src={bild(szene.bild)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        )}
        {szene.herbertEinblenden !== false && (
          <Herbert x={h.x} y={h.y} groesse={h.groesse ?? 1} unruhe={Math.min(1, pulsFaktor)} />
        )}
      </AbsoluteFill>
      {blitz > 0 && <AbsoluteFill style={{background: '#fff', opacity: blitz}} />}
    </AbsoluteFill>
  );
};
