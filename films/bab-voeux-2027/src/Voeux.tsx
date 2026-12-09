/* Reel vœux 2027 + annonce du gala (1080×1920, 60 i/s, 15 s). Minutage : data/timeline.json (partagé avec la bande-son). */
import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Frame, Plate, punch, push, shake } from './components/Camera';
import { ChalkBurst, Confetti, Glow, Motes, Smoke, Sweat } from './components/Particles';
import { Emoji, head, Slam, Soft } from './components/Slam';
import { Grain, Vignette } from './components/Atmosphere';
import { C, COPY, CUE, FLIP, FONT, SHOT, TL } from './theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const poly = (pts: number[][], dx = 0, dy = 0) => `polygon(${pts.map(([x, y]) => `${x + dx}px ${y + dy}px`).join(', ')})`;

/** Ressort amorti (0 → 1, léger dépassement) : le panneau se plaque et vibre un instant. */
const springX = (t: number, hz = 2.6, zeta = 0.55) => {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * hz;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

// ---------------------------------------------------------------- PLANS 1-2 : le panneau ROUND 2026 se retourne en 2027
const FLIP_START = CUE.flip - 7; // le panneau bascule pendant la montée et passe par la tranche sur le temps fort
const FLIP_SWAP = CUE.flip - 0.5;
const B_OFFSET = [17, -3]; // le panneau de l'image 2 recalé sur celui de l'image 1

const signAngle = (f: number) => {
  if (f < FLIP_START) return { side: 'A' as const, a: 0 };
  if (f < FLIP_SWAP) {
    const u = (f - FLIP_START) / (FLIP_SWAP - FLIP_START);
    return { side: 'A' as const, a: 90 * u * u };
  }
  return { side: 'B' as const, a: -90 * (1 - springX((f - FLIP_SWAP) / TL.fps)) };
};

const SignFlip: React.FC = () => {
  const f = useCurrentFrame();
  if (f < FLIP_START) return <Plate src="img/p1.jpg" />;
  const { side, a } = signAngle(f);
  const prev = signAngle(f - 1).a;
  const vel = side === signAngle(f - 1).side ? Math.abs(a - prev) : 20;
  const d = side === 'A' ? FLIP.p1 : FLIP.p2;
  const [ox, oy] = side === 'A' ? [0, 0] : B_OFFSET;
  const shade = 0.5 + 0.5 * Math.abs(Math.cos((a * Math.PI) / 180));
  return (
    <>
      {/* derrière : le décor sans panneau (le nouveau panneau, découpé selon le contour de l'ancien, le recouvre exactement) */}
      <Plate src="img/p1c.jpg" />
      <div style={{ position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: `${d.pivot[0] + ox}px ${d.pivot[1] + oy}px` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={`vb${f}`} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation={`1 ${Math.min(28, vel * 1.1)}`} />
          </filter>
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${d.pivot[0] + ox}px ${d.pivot[1] + oy}px`,
            transform: `rotateX(${a}deg)`,
          }}
        >
          <Plate
            src={side === 'A' ? 'img/p1.jpg' : 'img/p2.jpg'}
            style={{
              clipPath: poly(FLIP.p1.poly, -ox, -oy),
              transform: `translate(${ox}px, ${oy}px)`,
              filter: `${vel > 1 ? `url(#vb${f}) ` : ''}brightness(${shade})`,
            }}
          />
        </div>
      </div>
    </>
  );
};

export const Shots12: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shake(f, [CUE.flip], 16, 8);
  const z = push(f, SHOT[3], 1.05, 1.15) + punch(f, [CUE.flip], 0.05, 8);
  // allumage : noir, la lampe grésille sur la cloche, puis la salle apparaît
  const dark = f < 3 ? 1 : f < 6 ? 0.4 : f < 8 ? 0.85 : interpolate(f, [8, 26], [0.35, 0], clamp);
  const flash = f >= CUE.flip ? 0.35 * Math.exp(-(f - CUE.flip) / 4) : 0;
  return (
    <>
      <Frame cam={{ z, fx: 830, fy: 1090, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <SignFlip />
        <Motes box={[520, 0, 620, 820]} count={60} seed="beam1" size={6} drift={0.35} opacity={0.55} />
      </Frame>
      <Smoke opacity={0.2} speed={0.8} />
      <Confetti at={CUE.flip} count={160} />
      <AbsoluteFill style={{ backgroundColor: '#FFE7CC', opacity: flash, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: dark }} />
    </>
  );
};

// ---------------------------------------------------------------- PLAN 3 : bandes blanches, craie — « BONNE »
export const Shot3: React.FC = () => {
  const f = useCurrentFrame();
  const l = f - SHOT[3];
  const sh = shake(f, [CUE.bonne], 12, 6);
  const z = push(l, 120, 1.07, 1.17) + punch(f, [CUE.bonne], 0.04, 6);
  return (
    <>
      <Frame cam={{ z, fx: 900, fy: 1600, dx: sh.x, dy: sh.y, rot: -0.5 + l * 0.007 + sh.r }}>
        <Plate src="img/p3.jpg" />
        <ChalkBurst at={CUE.bonne} x={900} y={1640} dir={-90} spread={260} count={70} power={0.55} seed="ch3" />
        <Motes box={[0, 0, 1620, 2880]} count={110} seed="chalk3" size={7} drift={0.7} color="rgba(240,236,228,1)" opacity={0.6} />
      </Frame>
      <Smoke opacity={0.12} />
      <Slam at={CUE.bonne} top={330}>
        <div style={head(330)}>{COPY.bonne}</div>
      </Slam>
    </>
  );
};

// ---------------------------------------------------------------- PLAN 4 : coup dans le sac, explosion de craie — « ANNÉE »
export const Shot4: React.FC = () => {
  const f = useCurrentFrame();
  const l = f - SHOT[4];
  const sh = shake(f, [CUE.annee], 28, 9);
  // l'impact recule la caméra d'un coup, puis elle repart doucement vers le boxeur
  const z = 1.05 + 0.07 * Math.exp(-l / 5) + 0.04 * (l / 120);
  return (
    <>
      <Frame cam={{ z, fx: 1050, fy: 1400, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <Plate src="img/p4.jpg" />
        <Motes box={[850, 0, 770, 1300]} count={70} seed="win4" size={6} drift={0.3} opacity={0.55} />
        <ChalkBurst at={CUE.annee} x={1285} y={1475} dir={195} spread={150} count={180} power={1.25} seed="ch4" />
        <Sweat at={CUE.annee} x={560} y={1180} dir={-20} count={18} />
      </Frame>
      <Smoke opacity={0.16} />
      <Slam at={CUE.annee} top={262}>
        <div style={head(320)}>{COPY.annee}</div>
      </Slam>
    </>
  );
};

// ---------------------------------------------------------------- PLAN 5 : pattes d'ours avec le coach — « 2027 🥊 »
export const Shot5: React.FC = () => {
  const f = useCurrentFrame();
  const l = f - SHOT[5];
  const sh = shake(f, CUE.padHits, 9, 5);
  const z = push(l, 120, 1.05, 1.1) + punch(f, CUE.padHits, 0.035, 5);
  // néons qui grésillent
  const flicker = [489, 490, 531, 532, 534, 578].includes(f) ? 0.28 : 0.03 * Math.sin(f * 2.7);
  return (
    <>
      <Frame cam={{ z, fx: 1050, fy: 1200, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <Plate src="img/p5.jpg" />
        <Motes box={[0, 0, 1620, 1500]} count={50} seed="gym5" size={5} drift={0.4} opacity={0.4} />
      </Frame>
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: Math.max(0, flicker) }} />
      <Slam at={CUE.an2027} top={290}>
        <div style={head(310, C.orange)}>
          {COPY.an2027}
          <Emoji>{COPY.an2027Emoji}</Emoji>
        </div>
      </Slam>
    </>
  );
};

// ---------------------------------------------------------------- PLAN 6 : flash, ring vide — « Et cette année… » / « LE GALA ARRIVE »
export const Shot6: React.FC = () => {
  const f = useCurrentFrame();
  const l = f - SHOT[6];
  const sh = shake(f, [CUE.gala], 18, 8);
  const z = push(l, 120, 1.04, 1.12) + punch(f, [CUE.gala], 0.045, 7);
  const flash = Math.exp(-l / 5);
  const lamp = l < 14 ? [0, 0, 0.55, 0.1, 0.4, 0, 0, 0.3, 0, 0, 0, 0.15, 0, 0][l] : 0; // la lampe se stabilise
  const boost = f >= CUE.gala ? 0.22 * Math.exp(-(f - CUE.gala) / 14) : 0;
  return (
    <>
      <Frame cam={{ z, fx: 810, fy: 1750, dx: sh.x, dy: sh.y, rot: sh.r }}>
        <Plate src="img/p6.jpg" style={{ filter: `brightness(${1 + boost})` }} />
        <Motes box={[480, 300, 660, 1700]} count={80} seed="beam6" size={6} drift={0.3} opacity={0.6} />
      </Frame>
      <Smoke opacity={0.3} speed={0.7} />
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: lamp }} />
      <Soft at={CUE.teaser} out={CUE.gala - 10} top={556} style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: 78, color: C.white, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
        {COPY.teaser}
      </Soft>
      <Slam at={CUE.gala} top={470} ghost={C.white}>
        <div style={head(250, C.orange)}>{COPY.gala[0]}</div>
        <div style={head(250, C.orange)}>{COPY.gala[1]}</div>
      </Slam>
      <AbsoluteFill style={{ backgroundColor: '#FFF6EA', opacity: flash }} />
    </>
  );
};

// ---------------------------------------------------------------- PLAN 7 : couloir, silhouette à contre-jour — final
/** Le couloir : poussée vers la lumière, balancement de marche, lueur orange qui palpite. */
export const Corridor: React.FC<{ from: number; len: number; zTo?: number; hits?: number[]; flareAt?: number; steps?: number[] }> = ({
  from, len, zTo = 1.2, hits = [], flareAt, steps,
}) => {
  const f = useCurrentFrame();
  const l = f - from;
  const sh = shake(f, hits, 12, 7);
  const step = steps ? shake(f, steps, 3, 4) : { x: 0, y: 0, r: 0 };
  const z = push(l, len, 1.04, zTo) + punch(f, hits.slice(0, 1), 0.03, 7);
  const bob = 5 * Math.sin((2 * Math.PI * l) / 30); // la marche : deux pas par seconde
  const roll = 0.3 * Math.sin((2 * Math.PI * l) / 60);
  const pulse = 0.28 + 0.08 * Math.sin(l * 0.21) + 0.05 * Math.sin(l * 0.83) + (flareAt !== undefined && f >= flareAt ? 0.25 * Math.exp(-(f - flareAt) / 12) : 0);
  return (
    <>
      <Frame cam={{ z, fx: 845, fy: 1150, dx: sh.x + step.x, dy: bob + sh.y + step.y, rot: roll + sh.r }}>
        <Plate src="img/p7.jpg" />
        {/* la lumière déborde autour de la silhouette, sans éclaircir le boxeur lui-même */}
        <Glow x={560} y={1120} r={300} opacity={pulse} />
        <Glow x={1130} y={1120} r={300} opacity={pulse} />
        <Motes box={[500, 700, 700, 1000]} count={50} seed="door7" size={6} drift={0.5} opacity={0.6} color="rgba(255,190,120,1)" />
      </Frame>
      <Smoke opacity={0.16} speed={1.2} tint="sepia(1) saturate(2) hue-rotate(-12deg)" />
    </>
  );
};

/** Carton final : « ON SE RETROUVE EN 2027 🔥 », club, « Infos à venir », fondu au noir. */
export const FinalCard: React.FC<{ final: number; club: number; infos: number; total: number }> = ({ final, club, infos, total }) => {
  const f = useCurrentFrame();
  const shade = interpolate(f, [club - 12, club + 10], [0, 1], clamp);
  const fade = interpolate(f, [total - 22, total - 1], [0, 1], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.78) 82%, rgba(0,0,0,0.85) 100%)', opacity: shade }} />
      <Slam at={final} top={236} drift={0.025}>
        <div style={head(140)}>{COPY.final[0]}</div>
        <div style={{ ...head(190, C.orange), marginTop: 26 }}>
          {COPY.final[1]}
          <Emoji>{COPY.finalEmoji}</Emoji>
        </div>
      </Slam>
      <Soft at={club} top={1340} style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 54, color: C.white, textTransform: 'uppercase', textShadow: '0 3px 18px rgba(0,0,0,0.8)' }}>
        {COPY.club}
      </Soft>
      <Soft at={infos} top={1422} style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 38, color: C.orange, textTransform: 'uppercase' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, letterSpacing: '0.3em' }}>
          <span style={{ width: 60, height: 3, backgroundColor: C.orange }} />
          {COPY.infos}
          <span style={{ width: 60, height: 3, backgroundColor: C.orange }} />
        </span>
      </Soft>
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: fade }} />
    </>
  );
};

const Shot7: React.FC = () => (
  <>
    <Corridor from={SHOT[7]} len={180} hits={[CUE.final, CUE.endBell]} flareAt={CUE.endBell} />
    <FinalCard final={CUE.final} club={CUE.club} infos={CUE.infos} total={TL.total} />
  </>
);

export const Voeux: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('audio/voeux-2027.wav')} />
      {f < SHOT[3] && <Shots12 />}
      {f >= SHOT[3] && f < SHOT[4] && <Shot3 />}
      {f >= SHOT[4] && f < SHOT[5] && <Shot4 />}
      {f >= SHOT[5] && f < SHOT[6] && <Shot5 />}
      {f >= SHOT[6] && f < SHOT[7] && <Shot6 />}
      {f >= SHOT[7] && <Shot7 />}
      <Vignette strength={0.55} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
