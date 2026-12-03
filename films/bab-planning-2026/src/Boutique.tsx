/* Vidéo 3 · Rappel « Cadeaux de Noël » : la boutique du club (18 s, 60 i/s).
   Un guide cadeaux par budget, filmé comme une page qui défile (caméra à ressort + flou de mouvement),
   puis « commande en ligne » et l'end card. Données : data/boutique.ts · timeline : theme.ts (TB). */
import React from 'react';
import { AbsoluteFill, Freeze, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import './fonts';
import { Product, SHELVES, SHOP, Shelf, euro } from '../data/boutique';
import { Grain, Vignette } from './components/Atmosphere';
import { Snow } from './components/Snow';
import { Bokeh, Bow, FairyLights, PriceTag, Snowdrift, Snowflakes, Sparkle } from './components/Xmas';
import { Label, MaskText, Rule } from './components/Text';
import { C, EXPO_OUT, FONT, SPRING, TB, XMAS, rgba } from './theme';

const PAGE = 1920;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const BLUR = { samples: 10, shutter: 180 };
const BLUR_LEAD = 1 - (BLUR.shutter / 360) * ((BLUR.samples + 1) / (2 * BLUR.samples)); // voir Week.tsx

// ---------- Caméra : chaque changement de page est un ressort amorti (départ en douceur, arrivée sans rebond) ----------
const move = (f: number) => (f <= 0 ? 0 : spring({ frame: f, fps: 60, config: SPRING }));
/** défilement (px) à l'image f, locale au catalogue */
export const scrollAt = (f: number) => TB.pages.slice(1).reduce<number>((y, t) => y + PAGE * move(f - t), 0);
const movingAt = (f: number) => TB.pages.slice(1).some((t) => f > t && move(f - t) < 0.996);
const CATALOG_LEN = TB.end - TB.catalog;

/** Entrée d'une page : un peu après le départ de la caméra vers elle. */
const arrival = (i: number) => TB.pages[i]; // les lignes entrent pendant le défilement, portées par la caméra

// ---------- Une ligne produit : photo sur tuile blanche, nom, prix ----------
const ProductRow: React.FC<{ p: Product; y: number; start: number; lag: number; k: number }> = ({ p, y, start, lag, k }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f - start, fps, config: SPRING });
  const tile = 288;
  return (
    <div style={{ position: 'absolute', left: 80, top: y + lag, width: 920, height: tile, opacity: a, transform: `translateX(${(1 - a) * 80}px)` }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, width: tile, height: tile, borderRadius: 28, background: '#FFFFFF', overflow: 'hidden',
        boxShadow: `0 26px 60px rgba(0,0,0,0.55), 0 0 0 1px ${rgba('#FFFFFF', 0.1)}`, transform: `scale(${0.9 + 0.1 * a})`,
      }}>
        <Img src={staticFile(p.img)} style={{ position: 'absolute', left: 16, top: 16, width: tile - 32, height: tile - 32, objectFit: 'contain' }} />
      </div>
      {/* nœud de paquet cadeau posé sur le coin de la tuile (rouge / or en alternance) */}
      <Bow size={118} color={k % 2 ? XMAS.gold : XMAS.red} dark={k % 2 ? '#A8740E' : XMAS.redDark}
        style={{ position: 'absolute', left: tile - 84, top: -44, transform: `rotate(14deg) scale(${a})`, transformOrigin: '50% 60%' }} />
      <div style={{ position: 'absolute', left: tile + 36, top: 0, width: 920 - tile - 36, height: tile, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: 46, lineHeight: 1.08, letterSpacing: '0.01em', textTransform: 'uppercase', color: C.white }}>{p.name}</div>
        <div style={{ marginTop: 18, marginLeft: 6, transform: `translateY(${(1 - a) * 20}px)` }}><PriceTag text={euro(p.price)} size={74} swing={k} /></div>
      </div>
    </div>
  );
};

const PageHead: React.FC<{ kicker: string; start: number }> = ({ kicker, start }) => (
  <>
    <Rule y={248} w={56} start={start} />
    <Label text={kicker} y={262} size={24} start={start + 2} />
  </>
);

const ShelfPage: React.FC<{ i: number; shelf: Shelf; vel: number }> = ({ i, shelf, vel }) => {
  const a = arrival(i);
  const n = shelf.products.length;
  const top = 500 + (3 - n) * 80; // 2 produits : un peu plus bas, pour équilibrer la page
  return (
    <div style={{ position: 'absolute', left: 0, top: i * PAGE, width: 1080, height: PAGE }}>
      <PageHead kicker={shelf.kicker} start={a} />
      <MaskText segs={[{ text: shelf.title }]} y={312} size={120} start={a + 4} stagger={1.2} />
      {shelf.products.map((p, r) => (
        // parallaxe : pendant le défilement, chaque ligne traîne un peu plus que la précédente
        <ProductRow key={p.name} p={p} y={top + r * 320} start={a + 8 + r * 6} lag={vel * 0.22 * (r + 1)} k={i * 3 + r} />
      ))}
    </div>
  );
};

const OrderPage: React.FC<{ i: number; vel: number }> = ({ i, vel }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = arrival(i);
  const { kicker, title, steps } = SHOP.order;
  return (
    <div style={{ position: 'absolute', left: 0, top: i * PAGE, width: 1080, height: PAGE }}>
      <PageHead kicker={kicker} start={a} />
      <MaskText segs={[{ text: title[0] }]} y={320} size={170} start={a + 6} stagger={1.2} />
      <MaskText segs={[{ text: title[1], color: C.orange }]} y={500} size={170} start={a + 12} stagger={1.2} />
      {steps.map((s, r) => {
        const p = spring({ frame: f - (a + 16 + r * 7), fps, config: SPRING });
        return (
          <div key={s} style={{
            position: 'absolute', left: 80, width: 920, top: 780 + r * 190 + vel * 0.22 * (r + 1), display: 'flex', alignItems: 'center', gap: 34,
            paddingBottom: 34, borderBottom: `1px solid ${C.cardLine}`, opacity: p, transform: `translateX(${(1 - p) * 80}px)`,
          }}>
            <span style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 92, lineHeight: 1, color: C.orange, width: 110 }}>{String(r + 1).padStart(2, '0')}</span>
            <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 42, lineHeight: 1.25, color: C.white }}>{s}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Le catalogue filmé (re-rendu par CameraMotionBlur pendant les défilements). */
const Filmed: React.FC = () => {
  const f = useCurrentFrame();
  const y = scrollAt(f);
  const vel = y - scrollAt(f - 1);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: PAGE * 4, transform: `translateY(${-y}px)` }}>
        {SHELVES.map((s, i) => <ShelfPage key={s.title} i={i} shelf={s} vel={vel} />)}
        <OrderPage i={SHELVES.length} vel={vel} />
      </div>
    </AbsoluteFill>
  );
};

const Catalog: React.FC = () => {
  const f = useCurrentFrame();
  const out = EXPO_OUT(interpolate(f, [CATALOG_LEN - 18, CATALOG_LEN - 2], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
      {movingAt(f)
        ? <CameraMotionBlur samples={BLUR.samples} shutterAngle={BLUR.shutter}><Filmed /></CameraMotionBlur>
        : <Freeze frame={f + BLUR_LEAD}><Filmed /></Freeze>}
    </AbsoluteFill>
  );
};

const HOOK_SPARKLES = [
  { x: 905, y: 640, size: 64, delay: 22, period: 64 },
  { x: 118, y: 575, size: 36, delay: 34, period: 80 },
  { x: 990, y: 905, size: 40, delay: 44, period: 72 },
  { x: 560, y: 560, size: 28, delay: 58, period: 90 },
  { x: 760, y: 1075, size: 34, delay: 50, period: 76 },
];

const Hook: React.FC = () => {
  const out = TB.catalog - TB.hook - 16;
  return (
    <AbsoluteFill>
      <Rule y={248} w={56} start={0} exit={out} />
      <Label text={`${SHOP.season} · ${SHOP.club.join(' ')}`} y={262} size={24} start={2} exit={out} />
      <MaskText segs={[{ text: SHOP.hook[0] }]} y={600} size={230} start={2} exit={out} stagger={1.5} />
      <MaskText segs={[{ text: SHOP.hook[1], color: C.orange }]} y={850} size={190} start={8} exit={out} stagger={1.5} />
      <Label text={SHOP.hookSub} y={1110} size={46} start={36} exit={out} color={C.white} upper={false} tracking="0" weight={600} />
      {HOOK_SPARKLES.map((k, i) => <Sparkle key={i} {...k} />)}
    </AbsoluteFill>
  );
};

/** « Joyeux Noël » manuscrit doré, qui s'écrit de gauche à droite, entouré d'étincelles. */
const JoyeuxNoel: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  const w = EXPO_OUT(interpolate(f, [start, start + 40], [0, 1], clamp));
  return (
    <>
      <div style={{
        position: 'absolute', left: 60, top: y, fontFamily: FONT.script, fontSize: 150, lineHeight: 1.2, color: XMAS.gold, whiteSpace: 'nowrap',
        clipPath: `inset(-20% ${100 - w * 100}% -20% -5%)`, textShadow: `0 0 30px ${rgba(XMAS.gold, 0.45)}`,
      }}>
        {SHOP.wish}
      </div>
      <Sparkle x={700} y={y + 40} size={46} delay={start + 30} period={66} />
      <Sparkle x={140} y={y + 170} size={30} delay={start + 44} period={84} />
      <Sparkle x={612} y={y + 175} size={24} delay={start + 52} period={72} />
    </>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const btn = spring({ frame: f - 40, fps, config: SPRING });
  const e = SHOP.end;
  const [b, a, c] = SHOP.club;
  return (
    <AbsoluteFill>
      <Rule y={248} w={56} start={0} />
      <Label text={SHOP.season} y={262} size={24} start={2} />
      <div style={{ position: 'absolute', left: 80, top: 330, fontFamily: FONT.title, fontWeight: 600, fontSize: 40, letterSpacing: '0.06em', color: C.white, opacity: spring({ frame: f - 4, fps, config: SPRING }) }}>
        {b} <span style={{ color: C.orange }}>{a}</span> {c}
      </div>
      <MaskText segs={[{ text: e.title[0] }]} y={440} size={200} start={4} stagger={1.5} />
      <MaskText segs={[{ text: e.title[1], color: C.orange, underline: true }]} y={650} size={200} start={10} stagger={1.5} underlineStart={34} />
      <Label text={`${e.site} › ${e.page}`} y={910} size={42} weight={600} start={30} color={C.white} upper={false} tracking="0.01em" />
      <div style={{ position: 'absolute', left: 80, top: 990, display: 'flex', alignItems: 'center', gap: 24, opacity: btn, transform: `translateY(${(1 - btn) * 24}px)` }}>
        <div style={{ padding: '16px 30px 14px', borderRadius: 10, background: C.orange, color: C.bg, fontFamily: FONT.title, fontWeight: 700, fontSize: 40, letterSpacing: '0.06em', boxShadow: `0 14px 40px ${rgba(C.orange, 0.35)}` }}>
          {e.cta}
        </div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 36, color: C.white }}>{e.platform}</div>
      </div>
      <Label text={e.pickup} y={1120} size={32} start={52} color={C.white} upper={false} tracking="0" weight={600} />
      <Label text={`${e.question} · ${e.phone}`} y={1172} size={30} start={58} color={C.muted} upper={false} tracking="0" weight={500} />
      <JoyeuxNoel y={1250} start={70} />
      <Label text={e.note} y={1495} size={22} start={64} color={C.faint} upper={false} tracking="0.01em" weight={500} />
    </AbsoluteFill>
  );
};

export const Boutique: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = scrollAt(Math.min(Math.max(f - TB.catalog, 0), CATALOG_LEN));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* lueur chaude de Noël, qui respire lentement */}
      {/* fond de Noël : lueur rouge-orangé en bas, halo doré en haut, lumières floues */}
      <AbsoluteFill style={{ background: `radial-gradient(95% 50% at 50% ${90 - 6 * Math.sin(f / 240)}%, ${rgba(XMAS.red, 0.2)}, ${rgba(C.orange, 0.08)} 45%, transparent 72%), radial-gradient(80% 30% at 50% 0%, ${rgba(XMAS.gold, 0.1)}, transparent 70%)` }} />
      <Bokeh scroll={scroll} />
      <Snow scroll={scroll} opacity={1} />
      <Sequence from={TB.hook} durationInFrames={TB.catalog - TB.hook}><Hook /></Sequence>
      <Sequence from={TB.catalog} durationInFrames={CATALOG_LEN}><Catalog /></Sequence>
      <Sequence from={TB.end} durationInFrames={TB.total - TB.end}><EndCard /></Sequence>
      <Snowflakes scroll={scroll} />
      <Snowdrift />
      <FairyLights />
      <Vignette strength={0.42} />
      <Grain />
    </AbsoluteFill>
  );
};
