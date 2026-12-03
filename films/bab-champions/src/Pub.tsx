import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import './fonts';
import { BandWipe, Grain, Whip } from './components/Graphics';
import { S1Hook } from './scenes/S1Hook';
import { S2Sparring } from './scenes/S2Sparring';
import { Champion } from './scenes/Champion';
import { S5Niveau } from './scenes/S5Niveau';
import { S6Partage } from './scenes/S6Partage';
import { S7Groupe } from './scenes/S7Groupe';
import { S8End } from './scenes/S8End';
import { C, Fmt, T } from './theme';

/**
 * Montage complet (26 s). Coupes sur une grille de 120 BPM (voir beats.txt) :
 * whip pan 2,5 s · bandeau orange 5 s · coupe 8 s · coupe 11 s · coupe 12,5 s · whip pan 14 s · bandeau orange 17 s · coupe 21 s.
 */
export const Pub: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const d = (a: number, b: number) => b - a;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Sequence from={T.hook} durationInFrames={d(T.hook, T.sparring)}>
        <S1Hook fmt={fmt} />
      </Sequence>
      <Sequence from={T.sparring} durationInFrames={d(T.sparring, T.kevin)}>
        <Whip dur={d(T.sparring, T.kevin)} enter>
          <S2Sparring fmt={fmt} />
        </Whip>
      </Sequence>
      <Sequence from={T.kevin} durationInFrames={d(T.kevin, T.chloe)}>
        <Champion
          fmt={fmt} dur={d(T.kevin, T.chloe)} n="01" first="Kevin" last="Albertus"
          title={['Champion du monde', 'de combat 2017']} photo="kevin"
          from={{ cx: 152, cy: 202, w: 304 }} to={{ cx: 152, cy: 200, w: fmt === '916' ? 300 : 290 }} side="left"
        />
      </Sequence>
      <Sequence from={T.chloe} durationInFrames={d(T.chloe, T.niveau)}>
        <Champion
          fmt={fmt} dur={d(T.chloe, T.niveau)} n="02" first="Chloé" last="Nandi"
          title={['Championne du monde', 'assaut & combat']} photo="chloe"
          from={{ cx: 880, cy: 360, w: 480 }} to={{ cx: 885, cy: 350, w: 440 }} side="right"
        />
      </Sequence>
      <Sequence from={T.niveau} durationInFrames={d(T.niveau, T.partage)}>
        <Whip dur={d(T.niveau, T.partage)} exit>
          <S5Niveau fmt={fmt} />
        </Whip>
      </Sequence>
      <Sequence from={T.partage} durationInFrames={d(T.partage, T.groupe)}>
        <Whip dur={d(T.partage, T.groupe)} enter>
          <S6Partage fmt={fmt} />
        </Whip>
      </Sequence>
      <Sequence from={T.groupe} durationInFrames={d(T.groupe, T.end)}>
        <S7Groupe fmt={fmt} />
      </Sequence>
      <Sequence from={T.end} durationInFrames={d(T.end, T.total)}>
        <S8End fmt={fmt} />
      </Sequence>
      <BandWipe at={T.kevin} />
      <BandWipe at={T.groupe} />
      <Grain />
    </AbsoluteFill>
  );
};
