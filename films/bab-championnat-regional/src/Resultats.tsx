// « Championnat régional — Les résultats » : visuel carré 1080×1080 (post) et story 1080×1920.
// Concept « podium » : l'équipe se tient derrière un podium à trois marches. Marche centrale (la plus haute,
// orange) : 5 champions ; à gauche (blanc cassé) : 4 vice-champions ; à droite (bronze) : 3 médailles de bronze.
// Les marches cachent seulement le bas des corps (jambes), jamais les visages. Titre et bandeau des qualifiés en haut.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { PHOTOS, PhotoId, TEXTE } from './data';

const C = { bg: '#0B0B0D', orange: '#FF5A1F', ink: '#F4F1EC', bronze: '#B9773E' };
const TITLE = "'Anton', 'Impact', sans-serif";
const BODY = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
const up = (s: string) => s.toLocaleUpperCase('fr-FR');

// Recadrage d'une photo dans une boîte w×h : (cx, cy) = centre voulu en fraction de l'image,
// zoom = part de la largeur de l'image visible (1 = toute la largeur). La photo n'est jamais déformée.
const Crop: React.FC<{ id: PhotoId; w: number; h: number; cx: number; cy: number; zoom?: number; style?: React.CSSProperties }> = ({ id, w, h, cx, cy, zoom = 1, style }) => {
  const p = PHOTOS[id];
  let iw = w / zoom;
  let ih = (iw * p.h) / p.w;
  if (ih < h) { ih = h; iw = (ih * p.w) / p.h; }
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

// Photo d'équipe, fondue dans le noir en haut, bords légèrement assombris.
const Equipe: React.FC<{ y: number; h: number; cy: number; fade: number }> = ({ y, h, cy, fade }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: h }}>
    <Crop id="groupe" w={1080} h={h} cx={0.5} cy={cy} />
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(110% 80% at 50% 45%, rgba(11,11,13,0) 60%, rgba(11,11,13,0.45) 100%)' }} />
    {/* le haut de la photo (bannières publicitaires de la salle) est assombri pour laisser la place à l'équipe */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: fade, background: `linear-gradient(180deg, ${C.bg} 0%, rgba(11,11,13,0.82) 35%, rgba(11,11,13,0.4) 70%, rgba(11,11,13,0) 100%)` }} />
  </div>
);

const Titre: React.FC<{ y: number; kicker: number; size: number }> = ({ y, kicker, size }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center' }}>
    <div style={{ fontFamily: TITLE, fontSize: kicker, lineHeight: 1, color: C.orange, letterSpacing: kicker * 0.08 }}>{up(TEXTE.surtitre)}</div>
    <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 0.95, color: C.ink, letterSpacing: size * 0.01, marginTop: kicker * 0.8 }}>{up(TEXTE.titre)}</div>
  </div>
);

// Bandeau orange des qualifiés : une ligne (carré) ou deux (story).
const Qualifies: React.FC<{ y: number; size: number; names?: number }> = ({ y, size, names }) => {
  const noms = TEXTE.qualifies.noms.map((n, i) => (
    <React.Fragment key={n}>
      {i > 0 && <span style={{ color: C.ink, margin: `0 ${(names ?? size) * 0.32}px` }}>•</span>}
      {up(n)}
    </React.Fragment>
  ));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, background: C.orange, color: C.bg, fontFamily: TITLE, textAlign: 'center', padding: `${size * 0.42}px 0 ${size * 0.46}px`, zIndex: 2 }}>
      {names ? (
        <>
          <div style={{ fontSize: size, lineHeight: 1, letterSpacing: size * 0.04 }}>{up(TEXTE.qualifies.texte)}</div>
          <div style={{ fontSize: names, lineHeight: 1, letterSpacing: names * 0.03, marginTop: size * 0.32 }}>{noms}</div>
        </>
      ) : (
        <div style={{ fontSize: size, lineHeight: 1, letterSpacing: size * 0.03, whiteSpace: 'nowrap' }}>
          {up(TEXTE.qualifies.texte)} {noms}
        </div>
      )}
    </div>
  );
};

type Marche = { n: number; label: string; noms: string[]; bg: string; fg: string; top: number };

// Podium : vice-champions à gauche, champions au centre, bronze à droite. Prénoms empilés sur chaque marche.
const Podium: React.FC<{ bottom: number; tops: [number, number, number]; num: number; label: number; names: number; pad: number }> = ({ bottom, tops, num, label, names, pad }) => {
  const [champ, vice, bronze] = TEXTE.bilan;
  const marches: Marche[] = [
    { n: vice.n, label: vice.label, noms: TEXTE.listes[1].noms, bg: C.ink, fg: C.bg, top: tops[0] },
    { n: champ.n, label: champ.label, noms: TEXTE.listes[0].noms, bg: C.orange, fg: C.bg, top: tops[1] },
    { n: bronze.n, label: bronze.label, noms: [], bg: C.bronze, fg: C.bg, top: tops[2] },
  ];
  return (
    <>
      {marches.map((m, i) => (
        <div key={m.label} style={{ position: 'absolute', left: i * 360, width: 360, top: m.top, height: bottom - m.top, background: m.bg, color: m.fg, textAlign: 'center', paddingTop: pad, boxSizing: 'border-box', boxShadow: '0 -14px 40px rgba(0,0,0,0.35)', zIndex: i === 1 ? 2 : 1 }}>
          <div style={{ fontFamily: TITLE, fontSize: num * (i === 1 ? 1.12 : i === 0 ? 1 : 0.92), lineHeight: 0.9 }}>{m.n}</div>
          <div style={{ fontFamily: TITLE, fontSize: label * (i === 2 ? 0.84 : 1), lineHeight: 1.05, letterSpacing: label * 0.04, marginTop: label * 0.2, whiteSpace: 'nowrap' }}>{up(m.label)}</div>
          {m.noms.length > 0 && (
            <>
              <div style={{ width: label * 1.3, height: 3, background: m.fg, opacity: 0.35, margin: `${label * 0.42}px auto ${label * 0.36}px` }} />
              {m.noms.map((n) => (
                <div key={n} style={{ fontFamily: BODY, fontWeight: 700, fontSize: names, lineHeight: 1.2 }}>{n}</div>
              ))}
            </>
          )}
        </div>
      ))}
    </>
  );
};

const Signature: React.FC<{ y: number; logo: number; name: number; site: number }> = ({ y, logo, name, site }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: logo * 0.3 }}>
    <Img src={staticFile('brand/bab-sticker.png')} style={{ height: logo, width: (logo * 1014) / 900 }} />
    <div style={{ fontFamily: TITLE, fontSize: name, color: C.ink, letterSpacing: name * 0.05, lineHeight: 1 }}>{up(TEXTE.club)}</div>
    <div style={{ width: 2, height: name * 0.9, background: C.orange }} />
    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: site, color: C.orange, letterSpacing: site * 0.04, lineHeight: 1 }}>{TEXTE.site}</div>
  </div>
);

export const Carre: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Titre y={30} kicker={36} size={112} />
    <Equipe y={250} h={720} cy={0.585} fade={190} />
    <Qualifies y={212} size={27} />
    <Podium bottom={1014} tops={[722, 648, 792]} num={100} label={30} names={23} pad={18} />
    <Signature y={1028} logo={40} name={22} site={19} />
    <Grain />
  </AbsoluteFill>
);

// Story : zone sûre Instagram respectée (rien d'important au-dessus de 220 px ni sous 1700 px).
export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Titre y={232} kicker={46} size={150} />
    <Equipe y={560} h={800} cy={0.56} fade={240} />
    <Qualifies y={470} size={31} names={56} />
    <Podium bottom={1632} tops={[1150, 1050, 1236]} num={160} label={40} names={33} pad={26} />
    <Signature y={1650} logo={52} name={28} site={23} />
    <Grain />
  </AbsoluteFill>
);
