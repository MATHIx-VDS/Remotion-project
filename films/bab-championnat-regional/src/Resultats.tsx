// « Championnat régional — Les résultats » : visuel carré 1080×1080 (post) et story 1080×1920.
// Concept « nuit de victoire » : le vrai moment de la victoire (l'arbitre lève le bras du boxeur de la
// Boxe Académie, photo détourée par scripts/detourage.py) sous un projecteur, des confettis dorés,
// et le bilan sur de vraies médailles or, argent et bronze. Titre en or, bandeau des qualifiés pour la France.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { TEXTE } from './data';

const C = { bg: '#09090B', orange: '#FF5A1F', ink: '#F4F1EC', soft: 'rgba(244,241,236,0.74)', gold: '#E9C46A' };
const TITLE = "'Anton', 'Impact', sans-serif";
const BODY = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
const up = (s: string) => s.toLocaleUpperCase('fr-FR');
// recadrage détouré : 700×860 ; le poing levé est à x≈0,443, y≈45 ; les pieds à y≈805
const VIC = { file: 'photos/victoire-detoure.png', w: 700, h: 860, poingX: 0.443, haut: 45, bas: 805 };

const OR_TEXTE: React.CSSProperties = {
  backgroundImage: 'linear-gradient(180deg, #FFF4CC 0%, #F6D373 36%, #C9952F 52%, #EFC65E 70%, #FFE8A6 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

// Générateur pseudo-aléatoire à graine : les confettis sont identiques à chaque rendu.
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const TEINTES = ['#F6D373', '#E2B23F', '#FFF1C4', '#C9952F', '#FF5A1F', '#F4F1EC'];

const Confettis: React.FC<{ seed: number; n: number; zone: [number, number, number, number]; taille: number; flou?: number; opacite?: number; eviter?: [number, number, number, number][] }> = ({ seed, n, zone, taille, flou = 0, opacite = 1, eviter = [] }) => {
  const r = rng(seed);
  const pieces = [];
  for (let i = 0; pieces.length < n && i < n * 6; i++) {
    const x = zone[0] + r() * (zone[2] - zone[0]);
    const y = zone[1] + r() * (zone[3] - zone[1]);
    const w = taille * (0.55 + r() * 0.9);
    const forme = r();
    const rot = r() * 360;
    const couleur = TEINTES[Math.floor(r() * TEINTES.length)];
    const flip = 0.25 + r() * 0.75; // confetti vu plus ou moins de profil
    if (eviter.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)) continue;
    pieces.push(
      <div
        key={i}
        style={{
          position: 'absolute', left: x, top: y, width: w, height: forme < 0.2 ? w : w * 0.42,
          borderRadius: forme < 0.2 ? '50%' : 1, background: couleur, opacity: opacite,
          transform: `rotate(${rot}deg) scaleY(${flip})`, filter: flou ? `blur(${flou}px)` : undefined,
        }}
      />,
    );
  }
  return <>{pieces}</>;
};

// Projecteur : faisceau chaud depuis le haut, halo sur le poing levé, flaque de lumière au sol.
const Projecteur: React.FC<{ x: number; poingY: number; solY: number; largeurSol: number }> = ({ x, poingY, solY, largeurSol }) => (
  <>
    <div style={{ position: 'absolute', left: x - largeurSol * 0.8, width: largeurSol * 1.6, top: -40, height: solY + 80, background: 'linear-gradient(180deg, rgba(255,226,165,0.42) 0%, rgba(255,214,150,0.16) 55%, rgba(255,214,150,0.04) 100%)', clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)', filter: 'blur(16px)' }} />
    <div style={{ position: 'absolute', left: x - 260, top: poingY - 220, width: 520, height: 440, background: 'radial-gradient(closest-side, rgba(255,224,160,0.35), rgba(255,224,160,0))' }} />
    <div style={{ position: 'absolute', left: x - largeurSol * 0.75, top: solY - 50, width: largeurSol * 1.5, height: 100, background: 'radial-gradient(closest-side, rgba(255,205,130,0.45), rgba(255,205,130,0))' }} />
  </>
);

const Victoire: React.FC<{ x: number; poingY: number; hauteur: number }> = ({ x, poingY, hauteur }) => {
  const k = hauteur / (VIC.bas - VIC.haut);
  const w = VIC.w * k;
  return (
    <Img src={staticFile(VIC.file)} style={{ position: 'absolute', left: x - VIC.poingX * w, top: poingY - VIC.haut * k, width: w, height: VIC.h * k, filter: 'drop-shadow(0 0 28px rgba(255,200,120,0.22))' }} />
  );
};

const Grain: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundSize: '1080px 1920px', mixBlendMode: 'overlay', opacity: 0.08, pointerEvents: 'none' }} />
);

const Titre: React.FC<{ y: number; kicker: number; size: number }> = ({ y, kicker, size }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center' }}>
    <div style={{ fontFamily: TITLE, fontSize: kicker, lineHeight: 1, color: C.ink, letterSpacing: kicker * 0.2 }}>{up(TEXTE.surtitre)}</div>
    <div style={{ display: 'inline-block', fontFamily: TITLE, fontSize: size, lineHeight: 1.04, letterSpacing: size * 0.01, marginTop: kicker * 0.5, whiteSpace: 'nowrap', ...OR_TEXTE, filter: 'drop-shadow(0 6px 22px rgba(0,0,0,0.65))' }}>
      {up(TEXTE.titre)}
    </div>
  </div>
);

// Bandeau orange des qualifiés, marqué d'un petit drapeau tricolore (championnats de France).
const Qualifies: React.FC<{ y: number; size: number; names: number }> = ({ y, size, names }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, background: C.orange, color: C.bg, fontFamily: TITLE, textAlign: 'center', padding: `${size * 0.45}px 0 ${size * 0.5}px`, boxShadow: '0 14px 40px rgba(0,0,0,0.6)' }}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.45, fontSize: size, lineHeight: 1, letterSpacing: size * 0.05 }}>
      <div style={{ display: 'flex', height: size * 0.62, boxShadow: '0 0 0 1.5px rgba(11,11,13,0.6)' }}>
        {['#1E3FA0', '#FFFFFF', '#E1262B'].map((c) => <div key={c} style={{ width: size * 0.3, background: c }} />)}
      </div>
      {up(TEXTE.qualifies.texte)}
    </div>
    <div style={{ fontSize: names, lineHeight: 1, letterSpacing: names * 0.03, marginTop: size * 0.32 }}>
      {TEXTE.qualifies.noms.map((n, i) => (
        <React.Fragment key={n}>
          {i > 0 && <span style={{ color: C.ink, margin: `0 ${names * 0.3}px` }}>•</span>}
          {up(n)}
        </React.Fragment>
      ))}
    </div>
  </div>
);

// Médaille en SVG : ruban orange et noir aux couleurs du club, disque métallique, chiffre gravé.
const METAUX = {
  or: { hi: '#FFF1B8', mid: '#E6B53C', lo: '#8A6212', ink: '#5E410A' },
  argent: { hi: '#FFFFFF', mid: '#C7CCD3', lo: '#676D75', ink: '#3F444B' },
  bronze: { hi: '#F8D2AC', mid: '#C47B45', lo: '#683616', ink: '#4A230C' },
};
const Medaille: React.FC<{ d: number; ruban: number; metal: keyof typeof METAUX; n: number }> = ({ d, ruban, metal, n }) => {
  const m = METAUX[metal];
  const id = `med-${metal}-${d}`;
  const r = d / 2;
  const cx = r + d * 0.1;
  const cy = ruban + r;
  const W = d * 1.2;
  const sw = d * 0.27;
  const sangle = (xt: number, ombre: boolean) => {
    const xb = cx;
    const yb = ruban + d * 0.12;
    const pts = (w: number) => `${xt - w / 2},0 ${xt + w / 2},0 ${xb + w / 2},${yb} ${xb - w / 2},${yb}`;
    return (
      <g>
        <polygon points={pts(sw)} fill={ombre ? '#C9441A' : C.orange} />
        <polygon points={pts(sw * 0.3)} fill="#111" />
      </g>
    );
  };
  return (
    <svg width={W} height={ruban + d + 4} viewBox={`0 0 ${W} ${ruban + d + 4}`} style={{ overflow: 'visible', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))' }}>
      <defs>
        <radialGradient id={`${id}-f`} cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor={m.hi} />
          <stop offset="48%" stopColor={m.mid} />
          <stop offset="100%" stopColor={m.lo} />
        </radialGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={m.hi} />
          <stop offset="45%" stopColor={m.lo} />
          <stop offset="75%" stopColor={m.mid} />
          <stop offset="100%" stopColor={m.hi} />
        </linearGradient>
      </defs>
      {sangle(cx + d * 0.34, true)}
      {sangle(cx - d * 0.34, false)}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-b)`} />
      <circle cx={cx} cy={cy} r={r * 0.86} fill={`url(#${id}-f)`} />
      <circle cx={cx} cy={cy} r={r * 0.74} fill="none" stroke={m.lo} strokeOpacity={0.5} strokeWidth={d * 0.012} />
      <circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke={m.hi} strokeOpacity={0.45} strokeWidth={d * 0.008} />
      <text x={cx + d * 0.012} y={cy + d * 0.19 + d * 0.014} textAnchor="middle" fontFamily="Anton" fontSize={d * 0.52} fill={m.hi} fillOpacity={0.75}>{n}</text>
      <text x={cx} y={cy + d * 0.19} textAnchor="middle" fontFamily="Anton" fontSize={d * 0.52} fill={m.ink}>{n}</text>
    </svg>
  );
};

// Les trois médailles côte à côte (argent, or au centre et plus grande, bronze), avec catégorie et prénoms.
const Medailles: React.FC<{ y: number; d: number; ruban: number; label: number; names: number; deuxLignes?: boolean }> = ({ y, d, ruban, label, names, deuxLignes }) => {
  const [champ, vice, bronze] = TEXTE.bilan;
  const items = [
    { metal: 'argent' as const, b: vice, noms: TEXTE.listes[1].noms, k: 0.86, dy: d * 0.1 },
    { metal: 'or' as const, b: champ, noms: TEXTE.listes[0].noms, k: 1, dy: 0 },
    { metal: 'bronze' as const, b: bronze, noms: [] as string[], k: 0.8, dy: d * 0.16 },
  ];
  return (
    <div style={{ position: 'absolute', left: 20, right: 20, top: y, display: 'flex' }}>
      {items.map((it) => (
        <div key={it.metal} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: it.dy }}>
          <Medaille d={d * it.k} ruban={ruban} metal={it.metal} n={it.b.n} />
          <div style={{ fontFamily: TITLE, fontSize: label, lineHeight: 1, color: it.metal === 'or' ? C.gold : C.ink, letterSpacing: label * 0.05, marginTop: label * 0.4, whiteSpace: 'nowrap' }}>{up(it.b.label)}</div>
          {it.noms.length > 0 && (
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: names, lineHeight: 1.3, color: C.soft, marginTop: names * 0.35, textAlign: 'center', padding: '0 6px' }}>
              {deuxLignes
                ? [it.noms.slice(0, Math.ceil(it.noms.length / 2)), it.noms.slice(Math.ceil(it.noms.length / 2))].map((l) => <div key={l[0]}>{l.join(' · ')}</div>)
                : it.noms.join(' · ')}
            </div>
          )}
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
  <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 540px 330px, #1A1410 0%, ${C.bg} 70%)`, overflow: 'hidden' }}>
    <Projecteur x={505} poingY={190} solY={602} largeurSol={360} />
    <Confettis seed={7} n={70} zone={[0, 150, 1080, 600]} taille={15} eviter={[[330, 170, 760, 620], [130, 0, 950, 215]]} />
    <Confettis seed={21} n={14} zone={[0, 120, 1080, 620]} taille={30} flou={4} opacite={0.75} eviter={[[200, 100, 880, 640]]} />
    <Titre y={22} kicker={28} size={142} />
    <Victoire x={505} poingY={178} hauteur={424} />
    <Qualifies y={618} size={23} names={44} />
    <Medailles y={752} d={124} ruban={34} label={25} names={19} />
    <Signature y={1022} logo={42} name={22} site={18} />
    <Grain />
  </AbsoluteFill>
);

// Story : zone sûre Instagram respectée (rien d'important au-dessus de 220 px ni sous 1700 px).
export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(1100px 1100px at 540px 700px, #1A1410 0%, ${C.bg} 70%)`, overflow: 'hidden' }}>
    <Projecteur x={505} poingY={470} solY={1132} largeurSol={520} />
    <Confettis seed={3} n={110} zone={[0, 0, 1080, 1140]} taille={20} eviter={[[300, 440, 760, 1150], [30, 215, 1050, 490]]} />
    <Confettis seed={11} n={18} zone={[0, 80, 1080, 1150]} taille={40} flou={5} opacite={0.7} eviter={[[180, 200, 900, 1160], [0, 215, 1080, 490]]} />
    <Titre y={238} kicker={38} size={176} />
    <Victoire x={505} poingY={452} hauteur={680} />
    <Qualifies y={1150} size={29} names={56} />
    <Medailles y={1296} d={164} ruban={42} label={34} names={26} deuxLignes />
    <Signature y={1642} logo={52} name={27} site={22} />
    <Grain />
  </AbsoluteFill>
);
