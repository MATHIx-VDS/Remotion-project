/* « Planning du jour » : une image par jour de la semaine (post 4:5 et story 9:16), plus une image « pas de cours ».
   Sans date : les images resservent chaque semaine. Source : data/planning-site.json (planning en ligne du site).
   Même charte que l'affiche de la semaine : fond sombre, Oswald pour les titres, Inter pour le texte, orange du club. */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import site from '../data/planning-site.json';
import { COPY, SEASON } from '../data/planning';
import { Grain, Vignette } from './components/Atmosphere';
import { C, FONT, rgba } from './theme';

type Session = { day: number; start: number; dur: number; name: string; note: string; level: string; cat: string };
export const SESSIONS = site.sessions as Session[];
export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const REPOS = 7; // jour « pas de cours » (fermeture, vacances, férié)
const PHONE = '06 77 87 46 25'; // numéro principal du club (pages Accueil et Contact du site)
const ADDRESS = '39 bis avenue Ribot · 19100 Brive-la-Gaillarde';

export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const textW = (s: string, size: number, k = 0.52) => s.length * size * k;

type Geo = { H: number; top: number; logoH: number; dayMax: number; bodyTop: number; bodyBottom: number; cardMax: number; footer: number; s: number };
const POST: Geo = { H: 1350, top: 50, logoH: 158, dayMax: 196, bodyTop: 440, bodyBottom: 1150, cardMax: 132, footer: 1176, s: 1 };
const STORY: Geo = { H: 1920, top: 200, logoH: 184, dayMax: 232, bodyTop: 650, bodyBottom: 1560, cardMax: 168, footer: 1596, s: 1.12 };
const X0 = 60;
const WIDTH = 1080 - 2 * X0;

/** Une carte de cours ; tout est proportionnel à sa hauteur h (7 cours le mercredi, 1 le dimanche). */
const Card: React.FC<{ c: Session; y: number; h: number }> = ({ c, y, h }) => {
  const k = Math.max(0.74, Math.min(1.15, h / 120));
  const nameSize = 46 * k;
  const pill = c.level.toUpperCase();
  const pillSize = Math.max(19 * k, 17);
  const pillW = textW(pill, pillSize, 0.68) + 34 * k;
  const nameLeft = 236 * k;
  const nameW = WIDTH - nameLeft - pillW - 56 * k;
  const noteSize = Math.min(25 * k, (nameW / Math.max(1, textW(c.note, 1))) * 0.98);
  return (
    <div
      style={{
        position: 'absolute', left: X0, top: y, width: WIDTH, height: h, borderRadius: 16 * k,
        background: `linear-gradient(180deg, ${rgba('#FFFFFF', 0.065)}, ${rgba('#FFFFFF', 0.03)})`,
        border: `1px solid ${C.cardLine}`, boxShadow: '0 12px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07)', color: C.white,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: h * 0.2, bottom: h * 0.2, width: 5 * k, borderRadius: 3, background: C.orange }} />
      {/* horaire : début en grand, fin en dessous */}
      <div style={{ position: 'absolute', left: 30 * k, top: 0, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 44 * k, lineHeight: 1, color: C.orange, fontVariantNumeric: 'tabular-nums' }}>{hhmm(c.start)}</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 21 * k, marginTop: 6 * k, color: C.faint, fontVariantNumeric: 'tabular-nums' }}>
          jusqu'à {hhmm(c.start + c.dur)}
        </div>
      </div>
      {/* discipline et précision */}
      <div style={{ position: 'absolute', left: nameLeft, width: nameW, top: 0, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 * k }}>
        <div style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: nameSize, lineHeight: 1.05, textTransform: 'uppercase', letterSpacing: '0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {c.name}
        </div>
        {c.note && <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: noteSize, color: C.muted, whiteSpace: 'nowrap' }}>{c.note}</div>}
      </div>
      {/* public */}
      {pill && (
        <div style={{ position: 'absolute', right: 26 * k, top: 0, height: h, display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              padding: `${8 * k}px ${16 * k}px ${7 * k}px`, borderRadius: 999, border: `2px solid ${rgba(C.orange, 0.85)}`, background: rgba(C.orange, 0.1),
              fontFamily: FONT.ui, fontWeight: 700, fontSize: pillSize, letterSpacing: '0.08em', color: C.white, whiteSpace: 'nowrap',
            }}
          >
            {pill}
          </div>
        </div>
      )}
    </div>
  );
};

const Jour: React.FC<{ day: number; g: Geo }> = ({ day, g }) => {
  const s = g.s;
  const repos = day === REPOS;
  const list = repos ? [] : SESSIONS.filter((x) => x.day === day);
  const dayLabel = repos ? "AUJOURD'HUI" : DAYS[day].toUpperCase();
  const daySize = Math.min(g.dayMax, 770 / (dayLabel.length * 0.56));
  const logoW = g.logoH * (1014 / 900);
  const parallel = list.some((a, i) => list.some((b, j) => i !== j && a.start === b.start));
  // cartes : hauteur qui dépend du nombre de cours, pile centrée verticalement dans la zone utile
  const gap = 16 * s;
  const avail = g.bodyBottom - g.bodyTop;
  const h = list.length ? Math.min(g.cardMax, (avail - gap * (list.length - 1)) / list.length) : 0;
  const stackH = list.length * h + Math.max(0, list.length - 1) * gap;
  const y0 = g.bodyTop + (avail - stackH) / 2;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 32% at 90% 3%, ${rgba(C.orange, 0.18)}, transparent 70%), radial-gradient(70% 40% at 0% 100%, ${rgba('#C93C0A', 0.14)}, transparent 70%)`,
        }}
      />
      {/* en-tête */}
      <div style={{ position: 'absolute', left: X0, top: g.top, fontFamily: FONT.title, fontWeight: 600, fontSize: 28 * s, letterSpacing: '0.05em', color: C.white }}>
        {COPY.club.name[0]} <span style={{ color: C.orange }}>{COPY.club.name[1]}</span> {COPY.club.name[2]}
      </div>
      <div style={{ position: 'absolute', left: X0, top: g.top + 50 * s, fontFamily: FONT.title, fontWeight: 600, fontSize: 60 * s, lineHeight: 1, color: C.white, letterSpacing: '0.02em' }}>
        {repos ? 'PAS DE COURS' : 'PLANNING DU'}
      </div>
      <div style={{ position: 'absolute', left: X0 - 6, top: g.top + 112 * s, fontFamily: FONT.title, fontWeight: 700, fontSize: daySize, lineHeight: 1, color: C.orange, letterSpacing: '0.005em', textShadow: `0 0 60px ${rgba(C.orange, 0.25)}` }}>
        {dayLabel}
      </div>
      <Img src={staticFile('brand/bab-sticker.png')} style={{ position: 'absolute', right: X0 - 6, top: g.top - 6, height: g.logoH, width: logoW, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.6))' }} />
      <div style={{ position: 'absolute', left: X0, top: g.bodyTop - 46 * s, width: WIDTH, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 64 * s, height: 3, background: C.orange }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 17 * s, letterSpacing: '0.16em', color: C.muted, whiteSpace: 'nowrap' }}>
          {repos ? 'LE CLUB EST FERMÉ AUJOURD’HUI' : `${list.length} COURS · SAISON ${SEASON}`}
        </div>
        <div style={{ flex: 1, height: 1, background: C.cardLine }} />
      </div>

      {list.map((c, i) => (
        <Card key={i} c={c} y={y0 + i * (h + gap)} h={h} />
      ))}
      {repos && (
        <div style={{ position: 'absolute', left: X0, width: WIDTH, top: g.bodyTop, height: avail, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 * s, textAlign: 'center' }}>
          <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 92 * s, lineHeight: 1, color: C.white }}>REPOS</div>
          <div style={{ width: 90 * s, height: 4, background: C.orange }} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 32 * s, lineHeight: 1.35, color: C.muted, maxWidth: 760 * s }}>
            <div>Récupérez bien,</div><div>on se retrouve au prochain cours.</div><div style={{ marginTop: 14 * s }}>Planning complet sur <span style={{ whiteSpace: 'nowrap', color: C.white }}>boxe-academie.fr</span></div>
          </div>
        </div>
      )}

      {/* pied : essai offert, contact, adresse */}
      <div
        style={{
          position: 'absolute', left: X0, width: WIDTH, top: g.footer, height: 84 * s, borderRadius: 16 * s, border: `2px solid ${C.orange}`,
          background: `linear-gradient(135deg, ${rgba(C.orange, 0.22)}, ${rgba(C.orange, 0.06)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 * s,
        }}
      >
        <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 36 * s, letterSpacing: '0.03em', color: C.white, whiteSpace: 'nowrap' }}>
          <span style={{ color: C.orange }}>2</span> SÉANCES D'ESSAI OFFERTES
        </div>
        <div style={{ width: 2, height: 40 * s, background: rgba(C.orange, 0.6) }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 26 * s, color: C.white, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{PHONE}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: g.footer + 104 * s, textAlign: 'center', fontFamily: FONT.ui }}>
        <div style={{ fontWeight: 600, fontSize: 19 * s, letterSpacing: '0.03em', color: C.white }}>
          {ADDRESS} <span style={{ color: C.orange }}>·</span> {COPY.club.site}
        </div>
        {parallel && (
          <div style={{ marginTop: 8 * s, fontWeight: 500, fontSize: 15.5 * s, color: C.faint }}>
            Deux cours à la même heure ont lieu en parallèle, chacun dans son espace de combat.
          </div>
        )}
      </div>
      <Vignette strength={0.35} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

export type JourProps = { day: number };
export const JourPost: React.FC<JourProps> = ({ day }) => <Jour day={day} g={POST} />;
export const JourStory: React.FC<JourProps> = ({ day }) => <Jour day={day} g={STORY} />;
