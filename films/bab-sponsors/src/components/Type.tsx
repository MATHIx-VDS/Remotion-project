/* Typographie : une seule famille de titres (Big Shoulders Black, celle du site du club) et Archivo pour le texte.
   Révélations par masque (le texte monte depuis une ligne invisible), sans rebond ni effet gadget. */
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT, W, clamp01, easeOut } from '../theme';

/** Surtitre espacé, encadré de deux filets qui s'allongent. */
export const Kicker: React.FC<{ f: number; at: number; y: number; text: string; size: number }> = ({ f, at, y, text, size }) => {
  const k = easeOut((f - at) / 26);
  const line = 70 * easeOut((f - at - 4) / 22);
  return (
    <div style={{ position: 'absolute', top: y, left: 0, width: W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: k }}>
      <div style={{ width: line, height: 2, background: C.accent }} />
      <div
        style={{
          fontFamily: FONT.body, fontWeight: 700, fontSize: size, color: C.ink, textTransform: 'uppercase', textShadow: '0 2px 12px rgba(0,0,0,0.8)',
          letterSpacing: `${0.34 + 0.3 * (1 - k)}em`, marginRight: `-${0.34 + 0.3 * (1 - k)}em`, whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      <div style={{ width: line, height: 2, background: C.accent }} />
    </div>
  );
};

/** Ligne de titre révélée par masque : elle monte depuis le bas de sa propre boîte. */
export const MaskLine: React.FC<{
  f: number; at: number; y: number; size: number; color: string; children: React.ReactNode; dur?: number; lh?: number; font?: string; weight?: number; tracking?: string;
}> = ({ f, at, y, size, color, children, dur = 16, lh = 0.9, font = FONT.title, weight = 900, tracking = '0.01em' }) => {
  const k = easeOut((f - at) / dur);
  return (
    <div style={{ position: 'absolute', top: y, left: 0, width: W, height: size * lh, overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: lh, color, textTransform: 'uppercase', letterSpacing: tracking,
          whiteSpace: 'nowrap', transform: `translateY(${(1 - k) * 105}%)`, textShadow: '0 6px 28px rgba(0,0,0,0.55)',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Ligne de texte simple qui apparaît en montant légèrement. */
export const Rise: React.FC<{ f: number; at: number; y: number; size: number; color: string; children: React.ReactNode; weight?: number; tracking?: string }> = ({
  f, at, y, size, color, children, weight = 500, tracking = '0.06em',
}) => {
  const k = easeOut((f - at) / 20);
  return (
    <div
      style={{
        position: 'absolute', top: y + (1 - k) * 18, left: 0, width: W, textAlign: 'center', opacity: k,
        fontFamily: FONT.body, fontWeight: weight, fontSize: size, color, letterSpacing: tracking, textShadow: '0 3px 16px rgba(0,0,0,0.7)',
      }}
    >
      {children}
    </div>
  );
};

/** Signature du club : logo détouré en sticker + remerciement + compte Instagram. */
export const Signature: React.FC<{ f: number; at: number; y: number; h: number; merci: string; handle: string }> = ({ f, at, y, h, merci, handle }) => {
  const k = easeOut((f - at) / 22);
  const logoW = h * (1014 / 900);
  return (
    <div style={{ position: 'absolute', top: y + (1 - k) * 30, left: 0, width: W, height: h, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: h * 0.16, opacity: k }}>
      <Img src={staticFile('brand/bab-sticker.png')} style={{ height: h, width: logoW, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.55))' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: h * 0.06 }}>
        <div style={{ width: h * 0.32, height: Math.max(3, h * 0.025), background: C.accent }} />
        <div style={{ fontFamily: FONT.title, fontWeight: 900, fontSize: h * 0.27, lineHeight: 0.95, color: C.ink, textTransform: 'uppercase', letterSpacing: '0.01em', textShadow: '0 4px 18px rgba(0,0,0,0.6)', whiteSpace: 'pre-line' }}>
          {merci}
        </div>
        <div style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: h * 0.15, color: C.accentHot, letterSpacing: '0.02em' }}>{handle}</div>
      </div>
    </div>
  );
};

export const fade = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
