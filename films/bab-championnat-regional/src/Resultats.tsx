// « Championnat régional — Les résultats » : visuel carré 1080×1080 (post) et story 1080×1920.
// Concept « affiche de club » : l'équipe détourée (scripts/detourage.py) se tient devant un très grand
// « RÉSULTATS » orange, sur un fond noir éclairé d'une lumière chaude. Trois plans : le titre derrière,
// l'équipe, puis le bandeau des qualifiés devant les jambes. Le bilan et les prénoms viennent dessous.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { TEXTE } from './data';

const C = { bg: '#0B0B0D', orange: '#FF5A1F', ink: '#F4F1EC', soft: 'rgba(244,241,236,0.72)', rule: 'rgba(244,241,236,0.18)' };
const MEDAILLE = ['#E0B24F', '#C9CED6', '#C07A44'];
const TITLE = "'Anton', 'Impact', sans-serif";
const BODY = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
const up = (s: string) => s.toLocaleUpperCase('fr-FR');
const TEAM = { file: 'photos/groupe-detoure.png', w: 1600, h: 1200 };

// Fond : noir, halo chaud derrière l'équipe, fines diagonales qui s'effacent vers les bords, grain.
const Fond: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ background: `radial-gradient(${r}px ${r * 0.8}px at ${cx}px ${cy}px, rgba(255,90,31,0.42) 0%, rgba(255,90,31,0.16) 38%, rgba(255,90,31,0) 72%)` }} />
    <AbsoluteFill
      style={{
        backgroundImage: 'repeating-linear-gradient(120deg, rgba(244,241,236,0.06) 0 2px, transparent 2px 24px)',
        WebkitMaskImage: `radial-gradient(${r * 1.1}px ${r * 0.85}px at ${cx}px ${cy}px, #000 0%, transparent 75%)`,
        maskImage: `radial-gradient(${r * 1.1}px ${r * 0.85}px at ${cx}px ${cy}px, #000 0%, transparent 75%)`,
      }}
    />
  </>
);

const Grain: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundSize: '1080px 1920px', mixBlendMode: 'overlay', opacity: 0.09, pointerEvents: 'none' }} />
);

// L'équipe détourée, toute la largeur ; le bas des jambes se fond dans le noir.
const Equipe: React.FC<{ y: number; w: number; fadeFrom: number; fadeTo: number }> = ({ y, w, fadeFrom, fadeTo }) => {
  const h = (w * TEAM.h) / TEAM.w;
  return (
    <>
      <Img src={staticFile(TEAM.file)} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w, height: h, filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.55))' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: fadeFrom, height: fadeTo - fadeFrom, background: `linear-gradient(180deg, rgba(11,11,13,0) 0%, rgba(11,11,13,0.85) 60%, ${C.bg} 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: fadeTo, bottom: 0, background: C.bg }} />
    </>
  );
};

// Titre : surtitre, puis le mot géant (placé derrière l'équipe).
const Surtitre: React.FC<{ y: number; size: number }> = ({ y, size }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: TITLE, fontSize: size, lineHeight: 1, color: C.ink, letterSpacing: size * 0.16 }}>
    {up(TEXTE.surtitre)}
  </div>
);
const MotGeant: React.FC<{ y: number; size: number; texte: string; color?: string }> = ({ y, size, texte, color = C.orange }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: TITLE, fontSize: size, lineHeight: 1, color, letterSpacing: size * 0.005, whiteSpace: 'nowrap' }}>
    {up(texte)}
  </div>
);

// Bandeau blanc cassé des qualifiés, devant l'équipe.
const Qualifies: React.FC<{ y: number; size: number; names?: number }> = ({ y, size, names }) => {
  const noms = TEXTE.qualifies.noms.map((n, i) => (
    <React.Fragment key={n}>
      {i > 0 && <span style={{ color: C.orange, margin: `0 ${(names ?? size) * 0.3}px` }}>•</span>}
      <span style={{ color: C.orange }}>{up(n)}</span>
    </React.Fragment>
  ));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, background: C.ink, color: C.bg, fontFamily: TITLE, textAlign: 'center', padding: `${size * 0.4}px 0 ${size * 0.44}px`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)' }}>
      {names ? (
        <>
          <div style={{ fontSize: size, lineHeight: 1, letterSpacing: size * 0.05 }}>{up(TEXTE.qualifies.texte)}</div>
          <div style={{ fontSize: names, lineHeight: 1, letterSpacing: names * 0.03, marginTop: size * 0.3 }}>{noms}</div>
        </>
      ) : (
        <div style={{ fontSize: size, lineHeight: 1, letterSpacing: size * 0.03, whiteSpace: 'nowrap' }}>
          {up(TEXTE.qualifies.texte)} {noms}
        </div>
      )}
    </div>
  );
};

// Bilan en tableau, une ligne par médaille (chiffre, catégorie, prénoms).
const Tableau: React.FC<{ y: number; x: number; w: number; num: number; label: number; names: number; row: number }> = ({ y, x, w, num, label, names, row }) => {
  const noms = [TEXTE.listes[0].noms, TEXTE.listes[1].noms, []];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w }}>
      {TEXTE.bilan.map((b, i) => (
        <div key={b.label} style={{ display: 'flex', alignItems: 'center', height: row, borderTop: i ? `1px solid ${C.rule}` : 'none' }}>
          <div style={{ width: num * 0.95, flexShrink: 0, fontFamily: TITLE, fontSize: num, lineHeight: 0.9, color: C.ink, textAlign: 'center' }}>{b.n}</div>
          <div style={{ width: 2, alignSelf: 'stretch', margin: `${row * 0.2}px ${label * 0.6}px`, background: MEDAILLE[i] }} />
          <div>
            <div style={{ fontFamily: TITLE, fontSize: label, lineHeight: 1, color: C.orange, letterSpacing: label * 0.05 }}>{up(b.label)}</div>
            {noms[i].length > 0 && (
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: names, lineHeight: 1.2, color: C.soft, marginTop: names * 0.35 }}>
                {noms[i].join(' · ')}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const Signature: React.FC<{ y: number; logo: number; name: number; site: number }> = ({ y, logo, name, site }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: logo * 0.3 }}>
    <Img src={staticFile('brand/bab-sticker.png')} style={{ height: logo, width: (logo * 1014) / 900 }} />
    <div style={{ fontFamily: TITLE, fontSize: name, color: C.ink, letterSpacing: name * 0.06, lineHeight: 1 }}>{up(TEXTE.club)}</div>
    <div style={{ width: 2, height: name * 0.9, background: C.orange }} />
    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: site, color: C.orange, letterSpacing: site * 0.04, lineHeight: 1 }}>{TEXTE.site}</div>
  </div>
);

export const Carre: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Fond cx={540} cy={360} r={640} />
    <Surtitre y={22} size={32} />
    <MotGeant y={94} size={176} texte={TEXTE.titre} />
    <Equipe y={18} w={1080} fadeFrom={540} fadeTo={680} />
    <Qualifies y={612} size={27} />
    <Tableau y={674} x={70} w={940} num={92} label={32} names={23} row={100} />
    <Signature y={996} logo={48} name={24} site={20} />
    <Grain />
  </AbsoluteFill>
);

// Story : zone sûre Instagram respectée (rien d'important au-dessus de 220 px ni sous 1700 px).
export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Fond cx={540} cy={700} r={900} />
    <Surtitre y={238} size={44} />
    <MotGeant y={300} size={140} texte="Les" color={C.ink} />
    <MotGeant y={444} size={262} texte="Résultats" />
    <Equipe y={388} w={1080} fadeFrom={900} fadeTo={1060} />
    <Qualifies y={990} size={31} names={58} />
    <Tableau y={1150} x={64} w={952} num={124} label={44} names={30} row={146} />
    <Signature y={1624} logo={56} name={29} site={24} />
    <Grain />
  </AbsoluteFill>
);
