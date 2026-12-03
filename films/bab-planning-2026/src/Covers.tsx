/* Couvertures 1080x1920 (l'essentiel tient dans le recadrage 3:4 de la grille Instagram : y 240 → 1680). */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { COPY, TELETHON } from '../data/planning';
import { SHELVES, SHOP, euro } from '../data/boutique';
import { Snow } from './components/Snow';
import { Bokeh, Bow, FairyLights, Snowdrift, Snowflakes, Sparkle } from './components/Xmas';
import { Grain, Vignette } from './components/Atmosphere';
import { Board } from './components/Board';
import { LineIcon } from './components/Icons';
import { MaskText } from './components/Text';
import { WarmBackground } from './components/Warm';
import { C, FONT, XMAS, rgba } from './theme';

const DONE = -600; // animations déjà terminées à l'image 0
const COVER_PICKS = ['Sweat à capuche noir', 'Bonnet', 'Gants entraînement']; // produits de la couverture « cadeaux »

export const CoverPlanning: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ opacity: 0.32, transform: 'scale(1.06)', transformOrigin: '50% 60%' }}><Board highlight={null} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${rgba(C.bg, 0.9)} 0%, ${rgba(C.bg, 0.9)} 30%, ${rgba(C.bg, 0.9)} 62%, ${rgba(C.bg, 0.3)} 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(70% 40% at 50% 50%, ${rgba(C.orange, 0.12)}, transparent 70%)` }} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 470, textAlign: 'center', fontFamily: FONT.title, fontWeight: 600, fontSize: 42, letterSpacing: '0.08em', color: C.white }}>
      {COPY.club.name[0]} <span style={{ color: C.orange }}>{COPY.club.name[1]}</span> {COPY.club.name[2]}
    </div>
    <MaskText align="center" segs={[{ text: COPY.intro.title[0] }]} y={590} size={200} start={DONE} />
    <MaskText align="center" segs={[{ text: COPY.intro.title[1], color: C.orange }]} y={800} size={190} start={DONE} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1060, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 30px 14px', border: `2px solid ${C.orange}`, borderRadius: 999, fontFamily: FONT.ui, fontWeight: 700, fontSize: 32, letterSpacing: '0.14em', color: C.white, background: rgba(C.bg, 0.6) }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: C.orange, boxShadow: `0 0 18px ${C.orange}` }} />
        {COPY.intro.updated.replace(/\.$/, '')} · {COPY.intro.changes}
      </div>
    </div>
  </AbsoluteFill>
);

export const CoverTelethon: React.FC = () => {
  const words = TELETHON.what.split(' ');
  const last = words.pop()!;
  return (
    <AbsoluteFill style={{ background: C.warm }}>
      <WarmBackground />
      <LineIcon name="heart" y={360} size={120} start={DONE} />
      <MaskText align="center" segs={[{ text: words.join(' ') }]} y={560} size={200} start={DONE} />
      <MaskText align="center" segs={[{ text: last, color: C.orange }]} y={780} size={200} start={DONE} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1030, textAlign: 'center', fontFamily: FONT.title, fontWeight: 600, fontSize: 76, letterSpacing: '0.03em', color: C.white }}>
        {TELETHON.cause}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1170, display: 'flex', justifyContent: 'center' }}>
        <div style={{ padding: '16px 32px 14px', borderRadius: 999, background: C.orange, color: '#1A0D07', fontFamily: FONT.title, fontWeight: 700, fontSize: 46, letterSpacing: '0.05em', boxShadow: `0 18px 50px ${rgba(C.orange, 0.38)}` }}>
          {TELETHON.date} · {TELETHON.hours}
        </div>
      </div>
      <Vignette strength={0.5} />
      <Grain opacity={0.045} />
    </AbsoluteFill>
  );
};

export const CoverBoutique: React.FC = () => {
  const picks = SHELVES.flatMap((s) => s.products).filter((p) => COVER_PICKS.includes(p.name));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(95% 50% at 50% 88%, ${rgba(XMAS.red, 0.22)}, ${rgba(C.orange, 0.08)} 45%, transparent 72%), radial-gradient(80% 30% at 50% 0%, ${rgba(XMAS.gold, 0.1)}, transparent 70%)` }} />
      <Bokeh />
      <Snow />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 380, textAlign: 'center', fontFamily: FONT.title, fontWeight: 600, fontSize: 40, letterSpacing: '0.08em', color: C.white }}>
        {SHOP.club[0]} <span style={{ color: C.orange }}>{SHOP.club[1]}</span> {SHOP.club[2]}
      </div>
      <MaskText align="center" segs={[{ text: SHOP.hook[0] }]} y={480} size={210} start={DONE} />
      <MaskText align="center" segs={[{ text: SHOP.hook[1], color: C.orange }]} y={700} size={180} start={DONE} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 960, display: 'flex', justifyContent: 'center', gap: 30 }}>
        {picks.map((p, k) => (
          <div key={p.name} style={{ width: 280, textAlign: 'center', position: 'relative' }}>
            <div style={{ width: 280, height: 280, borderRadius: 26, background: '#FFFFFF', overflow: 'hidden', position: 'relative', boxShadow: '0 26px 60px rgba(0,0,0,0.55)' }}>
              <Img src={staticFile(p.img)} style={{ position: 'absolute', left: 14, top: 14, width: 252, height: 252, objectFit: 'contain' }} />
            </div>
            <Bow size={88} color={k % 2 ? XMAS.gold : XMAS.red} dark={k % 2 ? '#A8740E' : XMAS.redDark} style={{ position: 'absolute', left: 206, top: -32, transform: 'rotate(14deg)' }} />
            <div style={{ marginTop: 16, fontFamily: FONT.title, fontWeight: 700, fontSize: 64, color: C.orange, lineHeight: 1 }}>{euro(p.price)}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1400, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 700, fontSize: 34, letterSpacing: '0.14em', color: C.white }}>
        {SHOP.coverLabel}
      </div>
      <Sparkle x={930} y={560} size={60} delay={-20} period={1000} />
      <Sparkle x={130} y={760} size={36} delay={-25} period={1000} />
      <Sparkle x={990} y={830} size={30} delay={-30} period={1000} />
      <Snowflakes />
      <Snowdrift />
      <FairyLights />
      <Vignette strength={0.42} />
      <Grain />
    </AbsoluteFill>
  );
};
