/* Ambiance de Noël, en formes simples dessinées (pas de clipart) :
   guirlandes lumineuses, halos de lumière (bokeh), flocons, neige au sol, étincelles, nœud cadeau, étiquette prix. */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, XMAS, rgba } from '../theme';

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 24634.6345;
  return x - Math.floor(x);
};

// ---------- Guirlandes lumineuses (en haut de l'écran, hors zone utile) ----------
const BULBS = [XMAS.gold, XMAS.red, XMAS.green, C.orange, XMAS.snow];

const Strand: React.FC<{ y: number; sag: number; count: number; phase: number; scale?: number }> = ({ y, sag, count, phase, scale = 1 }) => {
  const f = useCurrentFrame();
  const s = sag + Math.sin(f / 85 + phase) * 7; // la guirlande se balance doucement
  const P0 = { x: -60, y }, P1 = { x: 540, y: y + 2 * s }, P2 = { x: 1140, y: y - 10 };
  const at = (t: number) => ({
    x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x,
    y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y,
    a: Math.atan2(2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y), 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x)),
  });
  return (
    <svg width={1080} height={420} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path d={`M${P0.x},${P0.y} Q${P1.x},${P1.y} ${P2.x},${P2.y}`} fill="none" stroke="#2B2523" strokeWidth={3 * scale} />
      {Array.from({ length: count }, (_, i) => {
        const p = at((i + 0.5) / count);
        const color = BULBS[(i + Math.round(phase * 3)) % BULBS.length];
        // scintillement propre à chaque ampoule + une vague qui parcourt la guirlande
        const tw = 0.5 + 0.5 * Math.sin(f * 0.11 + i * 2.39 + phase * 5);
        const chase = Math.max(0, Math.sin(f * 0.07 - i * 0.55 + phase)) ** 10;
        const b = Math.min(1, 0.45 + 0.4 * tw * tw + 0.5 * chase);
        const rot = (p.a * 180) / Math.PI + Math.sin(f / 50 + i) * 6;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${rot}) scale(${scale})`}>
            <circle cx={0} cy={24} r={46} fill={`url(#glow-${i % BULBS.length})`} opacity={b * 0.9} />
            <rect x={-5} y={-2} width={10} height={10} rx={2} fill="#3A3330" />
            <ellipse cx={0} cy={21} rx={8.5} ry={13} fill={color} opacity={0.55 + 0.45 * b} />
            <ellipse cx={-2.5} cy={16} rx={2.6} ry={5} fill="#FFFFFF" opacity={0.55 * b} />
          </g>
        );
      })}
      <defs>
        {BULBS.map((c, k) => (
          <radialGradient key={k} id={`glow-${k}`}>
            <stop offset="0%" stopColor={c} stopOpacity={0.75} />
            <stop offset="35%" stopColor={c} stopOpacity={0.25} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
    </svg>
  );
};

export const FairyLights: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
    <Strand y={-20} sag={70} count={13} phase={1.3} scale={0.85} />
    <Strand y={20} sag={95} count={15} phase={0} />
  </AbsoluteFill>
);

// ---------- Halos de lumière flous (bokeh) ----------
const BOKEH = Array.from({ length: 16 }, (_, i) => ({
  x: rand(i) * 1080,
  y: rand(i + 50) * 1920,
  r: 40 + rand(i + 80) * 80,
  c: [XMAS.gold, XMAS.red, C.orange, XMAS.green, XMAS.gold][i % 5],
  a: 0.1 + rand(i + 120) * 0.12,
  ph: rand(i + 160) * 6.28,
}));

export const Bokeh: React.FC<{ scroll?: number }> = ({ scroll = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {BOKEH.map((b, i) => {
        const y = ((((b.y - scroll * 0.18 - f * 0.15) % 2100) + 2100) % 2100) - 90;
        const x = b.x + Math.sin(f / 160 + b.ph) * 24;
        const a = b.a * (0.65 + 0.35 * Math.sin(f / 40 + b.ph));
        return (
          <div key={i} style={{
            position: 'absolute', left: x - b.r, top: y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: '50%',
            background: `radial-gradient(circle, ${rgba(b.c, a)} 0%, ${rgba(b.c, a * 0.8)} 45%, ${rgba(b.c, 0)} 70%)`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Flocons dessinés (six branches) ----------
const Flake: React.FC<{ size: number; stroke?: number }> = ({ size, stroke = 1.6 }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" style={{ overflow: 'visible' }}>
    <g stroke={XMAS.snow} strokeWidth={stroke * (24 / size) * 0.9} strokeLinecap="round" fill="none">
      {[0, 60, 120].map((r) => <line key={r} x1={0} y1={-11} x2={0} y2={11} transform={`rotate(${r})`} />)}
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path key={r} d="M-3.2,-9.5 L0,-6.3 L3.2,-9.5" transform={`rotate(${r})`} />
      ))}
    </g>
  </svg>
);

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  x: rand(i + 300) * 1080,
  y: rand(i + 340) * 1920,
  s: 22 + rand(i + 380) * 30,
  v: 0.7 + rand(i + 420) * 0.7,
  rot: (rand(i + 460) - 0.5) * 1.2,
  a: 0.35 + rand(i + 500) * 0.35,
}));

export const Snowflakes: React.FC<{ scroll?: number }> = ({ scroll = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {FLAKES.map((k, i) => {
        const y = ((((k.y + f * k.v - scroll * 0.45) % 2000) + 2000) % 2000) - 60;
        const x = k.x + Math.sin(f / 60 + i) * 22;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: k.a, transform: `rotate(${f * k.rot}deg)`, filter: `drop-shadow(0 0 6px ${rgba(XMAS.snow, 0.5)})` }}>
            <Flake size={k.s} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Neige au sol (bas de l'écran, sous la zone utile) ----------
export const Snowdrift: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="drift-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9DCD6" stopOpacity={0.55} />
            <stop offset="1" stopColor="#B9AAA4" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="drift-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="0.35" stopColor={XMAS.snow} stopOpacity={0.97} />
            <stop offset="1" stopColor="#DCCFC9" stopOpacity={0.92} />
          </linearGradient>
          <filter id="drift-soft"><feGaussianBlur stdDeviation="2" /></filter>
        </defs>
        <path d="M0,1760 C150,1715 300,1745 430,1730 C600,1710 720,1760 860,1735 C960,1718 1030,1730 1080,1722 L1080,1920 L0,1920 Z" fill="url(#drift-back)" filter="url(#drift-soft)" />
        <path d="M0,1806 C90,1768 210,1770 330,1792 C450,1812 540,1764 680,1772 C800,1780 880,1808 960,1786 C1010,1772 1050,1770 1080,1778 L1080,1920 L0,1920 Z" fill="url(#drift-front)" filter="url(#drift-soft)" />
        <path d="M0,1806 C90,1768 210,1770 330,1792 C450,1812 540,1764 680,1772 C800,1780 880,1808 960,1786 C1010,1772 1050,1770 1080,1778" fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={3} filter="url(#drift-soft)" />
        {/* reflets qui scintillent sur la neige */}
        {Array.from({ length: 12 }, (_, i) => {
          const x = 40 + rand(i + 700) * 1000;
          const y = 1820 + rand(i + 740) * 80;
          const t = Math.max(0, Math.sin(f * 0.08 + i * 1.9)) ** 12;
          return <circle key={i} cx={x} cy={y} r={1.5 + 2.5 * t} fill="#FFFFFF" opacity={0.3 + 0.7 * t} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Étincelle dorée à quatre branches ----------
export const Sparkle: React.FC<{ x: number; y: number; size: number; delay?: number; period?: number; color?: string }> = ({
  x, y, size, delay = 0, period = 70, color = XMAS.gold,
}) => {
  const f = useCurrentFrame();
  const t = ((f - delay) % period + period) % period / period;
  const s = f < delay ? 0 : Math.sin(Math.PI * Math.min(1, t * 1.6)) ** 2; // pétille, puis se repose
  return (
    <svg width={size} height={size} viewBox="-1 -1 2 2" style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', pointerEvents: 'none',
      transform: `scale(${s}) rotate(${t * 90}deg)`, filter: `drop-shadow(0 0 ${size * 0.25}px ${rgba(color, 0.9)})`,
    }}>
      <path d="M0,-1 C0.08,-0.08 0.08,-0.08 1,0 C0.08,0.08 0.08,0.08 0,1 C-0.08,0.08 -0.08,0.08 -1,0 C-0.08,-0.08 -0.08,-0.08 0,-1 Z" fill={color} />
    </svg>
  );
};

// ---------- Nœud de paquet cadeau ----------
export const Bow: React.FC<{ size?: number; color?: string; dark?: string; style?: React.CSSProperties }> = ({ size = 92, color = XMAS.red, dark = XMAS.redDark, style }) => {
  const id = `bow-${color.replace('#', '')}`;
  return (
  <svg width={size} height={size * 0.78} viewBox="0 0 100 78" style={{ overflow: 'visible', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.45))', ...style }}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} />
        <stop offset="1" stopColor={dark} />
      </linearGradient>
    </defs>
    {/* rubans qui pendent */}
    <path d="M46,38 L30,74 L38,70 L42,78 L52,40 Z" fill={dark} />
    <path d="M54,38 L70,74 L62,70 L58,78 L48,40 Z" fill={dark} />
    {/* boucles */}
    <path d="M50,34 C34,6 6,4 6,22 C6,40 32,42 50,34 Z" fill={`url(#${id})`} />
    <path d="M50,34 C66,6 94,4 94,22 C94,40 68,42 50,34 Z" fill={`url(#${id})`} />
    <path d="M44,30 C34,18 18,14 14,22" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M56,30 C66,18 82,14 86,22" fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={2.5} strokeLinecap="round" />
    {/* nœud */}
    <rect x={41} y={25} width={18} height={18} rx={6} fill={color} stroke={dark} strokeWidth={2} />
  </svg>
  );
};

// ---------- Prix sur étiquette cadeau (avec sa ficelle) ----------
export const PriceTag: React.FC<{ text: string; size?: number; swing?: number }> = ({ text, size = 76, swing = 0 }) => {
  const f = useCurrentFrame();
  const notch = size * 0.36;
  return (
    <div style={{ position: 'relative', display: 'inline-block', transform: `rotate(${-3 + Math.sin(f / 38 + swing) * 2.2}deg)`, transformOrigin: '0% 50%', filter: 'drop-shadow(0 12px 22px rgba(0,0,0,0.45))' }}>
      <svg width={70} height={60} style={{ position: 'absolute', left: -52, top: size * 0.2, overflow: 'visible' }}>
        <path d="M60,30 C40,10 20,50 0,22" fill="none" stroke={XMAS.gold} strokeWidth={3} strokeLinecap="round" />
      </svg>
      <div style={{
        position: 'relative', padding: `${size * 0.14}px ${size * 0.34}px ${size * 0.1}px ${notch + size * 0.32}px`,
        background: `linear-gradient(180deg, ${C.orange}, #E8470C)`, color: '#1A0D07',
        clipPath: `polygon(${notch}px 0, 100% 0, 100% 100%, ${notch}px 100%, 0 50%)`, borderRadius: 6,
        fontFamily: FONT.title, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: '0.01em',
      }}>
        <span style={{ position: 'absolute', left: notch * 0.62, top: '50%', width: size * 0.16, height: size * 0.16, marginTop: -size * 0.08, borderRadius: '50%', background: C.bg, boxShadow: `inset 0 0 0 2px ${rgba(XMAS.gold, 0.9)}` }} />
        {text}
      </div>
    </div>
  );
};
