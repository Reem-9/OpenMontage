// Das ganze Herbert-Video im Hochformat (1080x1920): setzt alle Bausteine zusammen.
// Die Geschichte selbst steht in geschichte.ts (oder kommt als JSON per --props).
import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, useCurrentFrame} from 'remotion';
import {PovSzene} from './bausteine/PovSzene';
import {PulsMeter} from './bausteine/PulsMeter';
import {Schlusskarte} from './bausteine/Schlusskarte';
import {TempoLinien} from './bausteine/TempoLinien';
import {Titelkarte} from './bausteine/Titelkarte';
import {UntertitelSpur} from './bausteine/UntertitelSpur';
import {SCHRIFT, sound, umriss} from './schrift';
import type {Geschichte} from './typen';
import {f, FPS, gesamtFrames, herzschlaege, KOPFDREH_FRAMES, pulsBei, szenenStarts} from './zeit';

export type HerbertVideoProps = {geschichte: Geschichte};

export const berechneHerbertLaenge: CalculateMetadataFunction<HerbertVideoProps> = async ({props}) => ({
  durationInFrames: gesamtFrames(props.geschichte),
  fps: FPS,
  width: 1080,
  height: 1920,
});

/** Puls-Meter und roter Rand: liest den Puls zum aktuellen Frame */
const PulsEbene: React.FC<{g: Geschichte; schlaege: number[]}> = ({g, schlaege}) => {
  const frame = useCurrentFrame();
  const puls = pulsBei(g, frame / FPS);
  return (
    <>
      <TempoLinien puls={puls} />
      <PulsMeter puls={puls} schlaege={schlaege} />
    </>
  );
};

/** Eine Szene mit dem aktuellen Puls (fuer das Wackeln) */
const SzeneMitPuls: React.FC<{
  g: Geschichte;
  index: number;
  start: number;
  laenge: number;
}> = ({g, index, start, laenge}) => {
  const frame = useCurrentFrame();
  return (
    <PovSzene
      szene={g.szenen[index]}
      laenge={laenge}
      naechsterUebergang={g.szenen[index + 1]?.uebergang}
      puls={pulsBei(g, (start + frame) / FPS)}
    />
  );
};

const KanalName: React.FC<{name: string}> = ({name}) => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70, pointerEvents: 'none'}}>
    <div style={{fontFamily: SCHRIFT, fontWeight: 800, fontSize: 34, color: 'rgba(255,255,255,0.85)', ...umriss(6)}}>{name}</div>
  </AbsoluteFill>
);

export const HerbertVideo: React.FC<HerbertVideoProps> = ({geschichte: g}) => {
  const {starts, ende} = szenenStarts(g);
  const schlaege = herzschlaege(g);
  const letztesBild = g.szenen[g.szenen.length - 1].bild;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* 1. Die Szenen. Bei einem Kopfdreh laeuft die alte Szene kurz weiter und dreht weg. */}
      {g.szenen.map((s, i) => {
        const laenge = f(s.dauer);
        const naechster = g.szenen[i + 1]?.uebergang;
        const auslauf = naechster && naechster !== 'schnitt' ? KOPFDREH_FRAMES : 0;
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={laenge + auslauf} name={`Szene ${i + 1}`}>
            <SzeneMitPuls g={g} index={i} start={starts[i]} laenge={laenge} />
          </Sequence>
        );
      })}

      {/* 2. Puls-Meter oben rechts + roter Rand ab ca. 130 */}
      <Sequence from={0} durationInFrames={ende} name="Puls-Meter">
        <PulsEbene g={g} schlaege={schlaege} />
      </Sequence>

      {/* 3. Farbige Untertitel je Sprecher */}
      <Sequence from={0} durationInFrames={ende} name="Untertitel">
        <UntertitelSpur g={g} />
      </Sequence>

      {/* 4. Titelkarte mit Hook in den ersten Sekunden */}
      <Sequence from={0} durationInFrames={f(g.titel.dauer)} name="Titelkarte">
        <Titelkarte g={g} />
      </Sequence>

      <Sequence from={0} durationInFrames={ende} name="Kanalname">
        <KanalName name={g.kanal} />
      </Sequence>

      {/* 5. Feste Schlusskarte mit Signature Sound */}
      <Sequence from={ende} durationInFrames={f(g.schluss.dauer)} name="Schlusskarte">
        <Schlusskarte g={g} hintergrund={letztesBild} />
        <Audio src={sound('signatur.wav')} volume={0.9} />
      </Sequence>

      {/* ---------- Ton ---------- */}
      {g.motorGeraeusch && (
        <Sequence from={0} durationInFrames={ende} name="Ton: Motor">
          <Audio src={sound('motor.wav')} volume={0.22} loop />
        </Sequence>
      )}
      <Sequence from={4} durationInFrames={FPS} name="Ton: Titel">
        <Audio src={sound('plopp.wav')} volume={0.8} />
      </Sequence>
      {g.szenen.map((s, i) =>
        s.uebergang && s.uebergang !== 'schnitt' ? (
          <Sequence key={`wusch-${i}`} from={Math.max(0, starts[i] - 6)} durationInFrames={FPS} name={`Ton: Kopfdreh ${i + 1}`}>
            <Audio src={sound('wusch.wav')} volume={0.7} />
          </Sequence>
        ) : null,
      )}
      {schlaege.map((fr) => {
        // Herzschlag wird lauter, je hoeher der Puls
        const laut = Math.min(1, 0.25 + Math.max(0, pulsBei(g, fr / FPS) - 80) / 90);
        return (
          <Sequence key={`herz-${fr}`} from={fr} durationInFrames={Math.round(FPS * 0.5)} name="Ton: Herzschlag">
            <Audio src={sound('herzschlag.wav')} volume={laut} />
          </Sequence>
        );
      })}
      {g.sprachspur && (
        <Sequence from={0} durationInFrames={ende} name="Ton: Sprache">
          <Audio src={sound(g.sprachspur)} volume={1} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
