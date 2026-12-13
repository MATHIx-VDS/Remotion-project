// « Championnat régional — Les résultats » : visuel carré 1080×1080 (post) et story 1080×1920.
// Direction : affiche de résultats éditoriale, sobre. Une grande photo étalonnée chaud, une grille stricte
// alignée à gauche, peu d'effets : un grain fin, une seule ligne diagonale orange, un bandeau plein.
// Fond noir, accent orange #FF5A1F, blanc cassé ; Anton pour les titres, Archivo pour le texte.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { PHOTOS, PhotoId, TEXTE } from './data';

const C = {
  bg: '#0B0B0D',
  orange: '#FF5A1F',
  ink: '#F4F1EC',
  soft: 'rgba(244,241,236,0.68)',
  rule: 'rgba(244,241,236,0.16)',
};
// repères de médaille, en petites touches seulement
const MEDAILLE = ['#D6A84A', '#C3C8CF', '#B8743F'];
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

const Grain: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundSize: '1080px 1920px', mixBlendMode: 'overlay', opacity: 0.07, pointerEvents: 'none' }} />
);

// Photo d'en-tête : assombrie en haut (bannières de la salle) et sur les bords, chaleur orangée vers le bas,
// puis fondu dans le noir pour porter le titre.
const Hero: React.FC<{ h: number; cy: number; zoom?: number; fade?: number }> = ({ h, cy, zoom = 1, fade = 50 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: h }}>
    <Crop id="groupe" w={1080} h={h} cx={0.5} cy={cy} zoom={zoom} />
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 90% at 50% 42%, rgba(11,11,13,0) 55%, rgba(11,11,13,0.5) 100%)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,11,13,0.62) 0%, rgba(11,11,13,0) 26%)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,90,31,0) 48%, rgba(255,90,31,0.30) 82%, rgba(255,90,31,0.12) 100%)', mixBlendMode: 'soft-light' }} />
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(11,11,13,0) ${fade}%, rgba(11,11,13,0.78) ${fade + 20}%, ${C.bg} 97%)` }} />
  </div>
);

// Seule diagonale du visuel : un filet orange qui traverse toute la largeur.
const Diagonale: React.FC<{ y: number; angle?: number }> = ({ y, angle = -2.2 }) => (
  <div style={{ position: 'absolute', left: -60, width: 1200, top: y, height: 4, background: C.orange, transform: `rotate(${angle}deg)` }} />
);

const Surtitre: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.7 }}>
    <div style={{ width: size * 1.9, height: 3, background: C.orange }} />
    <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: size, letterSpacing: size * 0.22, color: C.ink, lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>{up(TEXTE.surtitre)}</div>
  </div>
);

const Titre: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: TITLE, fontSize: size, lineHeight: 0.92, color: C.ink, letterSpacing: size * 0.004, whiteSpace: 'nowrap' }}>
    {up(TEXTE.titre)}
  </div>
);

// Bilan : trois colonnes alignées sur la grille, séparées par des filets fins.
const Bilan: React.FC<{ x: number; y: number; w: number; num: number; label: number }> = ({ x, y, w, num, label }) => {
  const cols = [0.28, 0.33, 0.39].map((f) => f * w); // « Médailles de bronze » est le libellé le plus long
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex' }}>
      {TEXTE.bilan.map((b, i) => (
        <div key={b.label} style={{ width: cols[i], paddingLeft: i ? label * 0.9 : 0, borderLeft: i ? `1px solid ${C.rule}` : 'none', boxSizing: 'border-box' }}>
          <div style={{ fontFamily: TITLE, fontSize: num, lineHeight: 0.9, color: C.ink }}>{b.n}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: label * 0.35, marginTop: num * 0.12 }}>
            <div style={{ width: label * 0.36, height: label * 0.36, borderRadius: '50%', background: MEDAILLE[i], flexShrink: 0 }} />
            <div style={{ fontFamily: TITLE, fontSize: label, letterSpacing: label * 0.04, color: C.ink, opacity: 0.9, whiteSpace: 'nowrap', lineHeight: 1 }}>{up(b.label)}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Bandeau plein des qualifiés, coupé en biais à droite.
const Bandeau: React.FC<{ y: number; h: number; x: number; label: number; names: number }> = ({ y, h, x, label, names }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: h, background: C.orange, clipPath: `polygon(0 0, 100% 0, calc(100% - ${h * 0.42}px) 100%, 0 100%)` }}>
    <div style={{ position: 'absolute', left: x, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: label, letterSpacing: label * 0.06, color: C.bg, lineHeight: 1 }}>{up(TEXTE.qualifies.texte)}</div>
      <div style={{ fontFamily: TITLE, fontSize: names, lineHeight: 0.95, color: C.bg, letterSpacing: names * 0.02, marginTop: label * 0.55, whiteSpace: 'nowrap' }}>
        {TEXTE.qualifies.noms.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && <span style={{ display: 'inline-block', width: names * 0.14, height: names * 0.14, borderRadius: '50%', background: C.bg, margin: `0 ${names * 0.34}px`, verticalAlign: 'middle', position: 'relative', top: -names * 0.06 }} />}
            {up(n)}
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
);

// Palmarès nominatif, présenté comme un tableau de résultats (filets entre les lignes).
const Palmares: React.FC<{ x: number; y: number; w: number; label: number; names: number; row: number; col: number }> = ({ x, y, w, label, names, row, col }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    {TEXTE.listes.map((l, i) => (
      <div key={l.titre} style={{ display: 'flex', alignItems: 'center', height: row, borderTop: i ? `1px solid ${C.rule}` : 'none' }}>
        <div style={{ width: col, flexShrink: 0, display: 'flex', alignItems: 'center', gap: label * 0.6 }}>
          <div style={{ width: label * 0.55, height: label * 0.55, borderRadius: '50%', background: MEDAILLE[i] }} />
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: label, letterSpacing: label * 0.1, color: C.orange, lineHeight: 1 }}>{up(l.titre)}</div>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: names, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap' }}>
          {l.noms.join(', ')}
        </div>
      </div>
    ))}
  </div>
);

// Signature : filet, sticker du club, nom, et le site aligné à droite.
const Signature: React.FC<{ x: number; y: number; w: number; logo: number; name: number; site: number }> = ({ x, y, w, logo, name, site }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, borderTop: `1px solid ${C.rule}`, paddingTop: logo * 0.22, display: 'flex', alignItems: 'center' }}>
    <Img src={staticFile('brand/bab-sticker.png')} style={{ height: logo, width: (logo * 1014) / 900 }} />
    <div style={{ fontFamily: TITLE, fontSize: name, color: C.ink, letterSpacing: name * 0.05, marginLeft: logo * 0.28, lineHeight: 1 }}>{up(TEXTE.club)}</div>
    <div style={{ marginLeft: 'auto', fontFamily: BODY, fontWeight: 600, fontSize: site, color: C.orange, letterSpacing: site * 0.06, lineHeight: 1 }}>{TEXTE.site}</div>
  </div>
);

const M = 64; // marge de la grille

export const Carre: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Hero h={560} cy={0.5} fade={48} />
    <Surtitre x={M} y={358} size={24} />
    <Titre x={M - 4} y={396} size={124} />
    <Diagonale y={538} />
    <Bilan x={M} y={578} w={1080 - 2 * M} num={104} label={30} />
    <Bandeau y={738} h={112} x={M} label={21} names={56} />
    <Palmares x={M} y={862} w={1080 - 2 * M} label={20} names={28} row={46} col={262} />
    <Signature x={M} y={968} w={1080 - 2 * M} logo={54} name={25} site={21} />
    <Grain />
  </AbsoluteFill>
);

// Story : zone sûre Instagram respectée (rien d'important au-dessus de 220 px ni sous 1700 px).
export const Story: React.FC = () => {
  const S = 72;
  const strip = { y: 896, h: 200, gap: 8 };
  const tw = (1080 - strip.gap * 2) / 3;
  const tiles: { id: PhotoId; cx: number; cy: number; zoom: number }[] = [
    { id: 'victoire', cx: 0.62, cy: 0.5, zoom: 0.66 },
    { id: 'coinGants', cx: 0.52, cy: 0.24, zoom: 0.8 },
    { id: 'highKick', cx: 0.46, cy: 0.45, zoom: 0.78 },
  ];
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <Hero h={880} cy={0.46} zoom={0.93} fade={50} />
      <Surtitre x={S} y={618} size={28} />
      <Titre x={S - 5} y={662} size={162} />
      {tiles.map((t, i) => (
        <Crop key={t.id} id={t.id} w={tw} h={strip.h} cx={t.cx} cy={t.cy} zoom={t.zoom} style={{ left: i * (tw + strip.gap), top: strip.y }} />
      ))}
      <Diagonale y={858} angle={-2.4} />
      <Bilan x={S} y={1134} w={1080 - 2 * S} num={132} label={34} />
      <Bandeau y={1334} h={140} x={S} label={24} names={66} />
      <Palmares x={S} y={1494} w={1080 - 2 * S} label={23} names={32} row={56} col={300} />
      <Signature x={S} y={1616} w={1080 - 2 * S} logo={62} name={29} site={24} />
      <Grain />
    </AbsoluteFill>
  );
};
