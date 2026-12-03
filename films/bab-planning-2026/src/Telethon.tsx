/* Vidéo 2 · Téléthon 2026 (17,8 s) : ton chaleureux, fond dégradé chaud, typographie seule + icônes au trait.
   Textes : data/planning.ts (TELETHON). Aucun logo officiel, aucun clipart. */
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import './fonts';
import { TELETHON } from '../data/planning';
import { Grain, Vignette } from './components/Atmosphere';
import { LineIcon } from './components/Icons';
import { Rule, MaskText } from './components/Text';
import { WarmBackground } from './components/Warm';
import { C, EXPO_OUT, FONT, SPRING, TT, rgba } from './theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CENTER = { align: 'center' as const };

/** Léger push-in continu de la scène (caméra « qui respire »). */
const Push: React.FC<{ dur: number; dy?: number; children: React.ReactNode }> = ({ dur, dy = 0, children }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [1, 1.035]);
  // dy : recentre verticalement le bloc dans la zone utile (220 → 1540)
  return <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${s})`, transformOrigin: '50% 45%' }}>{children}</AbsoluteFill>;
};

/** Pastille (DON LIBRE, horaires…) qui monte en douceur. */
const Pill: React.FC<{ y: number; start: number; exit?: number; filled?: boolean; size?: number; children: React.ReactNode }> = ({ y, start, exit, filled, size = 64, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - start, fps, config: SPRING });
  const q = exit === undefined ? 0 : EXPO_OUT(interpolate(f, [exit, exit + 14], [0, 1], clamp));
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: p * (1 - q), transform: `translateY(${(1 - p) * 30 - q * 24}px) scale(${0.96 + 0.04 * p})` }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 22, padding: `${size * 0.22}px ${size * 0.55}px ${size * 0.18}px`, borderRadius: 999,
        background: filled ? C.orange : rgba('#000000', 0.18), border: `2px solid ${filled ? C.orange : rgba(C.orange, 0.85)}`,
        color: filled ? '#1A0D07' : C.white, fontFamily: FONT.title, fontWeight: 700, fontSize: size, letterSpacing: '0.04em', lineHeight: 1,
        boxShadow: filled ? `0 18px 50px ${rgba(C.orange, 0.38)}` : '0 14px 40px rgba(0,0,0,0.25)',
      }}>
        {children}
      </div>
    </div>
  );
};

const Mobilise: React.FC = () => (
  <Push dur={TT.cause - TT.mobilise} dy={90}>
    <Rule x={500} y={600} w={80} start={0} exit={112} center />
    <MaskText {...CENTER} segs={[{ text: TELETHON.mobilise[0] }]} y={680} size={104} start={2} exit={114} stagger={1} />
    <MaskText {...CENTER} segs={[{ text: TELETHON.mobilise[1], color: C.orange }]} y={810} size={170} start={8} exit={114} stagger={1} />
  </Push>
);

const Cause: React.FC = () => {
  // « POUR LE TÉLÉTHON. » sur deux lignes : on coupe avant le dernier mot
  const words = TELETHON.cause.split(' ');
  const last = words.pop()!;
  return (
    <Push dur={TT.sale - TT.cause} dy={110}>
      <LineIcon name="heart" y={440} size={130} start={0} exit={112} beat />
      <MaskText {...CENTER} segs={[{ text: words.join(' ') }]} y={660} size={200} start={4} exit={114} stagger={1.5} />
      <MaskText {...CENTER} segs={[{ text: last, color: C.orange }]} y={880} size={200} start={10} exit={114} stagger={1.5} />
    </Push>
  );
};

const Sale: React.FC = () => {
  const [a, ...b] = TELETHON.what.split(' ');
  // « VENTE DE » / « GÂTEAUX »
  const l1 = [a, ...b.slice(0, -1)].join(' ');
  const l2 = b[b.length - 1];
  return (
    <Push dur={TT.date - TT.sale} dy={90}>
      <LineIcon name="tag" y={400} size={110} start={0} exit={132} />
      <MaskText {...CENTER} segs={[{ text: l1 }]} y={590} size={200} start={4} exit={134} stagger={1.5} />
      <MaskText {...CENTER} segs={[{ text: l2, color: C.orange }]} y={810} size={200} start={10} exit={134} stagger={1.5} />
      <Pill y={1090} start={36} exit={132} filled>{TELETHON.price}</Pill>
    </Push>
  );
};

const DateScene: React.FC = () => {
  const [day, ...rest] = TELETHON.date.split(' ');
  return (
    <Push dur={TT.place - TT.date} dy={100}>
      <LineIcon name="calendar" y={380} size={104} start={0} exit={142} />
      <MaskText {...CENTER} segs={[{ text: day }]} y={550} size={230} start={4} exit={144} stagger={1.5} />
      <MaskText {...CENTER} segs={[{ text: rest.join(' '), color: C.orange }]} y={810} size={165} start={10} exit={144} stagger={1.5} />
      <Pill y={1060} start={32} exit={142} size={78}>
        <svg viewBox="0 0 24 24" width={64} height={64} fill="none" stroke={C.orange} strokeWidth={1.6} strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.4 2.1" /></svg>
        <span>{TELETHON.hours}</span>
      </Pill>
    </Push>
  );
};

const Place: React.FC = () => (
  <Push dur={TT.bakers - TT.place} dy={160}>
    <LineIcon name="pin" y={420} size={116} start={0} exit={122} />
    <MaskText {...CENTER} segs={[{ text: TELETHON.where[0] }]} y={620} size={190} start={4} exit={124} stagger={1.5} />
    <MaskText {...CENTER} segs={[{ text: TELETHON.where[1], color: C.orange }]} y={860} size={92} weight={600} tracking="0.03em" start={14} exit={124} stagger={1} />
  </Push>
);

/** « Dépose tes gâteaux sucrés ou salés dès 9h30. » : mots qui montent un à un, l'heure en orange. */
const Bakers: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = TT.thanks - TT.bakers - 16;
  const q = EXPO_OUT(interpolate(f, [exit, exit + 14], [0, 1], clamp));
  const words = TELETHON.bakers[1].split(' ');
  return (
    <Push dur={TT.thanks - TT.bakers} dy={160}>
      <LineIcon name="whisk" y={380} size={112} start={0} exit={exit - 2} />
      <MaskText {...CENTER} segs={[{ text: TELETHON.bakers[0] }]} y={590} size={140} start={4} exit={exit} stagger={1.5} />
      <div style={{
        position: 'absolute', left: 100, width: 880, top: 820, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 600, fontSize: 56,
        lineHeight: 1.32, color: C.white, opacity: 1 - q, transform: `translateY(${-q * 24}px)`,
      }}>
        {words.map((w, i) => {
          const p = spring({ frame: f - 30 - i * 2.5, fps, config: SPRING });
          const hot = /\d+h\d*/i.test(w);
          return (
            <span key={i} style={{ display: 'inline-block', marginRight: '0.26em', opacity: p, transform: `translateY(${(1 - p) * 0.6}em)`, color: hot ? C.orange : C.white, fontWeight: hot ? 700 : 600 }}>
              {w}
            </span>
          );
        })}
      </div>
    </Push>
  );
};

const Thanks: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const club = spring({ frame: f - 50, fps, config: SPRING });
  const [b, a, c] = TELETHON.club.split(' ');
  return (
    <Push dur={TT.total - TT.thanks} dy={120}>
      <LineIcon name="heart" y={400} size={120} start={0} beat />
      <MaskText {...CENTER} segs={[{ text: TELETHON.thanks[0] }]} y={590} size={165} start={4} stagger={1.5} />
      <MaskText {...CENTER} segs={[{ text: TELETHON.thanks[1], color: C.orange }]} y={800} size={112} start={12} stagger={1} />
      <Rule x={500} y={990} w={80} start={44} center />
      <div style={{
        position: 'absolute', left: 0, width: 1080, top: 1030, textAlign: 'center', fontFamily: FONT.title, fontWeight: 600, fontSize: 56,
        letterSpacing: '0.06em', color: C.white, opacity: club, transform: `translateY(${(1 - club) * 24}px)`,
      }}>
        {b} <span style={{ color: C.orange }}>{a}</span> {c}
      </div>
    </Push>
  );
};

export const Telethon: React.FC = () => {
  const seq = (from: number, to: number, el: React.ReactNode) => <Sequence from={from} durationInFrames={to - from}>{el}</Sequence>;
  return (
    <AbsoluteFill style={{ background: C.warm }}>
      <WarmBackground />
      {seq(TT.mobilise, TT.cause, <Mobilise />)}
      {seq(TT.cause, TT.sale, <Cause />)}
      {seq(TT.sale, TT.date, <Sale />)}
      {seq(TT.date, TT.place, <DateScene />)}
      {seq(TT.place, TT.bakers, <Place />)}
      {seq(TT.bakers, TT.thanks, <Bakers />)}
      {seq(TT.thanks, TT.total, <Thanks />)}
      <Vignette strength={0.5} />
      <Grain opacity={0.045} />
    </AbsoluteFill>
  );
};
