/* Version 20 s (9 plans) du Reel vœux 2027 + gala. Minutage : data/timeline-20.json (partagé avec la bande-son).
   Plans 1 à 6 : mêmes composants que la version 15 s. Plan 7 sans texte, puis le ring (contre au ralenti)
   et la ruelle (coup de pied dans l'eau, retour en garde, carton final). */
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import tl20 from '../data/timeline-20.json';
import { Frame, Plate, punch, shake } from './components/Camera';
import { Motes, ramp, Rain, Smoke, Spray } from './components/Particles';
import { Grain, Vignette } from './components/Atmosphere';
import { Corridor, FinalCard, Shot3, Shot4, Shot5, Shot6, Shots12 } from './Voeux';

const T = tl20.cues;
const S = Object.fromEntries(tl20.shots.map((s) => [s.id, s.from])) as Record<number, number>;

// ---------------------------------------------------------------- PLAN 8 : le contre, gerbe de sueur, ralenti
// caméra fixe en bord de ring : seul l'impact la secoue. Le temps ralentit juste après le choc, puis repart avant la coupe.
const SLOW = ramp([[0, 1], [3, 1], [9, 0.12], [T.slowEnd - T.counter - 26, 0.12], [T.slowEnd - T.counter, 0.9]]);

const Shot8: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shake(f, [T.counter], 22, 7);
  const z = 1.05 + punch(f, [T.counter], 0.03, 7);
  const flash = f >= T.counter ? 0.3 * Math.exp(-(f - T.counter) / 4) : 0;
  return (
    <>
      <Frame cam={{ z, fx: 1300, fy: 950, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <Plate src="img/p8.jpg" />
        {/* la sueur part vers le haut et vers l'intérieur du cadre, comme la gerbe de la photo, puis flotte au ralenti */}
        <Spray at={T.counter} x={1340} y={840} dir={-118} spread={110} count={140} speed={[6, 30]} gravity={0.5} size={[3, 9]} life={140} warp={SLOW} seed="sweat8" />
        <Spray at={T.counter} x={1320} y={880} dir={-135} spread={80} count={26} speed={[4, 18]} gravity={0.35} size={[12, 22]} life={140} warp={SLOW} seed="sweat8b" blur={3} />
        <Motes box={[300, 0, 1000, 900]} count={50} seed="ring8" size={5} drift={0.15} opacity={0.5} />
      </Frame>
      <Smoke opacity={0.14} speed={0.3} />
      <AbsoluteFill style={{ backgroundColor: '#FFF1E0', opacity: flash, mixBlendMode: 'screen' }} />
    </>
  );
};

// ---------------------------------------------------------------- PLAN 9 : ruelle mouillée, coup de pied, retour en garde, carton final
const Shot9: React.FC = () => {
  const f = useCurrentFrame();
  const guard = f >= T.guard;
  const sh = shake(f, [T.kick, T.final, T.endBell], 16, 7);
  const z = 1.05 + punch(f, [T.kick], 0.035, 7);
  const cut = f >= T.guard ? 0.45 * Math.exp(-(f - T.guard) / 3) : 0; // petit éclair sur la coupe vers la garde
  return (
    <>
      <Frame cam={{ z, fx: 820, fy: 1300, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <Plate src={guard ? 'img/p9b.jpg' : 'img/p9a.jpg'} />
        {!guard && (
          <>
            {/* l'eau de la flaque jaillit sous le pied d'appui, et des gouttes partent du tibia au contact */}
            <Spray at={T.kick} x={560} y={1930} dir={-95} spread={120} count={90} speed={[10, 34]} gravity={1.3} size={[4, 11]} life={48} seed="splash9" color="235,240,245" />
            <Spray at={T.kick} x={1180} y={900} dir={-15} spread={150} count={70} speed={[10, 36]} gravity={1.0} size={[3, 9]} life={42} seed="kick9" color="235,240,245" />
          </>
        )}
      </Frame>
      <Rain count={150} opacity={0.55} />
      <AbsoluteFill style={{ backgroundColor: '#FFFFFF', opacity: cut, mixBlendMode: 'screen' }} />
      <FinalCard final={T.final} club={T.club} infos={T.infos} total={tl20.total} />
    </>
  );
};

export const Voeux20: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('audio/voeux-2027-20s.wav')} />
      {f < S[3] && <Shots12 />}
      {f >= S[3] && f < S[4] && <Shot3 />}
      {f >= S[4] && f < S[5] && <Shot4 />}
      {f >= S[5] && f < S[6] && <Shot5 />}
      {f >= S[6] && f < S[7] && <Shot6 />}
      {f >= S[7] && f < S[8] && <Corridor from={S[7]} len={S[8] - S[7]} zTo={1.14} steps={T.steps} />}
      {f >= S[8] && f < S[9] && <Shot8 />}
      {f >= S[9] && <Shot9 />}
      <Vignette strength={0.55} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
