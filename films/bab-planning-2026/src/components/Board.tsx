/* La planche de la semaine : deux colonnes, 7 jours, toutes les cartes de cours, générée depuis data/planning.ts.
   À l'échelle 1 elle tient dans la zone utile du Reel et reste lisible en pause. */
import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COPY, Course, Day, DayKey, SEASON, WEEK } from '../../data/planning';
import { BOARD, C, EXPO_OUT, FONT, SPRING, rgba } from '../theme';

export type CardBox = { x: number; y: number; w: number; h: number; course: Course };
export type DayBox = { day: Day; x: number; y: number; w: number; h: number; cards: CardBox[] };

/** Position de chaque jour et de chaque carte, calculée depuis les données. */
export const layoutBoard = (): DayBox[] => {
  const out: DayBox[] = [];
  BOARD.split.forEach((keys, ci) => {
    let y = BOARD.gridTop;
    keys.forEach((k) => {
      const day = WEEK.find((d) => d.key === k)!;
      const x = BOARD.cols[ci];
      const cards = day.courses.map((course, i) => ({ x, y: y + BOARD.dayHead + i * BOARD.row, w: BOARD.colW, h: BOARD.cardH, course }));
      const h = BOARD.dayHead + day.courses.length * BOARD.row;
      out.push({ day, x, y, w: BOARD.colW, h, cards });
      y += h + BOARD.dayGap;
    });
  });
  return out;
};
export const BOARD_LAYOUT = layoutBoard();
export const dayBox = (k: DayKey) => BOARD_LAYOUT.find((d) => d.day.key === k)!;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const Card: React.FC<{ c: CardBox; appear: number; hi: number; dim?: number }> = ({ c, appear, hi, dim = 1 }) => {
  const { course } = c;
  const r = 10;
  return (
    <div style={{
      position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: r,
      background: `linear-gradient(180deg, ${rgba('#FFFFFF', 0.045 + hi * 0.03)}, ${rgba('#FFFFFF', 0.02)})`,
      boxShadow: `0 ${6 + hi * 10}px ${18 + hi * 30}px rgba(0,0,0,${0.45 + hi * 0.2}), inset 0 1px 0 rgba(255,255,255,0.06), 0 0 ${hi * 46}px ${rgba(C.orange, 0.28 * hi)}`,
      border: `1px solid ${C.cardLine}`, opacity: appear * dim, transform: `translateY(${(1 - appear) * 18 - hi * 4}px) scale(${1 + hi * 0.015})`,
      fontFamily: FONT.ui, color: C.white,
    }}>
      {/* repère de l'heure, comme sur le site : petit trait orange à gauche */}
      <div style={{ position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2, background: rgba(C.orange, 0.85) }} />
      <div style={{ position: 'absolute', left: 16, top: 8, fontWeight: 700, fontSize: 21, color: C.orange, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.01em' }}>{course.start}</div>
      <div style={{ position: 'absolute', left: 16, top: 32, fontWeight: 500, fontSize: 14, color: C.faint, fontVariantNumeric: 'tabular-nums' }}>{course.end}</div>
      <div style={{ position: 'absolute', left: 92, right: 12, top: course.audience || course.badge ? 7 : 16, fontWeight: 650, fontSize: 20, lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip' }}>{course.name}</div>
      {/* public : seulement s'il est indiqué dans les données (rien d'inventé) */}
      <div style={{ position: 'absolute', left: 92, right: 12, top: 31, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 14.5, color: C.muted, whiteSpace: 'nowrap' }}>
        {course.audience && <span>{course.audience}</span>}
        {course.badge && (
          <span style={{ marginLeft: 'auto', fontWeight: 700, fontSize: 11.5, letterSpacing: '0.12em', color: C.orange, border: `1.5px solid ${rgba(C.orange, 0.8)}`, borderRadius: 4, padding: '1px 6px 0' }}>{course.badge}</span>
        )}
      </div>
      {/* cadre orange du cours mis en avant : se trace autour de la carte */}
      {hi > 0 && (
        <svg width={c.w + 12} height={c.h + 12} style={{ position: 'absolute', left: -6, top: -6, overflow: 'visible' }}>
          <rect x={1.5} y={1.5} width={c.w + 9} height={c.h + 9} rx={r + 5} fill="none" stroke={C.orange} strokeWidth={3}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hi} />
        </svg>
      )}
    </div>
  );
};

/**
 * @param appearAt frame (locale) où les cartes arrivent, en cascade ; undefined = déjà là
 * @param highlight cours encadré : jour, index, et progression 0..1 du cadre
 */
export const Board: React.FC<{
  appearAt?: number;
  highlight?: { day: DayKey; index: number; p: number } | null;
}> = ({ appearAt, highlight }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let order = 0;
  const show = (delay: number) => (appearAt === undefined ? 1 : spring({ frame: f - appearAt - delay, fps, config: SPRING }));
  const head = show(0);
  // pendant le zoom sur un jour, les autres jours s'effacent un peu (le regard va au cours encadré)
  const others = highlight ? 1 - 0.82 * EXPO_OUT(clamp01(highlight.p)) : 1;
  const headOp = head * others;
  return (
    <>
      {/* en-tête de la planche, façon interface du site */}
      <div style={{ position: 'absolute', left: 80, top: BOARD.top, fontFamily: FONT.title, fontWeight: 600, fontSize: 30, letterSpacing: '0.02em', color: C.white, opacity: headOp }}>
        {COPY.club.name[0]} <span style={{ color: C.orange }}>{COPY.club.name[1]}</span> {COPY.club.name[2]}
      </div>
      <div style={{ position: 'absolute', right: 80, top: BOARD.top + 11, fontFamily: FONT.ui, fontWeight: 600, fontSize: 17, letterSpacing: '0.16em', color: C.muted, opacity: headOp }}>
        PLANNING {SEASON}
      </div>
      <div style={{ position: 'absolute', left: 80, top: BOARD.top + 58, width: 920, height: 1, background: C.cardLine, opacity: headOp }} />
      <div style={{ position: 'absolute', left: 80, top: BOARD.top + 57, width: 64, height: 3, background: C.orange, opacity: headOp }} />
      {BOARD_LAYOUT.map((d) => {
        const dh = show(order++ * 0.7);
        const fade = highlight && highlight.day !== d.day.key ? others : 1;
        return (
          <React.Fragment key={d.day.key}>
            <div style={{ position: 'absolute', left: d.x, top: d.y + 8, display: 'flex', alignItems: 'baseline', gap: 12, opacity: dh * fade, transform: `translateY(${(1 - dh) * 14}px)` }}>
              <span style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: 28, letterSpacing: '0.04em', color: C.white, textTransform: 'uppercase' }}>{d.day.label}</span>
              <span style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 14, letterSpacing: '0.1em', color: C.faint, textTransform: 'uppercase' }}>
                {d.day.courses.length} cours
              </span>
            </div>
            {d.cards.map((c, i) => {
              const hi = highlight && highlight.day === d.day.key && highlight.index === i ? EXPO_OUT(clamp01(highlight.p)) : 0;
              return <Card key={i} c={c} appear={show(order++ * 0.7)} hi={hi} dim={fade} />;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};
