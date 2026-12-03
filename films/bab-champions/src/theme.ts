/* Constantes de design : palette, polices, easings, timeline et cadrages.
   Tout ce qui se règle se règle ici. */
import { Easing } from 'remotion';

// ---------- Palette (aucune autre couleur) ----------
export const C = {
  black: '#0B0B0C', // fonds, end card
  white: '#F2EEE8', // textes principaux (jamais de blanc pur)
  orange: '#FF5B1A', // accent unique : filets, soulignements, 1 mot clé max par écran
  gold: '#C9A45C', // UNIQUEMENT « CHAMPION(NE) DU MONDE »
} as const;
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// ---------- Typographie ----------
// « Big Shoulders Display » a été fusionnée par Google Fonts dans la famille « Big Shoulders » (même dessin).
export const FONT = {
  title: '"Big Shoulders", "Arial Narrow", sans-serif',
  text: '"Inter Tight", "Inter", sans-serif',
};
export const TRACK = '0.08em'; // tracking +8 % des textes secondaires

// ---------- Mouvement ----------
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const SPRING = { damping: 200, stiffness: 170, mass: 1 };
export const STAGGER = 1; // frames entre deux lettres

// ---------- Timeline (30 i/s, grille de 120 BPM : 1 temps = 15 frames) ----------
export const FPS = 30;
export const BEAT = 15;
export const T = {
  hook: 0, //          0,0 s
  sparring: 75, //     2,5 s  whip pan
  kevin: 150, //       5,0 s  bandeau orange
  chloe: 240, //       8,0 s  coupe franche
  niveau: 330, //     11,0 s  coupe franche
  niveauB: 375, //    12,5 s  coupe sous le titre
  partage: 420, //    14,0 s  whip pan
  groupe: 510, //     17,0 s  bandeau orange
  end: 630, //        21,0 s  coupe vers l'end card
  total: 780, //      26,0 s
};
export const WHIP = 8; // durée du whip pan (frames), centré sur la coupe
export const WIPE = 6; // bandeau orange plein écran (frames), centré sur la coupe
export const EXIT = 9; // sortie des titres par masque, avant la fin de scène

// ---------- Formats et zones de sécurité ----------
export type Fmt = '916' | '45';
export const FORMAT = {
  '916': { w: 1080, h: 1920, top: 220, bottom: 380, side: 80 },
  '45': { w: 1080, h: 1350, top: 80, bottom: 80, side: 80 },
} as const;

// ---------- Photos : taille source et cadrages (en pixels source) ----------
// Règle : l'échelle d'affichage (cadre / recadrage) ne dépasse jamais 1,15, push-in compris.
export const MAX_SCALE = 1.15;
export const PHOTO = {
  sparring: { src: 'photos/sparring.jpg', w: 1890, h: 1956 },
  briefing: { src: 'photos/briefing.jpg', w: 2048, h: 796 },
  combattant: { src: 'photos/combattant.jpg', w: 2048, h: 1277 },
  chloe: { src: 'photos/chloe.jpg', w: 2048, h: 1566 },
  groupe: { src: 'photos/groupe.jpg', w: 2048, h: 754 },
  kevin: { src: 'photos/kevin.jpg', w: 304, h: 405 },
} as const;
export type PhotoKey = keyof typeof PHOTO;

// Un cadrage = centre (cx, cy) et largeur w du recadrage source, au début et à la fin du plan.
export type Crop = { cx: number; cy: number; w: number };
