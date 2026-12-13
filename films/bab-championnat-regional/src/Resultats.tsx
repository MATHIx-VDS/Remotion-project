// « Championnat régional — Les résultats » : visuel carré 1080×1080 (post) et story 1080×1920.
// Fond noir, accent orange #FF5A1F, blanc cassé ; Anton pour les titres, Archivo pour le texte.
// Effets « jour de combat » : grain léger, lignes diagonales, cadre de viseur caméra.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { PHOTOS, PhotoId, TEXTE } from './data';

const C = { bg: '#0B0B0D', orange: '#FF5A1F', ink: '#F4F1EC', mute: 'rgba(244,241,236,0.62)' };
const TITLE = "'Anton', 'Impact', sans-serif";
const BODY = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
const up = (s: string) => s.toLocaleUpperCase('fr-FR');

// Recadrage d'une photo dans une boîte w×h : (cx, cy) = centre voulu en fraction de l'image,
// zoom = part de la largeur de l'image visible (1 = toute la largeur). La photo n'est jamais déformée.
const Crop: React.FC<{ id: PhotoId; w: number; h: number; cx: number; cy: number; zoom?: number; style?: React.CSSProperties }> = ({ id, w, h, cx, cy, zoom = 1, style }) => {
  const p = PHOTOS[id];
  let iw = w / zoom;
  let ih = (iw * p.h) / p.w;
  if (ih < h) { ih = h; iw = (ih * p.w) / p.h; } // la boîte doit toujours être couverte
  const left = Math.min(0, Math.max(w - iw, w / 2 - cx * iw));
  const top = Math.min(0, Math.max(h - ih, h / 2 - cy * ih));
  return (
    <div style={{ position: 'absolute', width: w, height: h, overflow: 'hidden', ...style }}>
      <Img src={staticFile(p.file)} style={{ position: 'absolute', left, top, width: iw, height: ih }} />
    </div>
  );
};

// Grain de pellicule (texture fixe) + fines lignes diagonales sur tout le fond.
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.11 }) => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundSize: '1080px 1920px', mixBlendMode: 'overlay', opacity, pointerEvents: 'none' }} />
);
const Diagonales: React.FC<{ top: number; height: number }> = ({ top, height }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, height, backgroundImage: 'repeating-linear-gradient(118deg, rgba(244,241,236,0.035) 0 2px, transparent 2px 26px)' }} />
);
// Trois traits obliques orange, motif d'accent.
const Slashes: React.FC<{ x: number; y: number; h: number; opacity?: number }> = ({ x, y, h, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: h * 0.16, opacity }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: h * 0.13, height: h, background: C.orange, transform: 'skewX(-24deg)' }} />
    ))}
  </div>
);

// Cadre de viseur : quatre coins, voyant REC et batterie (en haut, ou en bas quand le haut tombe sur des visages).
const Viseur: React.FC<{ x: number; y: number; w: number; h: number; arm?: number; hudBas?: boolean }> = ({ x, y, w, h, arm = 54, hudBas }) => {
  const t = 5;
  const corner = (s: React.CSSProperties) => <div style={{ position: 'absolute', width: arm, height: arm, borderColor: C.ink, borderStyle: 'solid', borderWidth: 0, ...s }} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, pointerEvents: 'none', filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.55))' }}>
      {corner({ left: 0, top: 0, borderTopWidth: t, borderLeftWidth: t })}
      {corner({ right: 0, top: 0, borderTopWidth: t, borderRightWidth: t })}
      {corner({ left: 0, bottom: 0, borderBottomWidth: t, borderLeftWidth: t })}
      {corner({ right: 0, bottom: 0, borderBottomWidth: t, borderRightWidth: t })}
      <div style={{ position: 'absolute', ...(hudBas ? { right: arm * 0.5 + 66, bottom: arm * 0.42 } : { left: arm * 0.5, top: arm * 0.42 }), display: 'flex', alignItems: 'center', gap: 10, fontFamily: BODY, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: C.ink }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.orange, boxShadow: '0 0 10px rgba(255,90,31,0.9)' }} />
        REC
      </div>
      <div style={{ position: 'absolute', right: arm * 0.5, ...(hudBas ? { bottom: arm * 0.42 + 4 } : { top: arm * 0.42 + 2 }), display: 'flex', alignItems: 'center' }}>
        <div style={{ width: 40, height: 18, border: `3px solid ${C.ink}`, borderRadius: 3, padding: 2, boxSizing: 'border-box', display: 'flex', gap: 2 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, background: C.ink }} />)}
        </div>
        <div style={{ width: 4, height: 8, background: C.ink, borderRadius: 1 }} />
      </div>
    </div>
  );
};

// Titre : surtitre dans un bloc orange, puis « LES RÉSULTATS » en très grand.
const Titre: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    <div style={{ display: 'inline-block', background: C.orange, color: C.bg, fontFamily: TITLE, fontSize: size * 0.34, lineHeight: 1, padding: `${size * 0.07}px ${size * 0.14}px ${size * 0.065}px`, letterSpacing: size * 0.012, transform: 'skewX(-10deg)', transformOrigin: 'left bottom' }}>
      <div style={{ transform: 'skewX(10deg)' }}>{up(TEXTE.surtitre)}</div>
    </div>
    <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.02, color: C.ink, marginTop: size * 0.06, letterSpacing: size * 0.005, textShadow: '0 4px 24px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>
      {up(TEXTE.titre)}
    </div>
  </div>
);

// Bilan : trois gros chiffres séparés par des traits obliques.
const Bilan: React.FC<{ y: number; num: number; label: number; x?: number; w?: number }> = ({ y, num, label, x = 60, w = 960 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'flex-start' }}>
    {TEXTE.bilan.map((b, i) => (
      <React.Fragment key={b.label}>
        {i > 0 && <div style={{ width: 4, height: num * 1.12, background: C.orange, transform: 'skewX(-18deg)', opacity: 0.85, margin: `${num * 0.06}px 0 0` }} />}
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontFamily: TITLE, fontSize: num, lineHeight: 1, color: C.orange }}>{b.n}</div>
          <div style={{ fontFamily: TITLE, fontSize: label, lineHeight: 1.1, color: C.ink, letterSpacing: label * 0.03, marginTop: num * 0.07, whiteSpace: 'nowrap' }}>{up(b.label)}</div>
        </div>
      </React.Fragment>
    ))}
  </div>
);

// Bandeau orange oblique des qualifiés.
const Bandeau: React.FC<{ y: number; small: number; big: number }> = ({ y, small, big }) => (
  <div style={{ position: 'absolute', left: -40, right: -40, top: y, transform: 'rotate(-2.6deg)', background: C.orange, padding: `${small * 0.5}px 0 ${small * 0.55}px`, textAlign: 'center', boxShadow: '0 10px 40px rgba(0,0,0,0.55)' }}>
    <div style={{ fontFamily: TITLE, fontSize: small, lineHeight: 1.08, color: C.bg, letterSpacing: small * 0.025 }}>{up(TEXTE.qualifies.texte)}</div>
    <div style={{ fontFamily: TITLE, fontSize: big, lineHeight: 1.05, color: C.bg, letterSpacing: big * 0.03, marginTop: small * 0.12, whiteSpace: 'nowrap' }}>
      {TEXTE.qualifies.noms.map((n, i) => (
        <React.Fragment key={n}>
          {i > 0 && <span style={{ color: C.ink, margin: `0 ${big * 0.3}px`, position: 'relative', top: -big * 0.06 }}>•</span>}
          {up(n)}
        </React.Fragment>
      ))}
    </div>
  </div>
);

// Listes nominatives : catégorie à gauche, prénoms à droite.
const Listes: React.FC<{ x: number; y: number; w: number; label: number; names: number; gap: number; col: number; stack?: boolean }> = ({ x, y, w, label, names, gap, col, stack }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap }}>
    {TEXTE.listes.map((l) => (
      <div key={l.titre} style={{ display: 'flex', flexDirection: stack ? 'column' : 'row', alignItems: stack ? 'flex-start' : 'baseline', gap: stack ? 6 : 0 }}>
        <div style={{ width: stack ? undefined : col, flexShrink: 0, fontFamily: TITLE, fontSize: label, color: C.orange, letterSpacing: label * 0.05, lineHeight: 1.1 }}>{up(l.titre)}</div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: names, color: C.ink, lineHeight: 1.2 }}>
          {l.noms.map((n, i) => (
            <React.Fragment key={n}>
              {i > 0 && <span style={{ color: C.orange, margin: `0 ${names * 0.32}px`, fontWeight: 800 }}>•</span>}
              <span style={{ whiteSpace: 'nowrap' }}>{n}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    ))}
  </div>
);

// Signature : sticker du club, nom et site.
const Signature: React.FC<{ x: number; y: number; w: number; logo: number; name: number; site: number }> = ({ x, y, w, logo, name, site }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: logo * 0.24 }}>
    <Img src={staticFile('brand/bab-sticker.png')} style={{ height: logo, width: (logo * 1014) / 900 }} />
    <div style={{ width: 3, height: logo * 0.7, background: C.orange, transform: 'skewX(-18deg)' }} />
    <div>
      <div style={{ fontFamily: TITLE, fontSize: name, color: C.ink, lineHeight: 1.05, letterSpacing: name * 0.03 }}>{up(TEXTE.club)}</div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: site, color: C.orange, letterSpacing: site * 0.04, marginTop: site * 0.2 }}>{TEXTE.site}</div>
    </div>
  </div>
);

// Fondu de la photo vers le noir, pour poser le titre dessus.
const Fondu: React.FC<{ top: number; height: number }> = ({ top, height }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, height, background: `linear-gradient(180deg, rgba(11,11,13,0) 0%, rgba(11,11,13,0.55) 45%, ${C.bg} 100%)` }} />
);

export const Carre: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Diagonales top={420} height={660} />
    {/* photo d'équipe en tête, recadrée sur les visages et les poings */}
    <Crop id="groupe" w={1080} h={500} cx={0.5} cy={0.43} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 140, background: 'linear-gradient(180deg, rgba(11,11,13,0.55), rgba(11,11,13,0))' }} />
    <Fondu top={250} height={252} />
    <Slashes x={930} y={352} h={70} />
    <Titre x={56} y={318} size={120} />
    <Bilan y={518} num={118} label={30} />
    <Bandeau y={712} small={28} big={50} />
    <Listes x={60} y={858} w={960} label={30} names={29} gap={12} col={230} />
    <Signature x={60} y={962} w={960} logo={74} name={30} site={22} />
    <Grain />
    <Viseur x={22} y={22} w={1036} h={1036} />
  </AbsoluteFill>
);

// Story : zone sûre Instagram respectée (rien d'important au-dessus de 220 px ni sous 1700 px).
export const Story: React.FC = () => {
  const tile = { w: 340, h: 230, gap: 10, y: 814 };
  const tiles: { id: PhotoId; cx: number; cy: number; zoom: number }[] = [
    { id: 'victoire', cx: 0.62, cy: 0.51, zoom: 0.7 },
    { id: 'coinGants', cx: 0.5, cy: 0.24, zoom: 0.82 },
    { id: 'highKick', cx: 0.46, cy: 0.46, zoom: 0.82 },
  ];
  const left0 = (1080 - (tile.w * 3 + tile.gap * 2)) / 2;
  const slant = 26;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <Diagonales top={760} height={1160} />
      <Crop id="groupe" w={1080} h={790} cx={0.5} cy={0.47} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 260, background: 'linear-gradient(180deg, rgba(11,11,13,0.6), rgba(11,11,13,0))' }} />
      <Fondu top={470} height={322} />
      <Titre x={58} y={556} size={150} />
      <Slashes x={884} y={566} h={64} />
      {/* bande de trois photos d'action, coupées en biais */}
      {tiles.map((t, i) => (
        <div key={t.id} style={{ position: 'absolute', left: left0 + i * (tile.w + tile.gap), top: tile.y, width: tile.w, height: tile.h, clipPath: `polygon(${slant}px 0, 100% 0, ${tile.w - slant}px 100%, 0 100%)` }}>
          <Crop id={t.id} w={tile.w} h={tile.h} cx={t.cx} cy={t.cy} zoom={t.zoom} />
        </div>
      ))}
      <Bilan y={1074} num={140} label={36} x={40} w={1000} />
      <Bandeau y={1300} small={34} big={64} />
      <Listes x={64} y={1492} w={960} label={34} names={33} gap={14} col={262} />
      <Signature x={64} y={1606} w={960} logo={88} name={36} site={26} />
      <Grain />
      <Viseur x={30} y={232} w={1020} h={1490} arm={60} hudBas />
    </AbsoluteFill>
  );
};
