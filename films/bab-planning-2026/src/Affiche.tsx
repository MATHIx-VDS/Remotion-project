/* Affiche du planning de la semaine (image fixe pour Instagram) : post 4:5 et story 9:16.
   Source : data/planning-site.json, copie du planning en ligne de boxe-academie.fr (scripts/fetch-planning.py).
   Même design que le Reel planning : fond sombre, Oswald pour les titres, Inter pour le texte, orange du club. */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import site from '../data/planning-site.json';
import { COPY, SEASON } from '../data/planning';
import { Grain, Vignette } from './components/Atmosphere';
import { C, FONT, rgba } from './theme';

type Session = { day: number; start: number; dur: number; name: string; note: string; level: string; cat: string };
const SESSIONS = site.sessions as Session[];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const SPLIT = [[0, 1, 2], [3, 4, 5, 6]]; // colonnes : lundi → mercredi | jeudi → dimanche
const PHONE = '06 77 87 46 25'; // numéro principal du club (pages Accueil et Contact du site)
const ADDRESS = '39 bis avenue Ribot · 19100 Brive-la-Gaillarde';

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** Largeur approximative d'un texte en Inter (pour choisir la ligne de la précision et réduire si besoin). */
const textW = (s: string, size: number) => s.length * size * 0.52;

type Geo = {
  s: number; top: number; logoH: number; title: number; stack: boolean; // stack : sous-titre sous « PLANNING » (story)
  gridTop: number; dayHead: number; row: number; cardH: number; dayGap: number; footer: number;
};
const X0 = 60;
const COL_W = 465;
const COLS = [X0, 1080 - X0 - COL_W];

const POST: Geo = { s: 1, top: 46, logoH: 150, title: 118, stack: false, gridTop: 258, dayHead: 46, row: 49, cardH: 44, dayGap: 16, footer: 1246 };
const STORY: Geo = { s: 1.15, top: 196, logoH: 182, title: 146, stack: true, gridTop: 496, dayHead: 54, row: 60, cardH: 54, dayGap: 20, footer: 1680 };

const Card: React.FC<{ x: number; y: number; g: Geo; c: Session }> = ({ x, y, g, c }) => {
  const s = g.s;
  const nameSize = 20 * s;
  const subSize = 14 * s;
  const textLeft = 88 * s;
  const avail = COL_W - textLeft - 12 * s;
  // la précision (« Amateur », « Loisir »…) suit le nom si la place le permet, sinon elle passe en 2e ligne
  const parts = c.note ? c.note.split(' · ') : [];
  let k = 0;
  while (k < parts.length && textW([c.name, ...parts.slice(0, k + 1)].join(' · '), nameSize) <= avail) k++;
  const inline = parts.slice(0, k).join(' · ');
  const sub = [c.level, ...parts.slice(k)].filter(Boolean).join(' · ');
  const subFit = Math.min(subSize, (avail / Math.max(1, textW(sub, 1))) * 0.98);
  const two = !!sub;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: COL_W, height: g.cardH, borderRadius: 10 * s,
        background: `linear-gradient(180deg, ${rgba('#FFFFFF', 0.055)}, ${rgba('#FFFFFF', 0.025)})`,
        border: `1px solid ${C.cardLine}`, boxShadow: '0 8px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
        fontFamily: FONT.ui, color: C.white,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 9 * s, bottom: 9 * s, width: 3 * s, borderRadius: 2, background: rgba(C.orange, 0.9) }} />
      <div style={{ position: 'absolute', left: 15 * s, top: 4 * s, fontWeight: 700, fontSize: 20 * s, color: C.orange, fontVariantNumeric: 'tabular-nums' }}>{hhmm(c.start)}</div>
      <div style={{ position: 'absolute', left: 15 * s, top: 27 * s, fontWeight: 500, fontSize: 12.5 * s, color: C.faint, fontVariantNumeric: 'tabular-nums' }}>{hhmm(c.start + c.dur)}</div>
      <div
        style={{
          position: 'absolute', left: textLeft, right: 12 * s, top: two ? 4 * s : (g.cardH - nameSize * 1.2) / 2, fontWeight: 600, fontSize: nameSize,
          lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}
      >
        {c.name}
        {inline && <span style={{ fontWeight: 500, color: C.muted }}> · {inline}</span>}
      </div>
      {two && (
        <div style={{ position: 'absolute', left: textLeft, right: 12 * s, top: 27 * s, fontWeight: 500, fontSize: subFit, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {sub}
        </div>
      )}
    </div>
  );
};

const Week: React.FC<{ g: Geo }> = ({ g }) => {
  const s = g.s;
  const out: React.ReactNode[] = [];
  let ends: number[] = [];
  SPLIT.forEach((days, ci) => {
    let y = g.gridTop;
    days.forEach((d) => {
      const list = SESSIONS.filter((x) => x.day === d);
      out.push(
        <div key={`h${d}`} style={{ position: 'absolute', left: COLS[ci], top: y + 4 * s, display: 'flex', alignItems: 'baseline', gap: 10 * s }}>
          <span style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: 26 * s, letterSpacing: '0.04em', color: C.white, textTransform: 'uppercase' }}>{DAYS[d]}</span>
          <span style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 12.5 * s, letterSpacing: '0.1em', color: C.faint, textTransform: 'uppercase' }}>
            {list.length} cours
          </span>
        </div>,
      );
      list.forEach((c, i) => out.push(<Card key={`${d}-${i}`} x={COLS[ci]} y={y + g.dayHead + i * g.row} g={g} c={c} />));
      y += g.dayHead + list.length * g.row + g.dayGap;
    });
    ends = [...ends, y - g.dayGap - (g.row - g.cardH)];
  });
  // encart « essai » dans la place libre en bas de la 2e colonne, aligné sur la fin de la 1re
  const ctaTop = ends[1] + 22 * s;
  const ctaH = ends[0] - ctaTop;
  out.push(
    <div
      key="cta"
      style={{
        position: 'absolute', left: COLS[1], top: ctaTop, width: COL_W, height: ctaH, borderRadius: 14 * s, border: `2px solid ${C.orange}`,
        background: `linear-gradient(135deg, ${rgba(C.orange, 0.2)}, ${rgba(C.orange, 0.06)})`, boxShadow: `0 0 40px ${rgba(C.orange, 0.18)}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 * s,
      }}
    >
      <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: Math.min(31 * s, 33), letterSpacing: '0.03em', color: C.white, textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.orange }}>2</span> séances d'essai offertes
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 19 * s, color: C.white, letterSpacing: '0.02em', fontVariantNumeric: 'tabular-nums' }}>
        {PHONE} <span style={{ color: C.orange }}>·</span> {COPY.club.site}
      </div>
    </div>,
  );
  return <>{out}</>;
};

const Affiche: React.FC<{ g: Geo }> = ({ g }) => {
  const s = g.s;
  const logoW = g.logoH * (1014 / 900);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(55% 30% at 88% 4%, ${rgba(C.orange, 0.16)}, transparent 70%), radial-gradient(60% 35% at 0% 100%, ${rgba(C.orange, 0.08)}, transparent 70%)`,
        }}
      />
      {/* en-tête : club, PLANNING, saison, logo détouré */}
      <div style={{ position: 'absolute', left: X0, top: g.top, fontFamily: FONT.title, fontWeight: 600, fontSize: 27 * s, letterSpacing: '0.05em', color: C.white }}>
        {COPY.club.name[0]} <span style={{ color: C.orange }}>{COPY.club.name[1]}</span> {COPY.club.name[2]}
      </div>
      <div style={{ position: 'absolute', left: X0 - 4, top: g.top + 36 * s, display: 'flex', alignItems: 'flex-end', gap: 22 * s }}>
        <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: g.title, lineHeight: 1, color: C.white, letterSpacing: '0.005em' }}>PLANNING</div>
        {!g.stack && (
          <div style={{ paddingBottom: g.title * 0.1, display: 'flex', flexDirection: 'column', gap: 6 * s }}>
            <div style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: 40 * s, lineHeight: 1, color: C.orange, letterSpacing: '0.02em' }}>DES COURS</div>
            <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 15.5 * s, letterSpacing: '0.14em', color: C.muted }}>SAISON {SEASON} · 7J/7</div>
          </div>
        )}
      </div>
      {g.stack && (
        <div style={{ position: 'absolute', left: X0, top: g.top + 36 * s + g.title + 14, display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: 44, lineHeight: 1, color: C.orange, letterSpacing: '0.02em' }}>DES COURS</span>
          <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 19, letterSpacing: '0.14em', color: C.muted }}>SAISON {SEASON} · 7J/7</span>
        </div>
      )}
      <Img
        src={staticFile('brand/bab-sticker.png')}
        style={{ position: 'absolute', right: X0 - 6, top: g.top - 4, height: g.logoH, width: logoW, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.6))' }}
      />
      <div style={{ position: 'absolute', left: X0, top: g.gridTop - 22 * s, width: 1080 - 2 * X0, height: 1, background: C.cardLine }} />
      <div style={{ position: 'absolute', left: X0, top: g.gridTop - 23 * s, width: 64 * s, height: 3, background: C.orange }} />

      <Week g={g} />

      <div style={{ position: 'absolute', left: 0, width: 1080, top: g.footer, textAlign: 'center', fontFamily: FONT.ui, color: C.muted }}>
        <div style={{ fontWeight: 600, fontSize: 18 * s, letterSpacing: '0.04em', color: C.white }}>{ADDRESS}</div>
        <div style={{ marginTop: 8 * s, fontWeight: 500, fontSize: 15 * s, color: C.faint }}>
          Deux cours à la même heure ont lieu en parallèle, chacun dans son espace de combat.
        </div>
      </div>
      <Vignette strength={0.35} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

export const AffichePost: React.FC = () => <Affiche g={POST} />;
export const AfficheStory: React.FC = () => <Affiche g={STORY} />;
