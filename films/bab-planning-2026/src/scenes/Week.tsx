/* La planche : apparition en cascade, zoom ×2 jour par jour (cours encadré, accroche, sous-titre),
   puis dézoom sur la semaine complète et « UN COURS POUR TOI. ». Caméra continue + parallax + motion blur. */
import React from 'react';
import { AbsoluteFill, Freeze, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { COPY, HIGHLIGHTS, findCourseIndex } from '../../data/planning';
import { Board, dayBox } from '../components/Board';
import { MaskText } from '../components/Text';
import { C, EXPO_OUT, FONT, H, P, SAFE, W, rgba } from '../theme';

const HOOK = { y: 250, size: 120, line: 128 };
const MOVE = 40; // durée d'un mouvement de caméra (frames, EXPO_OUT)
const SUB_Y = 1432; // sous-titre, en bas de la zone utile
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
// CameraMotionBlur échantillonne l'instant [f + 0,5 ; f + 0,95] (centre f + 0,725 pour 10 échantillons à 180°).
// Hors mouvement, l'image nette est rendue au même instant moyen : pas d'à-coup au passage flou → net.
const BLUR = { samples: 10, shutter: 180 };
const BLUR_LEAD = 1 - (BLUR.shutter / 360) * ((BLUR.samples + 1) / (2 * BLUR.samples));

/** échelle s, point visé du monde (fx, fy) amené au point écran (sx, sy), voile haut (bas de l'accroche) et intensité k des voiles */
type Cam = { s: number; fx: number; fy: number; sx: number; sy: number; veil: number; k: number };

const OVERVIEW: Cam = { s: 1, fx: W / 2, fy: H / 2, sx: W / 2, sy: H / 2, veil: 0, k: 0 };
const ENTRY: Cam = { s: 0.9, fx: W / 2, fy: 880, sx: W / 2, sy: 900, veil: 0, k: 0 };

const hookBottom = (lines: number) => HOOK.y + (lines - 1) * HOOK.line + HOOK.size;

/** Cadre de chaque jour : la colonne du jour remplit la zone libre entre l'accroche et le sous-titre (×2 max). */
const focusOn = (i: number): Cam => {
  const h = HIGHLIGHTS[i];
  const b = dayBox(h.day);
  const hb = hookBottom(h.hook.length);
  const top = hb + 100;
  const bottom = SUB_Y - 50;
  const s = Math.min(2, (W - 2 * SAFE.side) / b.w, (bottom - top) / b.h);
  return { s, fx: b.x + b.w / 2, fy: b.y + b.h / 2, sx: W / 2, sy: (top + bottom) / 2, veil: hb + 30, k: 1 };
};

// cibles de la caméra (frames absolues de la vidéo) : chaque mouvement part un peu avant le jour suivant
const TARGETS: { t: number; cam: Cam }[] = [
  { t: P.board, cam: ENTRY },
  { t: P.days - 20, cam: focusOn(0) },
  ...HIGHLIGHTS.slice(1).map((_, i) => ({ t: P.days + (i + 1) * P.dayLen - 12, cam: focusOn(i + 1) })),
  { t: P.overview - 6, cam: OVERVIEW },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const camAt = (f: number): Cam & { moving: boolean } => {
  let cam = TARGETS[0].cam;
  let moving = false;
  for (let j = 1; j < TARGETS.length; j++) {
    const { t, cam: next } = TARGETS[j];
    if (f < t) break;
    const p = EXPO_OUT(Math.min(1, (f - t) / MOVE));
    if (p < 0.98) moving = true;
    const c = {} as Cam;
    (Object.keys(cam) as (keyof Cam)[]).forEach((key) => { c[key] = lerp(cam[key], next[key], p); });
    cam = c;
  }
  return { ...cam, moving };
};

/** Jour en cours et progression du cadre orange autour du cours mis en avant. */
const highlightAt = (f: number) => {
  const di = Math.floor((f - P.days) / P.dayLen);
  if (di < 0 || di >= HIGHLIGHTS.length) return null;
  const h = HIGHLIGHTS[di];
  const l = f - (P.days + di * P.dayLen);
  const p = interpolate(l, [14, 44, P.dayLen - 24, P.dayLen - 12], [0, 1, 1, 0], clamp);
  return { day: h.day, index: findCourseIndex(h), p };
};

/** La planche filmée (re-rendue par CameraMotionBlur pendant les mouvements). */
const Filmed: React.FC = () => {
  const f = useCurrentFrame() + P.board;
  const c = camAt(f);
  const s = c.s * (1 + 0.012 * Math.sin((f / 600) * Math.PI)); // respiration lente de la caméra
  const tx = c.sx - c.fx * s;
  const ty = c.sy - c.fy * s;
  const g = 60 * (1 + (s - 1) * 0.55); // parallax : la grille de fond suit la caméra à 55 %
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${rgba('#FFFFFF', 0.035)} 1px, transparent 1px), linear-gradient(90deg, ${rgba('#FFFFFF', 0.035)} 1px, transparent 1px)`,
        backgroundSize: `${g}px ${g}px`, backgroundPosition: `${tx * 0.55}px ${ty * 0.55}px`,
      }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <Board appearAt={0} highlight={highlightAt(f)} />
      </div>
    </AbsoluteFill>
  );
};

export const Week: React.FC = () => {
  const local = useCurrentFrame();
  const f = local + P.board;
  const cam = camAt(f);
  const ov = f - P.overview;
  const dim = interpolate(ov, [84, 108, 200, 228], [0, 0.8, 0.8, 1], clamp);
  const [l1, l2] = COPY.overview;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {cam.moving
        ? <CameraMotionBlur samples={BLUR.samples} shutterAngle={BLUR.shutter}><Filmed /></CameraMotionBlur>
        : <Freeze frame={local + BLUR_LEAD}><Filmed /></Freeze>}
      {/* voiles : l'accroche et le sous-titre se posent sur un fond propre pendant le zoom */}
      <AbsoluteFill style={{ opacity: cam.k, background: `linear-gradient(180deg, ${rgba(C.bg, 0.97)} 0px, ${rgba(C.bg, 0.97)} ${cam.veil}px, ${rgba(C.bg, 0)} ${cam.veil + 70}px)` }} />
      <AbsoluteFill style={{ opacity: cam.k, background: `linear-gradient(180deg, ${rgba(C.bg, 0)} ${SUB_Y - 50}px, ${rgba(C.bg, 0.97)} ${SUB_Y + 16}px)` }} />
      {HIGHLIGHTS.map((h, i) => (
        <Sequence key={h.day} from={P.days - P.board + i * P.dayLen} durationInFrames={P.dayLen} layout="none">
          <DayText i={i} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: C.bg, opacity: dim }} />
      <Sequence from={P.overview - P.board} layout="none">
        <MaskText segs={[{ text: l1 }]} y={700} size={200} start={88} exit={204} stagger={1.5} />
        <MaskText segs={[{ text: l2, color: C.orange }]} y={920} size={200} start={94} exit={204} stagger={1.5} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Accroche (en haut) + sous-titre « Jour · Cours · heure » (en bas), un seul par jour. */
const DayText: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const h = HIGHLIGHTS[i];
  const exit = P.dayLen - 20;
  const p = EXPO_OUT(interpolate(f, [14, 34], [0, 1], clamp));
  const q = EXPO_OUT(interpolate(f, [exit, exit + 14], [0, 1], clamp));
  const [day, ...rest] = h.subtitle.split(' · ');
  return (
    <>
      {h.hook.map((line, li) => (
        <MaskText key={li} segs={[{ text: line, color: h.hook.length > 1 && li === 0 ? C.orange : C.white }]}
          y={HOOK.y + li * HOOK.line} size={HOOK.size} start={10 + li * 5} exit={exit} stagger={1} />
      ))}
      <div style={{
        position: 'absolute', left: 80, top: SUB_Y, display: 'flex', alignItems: 'center', gap: 16, padding: '15px 26px 15px 20px',
        background: rgba(C.bg2, 0.92), border: `1px solid ${C.cardLine}`, borderRadius: 12, boxShadow: '0 16px 44px rgba(0,0,0,0.55)',
        fontFamily: FONT.ui, fontWeight: 600, fontSize: 31, color: C.white, whiteSpace: 'nowrap',
        opacity: p * (1 - q), transform: `translateY(${(1 - p) * 26 - q * 18}px)`,
      }}>
        <span style={{ width: 4, height: 34, borderRadius: 2, background: C.orange }} />
        <span>{day}</span>
        {rest.map((r, k) => (
          <React.Fragment key={k}>
            <span style={{ color: C.orange }}>·</span>
            <span style={{ fontWeight: k === rest.length - 1 ? 700 : 600, fontVariantNumeric: 'tabular-nums' }}>{r}</span>
          </React.Fragment>
        ))}
      </div>
    </>
  );
};
