/* Panneau du partenaire : son logo sur une plaque (blanche par défaut, ou à la couleur du fond de son logo),
   coins de cadrage orange, reflet qui balaie, lueur derrière. Arrivée « slam » calée sur l'impact. */
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, CUE, FONT, LOGOS, Sponsor, clamp01, easeOut } from '../theme';

const isLight = (hex: string) => {
  const m = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
};

/** Emplacement vide (aucun logo fourni) : il dit clairement ce qu'il faut y mettre. */
const Placeholder: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      position: 'absolute', inset: size * 0.09, border: `${Math.max(2, size * 0.006)}px dashed #B9B2A8`, borderRadius: size * 0.03,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: size * 0.025,
      color: '#8E877D', fontFamily: FONT.body, textAlign: 'center',
    }}
  >
    <div style={{ fontWeight: 800, fontSize: size * 0.075, letterSpacing: '0.06em', lineHeight: 1.1 }}>LOGO<br />DU PARTENAIRE</div>
    <div style={{ fontWeight: 500, fontSize: size * 0.036, letterSpacing: '0.04em' }}>PNG transparent ou SVG</div>
  </div>
);

/** Format de la plaque selon le logo : carrée par défaut, en bandeau pour un logo très large (wordmark). */
export const panelBox = (sp: Sponsor, size: number) => {
  const r = LOGOS[sp.id]?.ratio ?? 1;
  if (r >= 2.2) return { w: size * 1.36, h: size * 0.6 };
  if (r >= 1.5) return { w: size * 1.16, h: size * 0.84 };
  return { w: size, h: size };
};

export const Panel: React.FC<{ f: number; sp: Sponsor; cx: number; cy: number; size: number }> = ({ f, sp, cx, cy, size }) => {
  const info = LOGOS[sp.id];
  const { w, h } = panelBox(sp, size);
  const pad = Math.min(w, h) * (w > h ? 0.2 : 0.12);
  const bg = sp.panneau || info?.panel || '#FFFFFF';
  const light = isLight(bg);
  const t = f - CUE.logo;
  if (t < -8) return null;
  // approche : arrive de loin (grand, flou) en 8 images, accélère jusqu'à l'impact
  const app = clamp01((t + 8) / 8);
  const inScale = t < 0 ? 1 + 0.75 * Math.pow(1 - app, 2) : 1;
  // après l'impact : léger rebond amorti, puis flottement lent
  const settle = t >= 0 ? 1 - 0.045 * Math.exp(-t / 5) * Math.cos(t * 0.55) : 1;
  const float = t > 20 ? Math.sin((f - CUE.logo - 20) * 0.04) * 5 : 0;
  const blur = t < 0 ? 14 * (1 - app) : 0;
  const op = clamp01((t + 8) / 3);

  // reflet : bande diagonale qui traverse la plaque à chaque repère `shine`
  const sh = CUE.shine.map((s) => clamp01((f - s) / 34)).find((x) => x > 0 && x < 1) ?? -1;
  // coins de cadrage : arrivent de l'extérieur juste après l'impact
  const br = easeOut((t - 4) / 16);
  const gap = size * 0.045 + (1 - br) * 60;
  const arm = size * 0.11;
  const th = Math.max(4, size * 0.011);
  const corner = (sx: number, sy: number) => (
    <div
      key={`${sx}${sy}`}
      style={{
        position: 'absolute',
        left: sx < 0 ? -gap - th : undefined, right: sx > 0 ? -gap - th : undefined,
        top: sy < 0 ? -gap - th : undefined, bottom: sy > 0 ? -gap - th : undefined,
        width: arm, height: arm,
        borderLeft: sx < 0 ? `${th}px solid ${C.accent}` : undefined, borderRight: sx > 0 ? `${th}px solid ${C.accent}` : undefined,
        borderTop: sy < 0 ? `${th}px solid ${C.accent}` : undefined, borderBottom: sy > 0 ? `${th}px solid ${C.accent}` : undefined,
        opacity: br, filter: 'drop-shadow(0 0 10px rgba(255,90,31,0.6))',
      }}
    />
  );
  return (
    <div
      style={{
        position: 'absolute', left: cx - w / 2, top: cy - h / 2 + float, width: w, height: h,
        transform: `scale(${inScale * settle})`, opacity: op, filter: blur ? `blur(${blur}px)` : undefined,
      }}
    >
      {/* lueur orange derrière la plaque */}
      <div
        style={{
          position: 'absolute', left: w / 2 - size * 0.95, top: h / 2 - size * 0.95, width: size * 1.9, height: size * 1.9, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(255,110,30,0.42), rgba(255,90,31,0.12) 60%, rgba(255,90,31,0) 100%)',
          mixBlendMode: 'screen', opacity: clamp01(t / 10),
        }}
      />
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: size * 0.05, overflow: 'hidden', backgroundColor: bg,
          boxShadow: `0 ${size * 0.06}px ${size * 0.16}px rgba(0,0,0,0.6), inset 0 0 0 ${light ? 0 : 2}px rgba(255,255,255,0.12)`,
        }}
      >
        {info ? (
          <Img src={staticFile(info.file)} style={{ position: 'absolute', left: pad, top: pad, width: w - 2 * pad, height: h - 2 * pad, objectFit: 'contain' }} />
        ) : (
          <Placeholder size={size} />
        )}
        {/* dégradé discret : la plaque prend la lumière du projecteur par le haut (posé au-dessus du logo,
            pour qu'un logo sur fond plein ne laisse pas voir son rectangle) */}
        <div style={{ position: 'absolute', inset: 0, background: light ? 'linear-gradient(180deg, rgba(255,255,255,0) 55%, rgba(0,0,0,0.07) 100%)' : 'linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 50%)' }} />
        {sh >= 0 && (
          <div
            style={{
              position: 'absolute', top: -size * 0.5, left: -size * 0.6 + sh * (w + size * 0.9), width: size * 0.38, height: size * 2,
              transform: 'rotate(22deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
              mixBlendMode: light ? 'soft-light' : 'screen',
            }}
          />
        )}
      </div>
      {corner(-1, -1)}
      {corner(1, -1)}
      {corner(-1, 1)}
      {corner(1, 1)}
    </div>
  );
};

/** Onde de choc orange autour de la plaque au moment de l'impact. */
export const Shock: React.FC<{ f: number; cx: number; cy: number; size: number; w?: number; h?: number }> = ({ f, cx, cy, size, w = size, h = size }) => {
  const t = f - CUE.logo;
  if (t < 0 || t > 30) return null;
  const k = easeOut(t / 30);
  const g = 0.75 + 1.1 * k;
  return (
    <div
      style={{
        position: 'absolute', left: cx - (w * g) / 2, top: cy - (h * g) / 2, width: w * g, height: h * g, borderRadius: size * 0.06,
        border: `${Math.max(2, 10 * (1 - k))}px solid ${C.accentHot}`, opacity: 0.85 * (1 - k),
        boxShadow: `0 0 40px rgba(255,110,30,${0.6 * (1 - k)})`, mixBlendMode: 'screen',
      }}
    />
  );
};

/** Bouffées de fumée chassées par l'impact, de part et d'autre de la plaque. */
export const Puff: React.FC<{ f: number; cx: number; cy: number; size: number }> = ({ f, cx, cy, size }) => {
  const t = f - CUE.logo;
  if (t < 0 || t > 150) return null;
  const items = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const a = ((side > 0 ? 0 : 180) + (((i * 37) % 60) - 30)) * (Math.PI / 180);
    const d = size * (0.35 + ((i * 53) % 40) / 100) * (1 - Math.exp(-t / 14)) + size * 0.3;
    const s = size * (0.28 + ((i * 29) % 30) / 100) * (0.5 + 0.9 * (1 - Math.exp(-t / 20)));
    const op = 0.32 * Math.exp(-t / 45) * clamp01(t / 2);
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute', left: cx + Math.cos(a) * d - s, top: cy + size * 0.32 + Math.sin(a) * d * 0.35 - s - t * 0.25, width: s * 2, height: s * 2,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(226,218,208,0.75) 0%, rgba(226,218,208,0.25) 42%, rgba(226,218,208,0) 70%)',
          opacity: op, mixBlendMode: 'screen',
        }}
      />,
    );
  }
  return <>{items}</>;
};
