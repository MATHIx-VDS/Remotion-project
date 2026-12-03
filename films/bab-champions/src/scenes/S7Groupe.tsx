import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Photo } from '../components/Photo';
import { Label, Rule } from '../components/Graphics';
import { C, EXIT, EXPO_OUT, FONT, FORMAT, Fmt, SPRING, T, TRACK } from '../theme';

const QUOTE = "C'est dans cet esprit de partage et d'ouverture que la Boxe Académie Brive continue de grandir.";

/** 17 – 21 s · Photo de groupe aux ceintures, panoramique lent gauche → droite, citation du président mot par mot. */
export const S7Groupe: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = T.end - T.groupe;
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { label: 248, box: { x: 0, y: 300, w: 1080, h: 800 }, w: 1018, rule: 1150, q: 1178, qs: 40, sig: 1372 }
    : { label: 100, box: { x: 0, y: 150, w: 1080, h: 560 }, w: 1454, rule: 760, q: 786, qs: 36, sig: 966 };
  const words = ['«', ...QUOTE.split(' '), '»'];
  const q = EXPO_OUT(Math.min(1, Math.max(0, (f - out) / 8)));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Photo k="groupe" box={L.box} from={{ cx: L.w / 2, cy: 377, w: L.w }} to={{ cx: 2048 - L.w / 2, cy: 377, w: L.w }} dur={dur} pan="smooth" vignette={0.4} />
      <Rule x={F.side} y={L.label - 14} w={64} start={4} exit={out} />
      <Label text="28.11.2026 — Boxe Académie Brive" x={F.side} y={L.label} start={5} exit={out} />
      <Rule x={F.side} y={L.rule} w={64} start={14} exit={out} />
      <div style={{
        position: 'absolute', left: F.side, top: L.q, width: F.w - 2 * F.side, fontFamily: FONT.text, fontWeight: 500,
        fontSize: L.qs, lineHeight: 1.36, letterSpacing: TRACK, textTransform: 'uppercase', color: C.white,
        transform: `translateY(${-q * 30}px)`, opacity: 1 - q,
      }}>
        {words.map((w, i) => {
          const p = spring({ frame: f - 18 - i * 3, fps, config: SPRING });
          const guill = w === '«' || w === '»';
          return (
            <span key={i} style={{ display: 'inline-block', marginRight: '0.32em', opacity: p, transform: `translateY(${(1 - p) * 0.5}em)`, color: guill ? C.orange : C.white }}>
              {w}
            </span>
          );
        })}
      </div>
      <Label text="— Christian Serre, président" x={F.side} y={L.sig} size={26} start={18 + words.length * 3 + 4} exit={out} />
    </AbsoluteFill>
  );
};
