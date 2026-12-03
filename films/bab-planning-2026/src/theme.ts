/* Design system partagé par les deux vidéos : couleurs, typos, easings, timings, géométrie. */
import { Easing } from 'remotion';

// ---------- Couleurs ----------
export const C = {
  bg: '#0E0E0F', // fond quasi noir
  bg2: '#151416',
  card: '#1B191A',
  cardLine: 'rgba(255,255,255,0.07)',
  white: '#F4F1EC',
  muted: 'rgba(244,241,236,0.58)',
  faint: 'rgba(244,241,236,0.32)',
  orange: '#FF5B1A',
  warm: '#2A140C', // fond chaud (Téléthon)
} as const;
/** Accents de Noël (vidéo boutique) : or, rouge, vert sapin, neige. */
export const XMAS = { gold: '#F5C451', red: '#D21F3C', redDark: '#8E0F24', green: '#2FA36B', snow: '#FFF6EE' } as const;
export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// ---------- Typos ----------
export const FONT = {
  title: '"Oswald", "Arial Narrow", sans-serif', // condensée, titres et accroches
  ui: '"Inter", system-ui, sans-serif', // interface, labels, sous-titres
  script: '"Great Vibes", cursive', // « Joyeux Noël »
};

// ---------- Mouvement ----------
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const SOFT = Easing.bezier(0.33, 1, 0.68, 1);
export const SPRING = { damping: 200, stiffness: 160, mass: 1 };
export const STAGGER = 2; // frames entre deux lettres (60 i/s)

// ---------- Timeline : 60 i/s, grille de 120 BPM (1 temps = 30 frames) ----------
export const FPS = 60;
export const BEAT = 30;
export const P = {
  intro: 0, //      0,0 s   PLANNING 2026–2027 · MIS À JOUR. · 4 CHANGEMENTS
  clock: 160, //    2,7 s   10H → 21H30 · QUAND TU VEUX.
  board: 340, //    5,7 s   la planche apparaît en cascade
  days: 400, //     6,7 s   un jour toutes les 2,25 s (7 jours = 4,5 temps chacun)
  dayLen: 135,
  overview: 1345, // 22,4 s  dézoom sur la semaine · UN COURS POUR TOI.
  end: 1575, //     26,25 s end card
  full: 1770, //    29,5 s  planning complet, figé (2 s)
  total: 1890, //   31,5 s
};
export const TT = {
  mobilise: 0, //  0,0 s   LA BOXE ACADÉMIE SE MOBILISE
  cause: 130, //   2,2 s   POUR LE TÉLÉTHON.
  sale: 260, //    4,3 s   VENTE DE GÂTEAUX · DON LIBRE
  date: 410, //    6,8 s   SAMEDI 5 DÉCEMBRE · 10H – 12H
  place: 570, //   9,5 s   À LA SALLE · AVENUE RIBOT, BRIVE
  bakers: 710, //  11,8 s  Tu cuisines ? Dépose tes gâteaux…
  thanks: 900, //  15,0 s  MERCI POUR VOTRE SOLIDARITÉ
  total: 1070, //  17,8 s
};

export const TB = {
  hook: 0, //      0,0 s   CADEAUX DE NOËL ?
  catalog: 160, // 2,7 s   guide cadeaux : 3 rayons + « commande en ligne » (défilement vertical)
  pages: [0, 170, 350, 520] as const, // arrivée de chaque page, relative à `catalog`
  end: 850, //     14,2 s  BOUTIQUE DU CLUB · boxe-academie.fr
  total: 1080, //  18,0 s
};

// ---------- Formats et zones de sécurité Reels ----------
export const W = 1080;
export const H = 1920;
export const SAFE = { top: 220, bottom: 380, side: 80 }; // zone utile : y 220 → 1540, x 80 → 1000

// ---------- Planche du planning (coordonnées « monde », échelle 1 = lisible en pause) ----------
export const BOARD = {
  top: 236, // en-tête de la planche
  gridTop: 340, // début des colonnes
  cols: [80, 548] as const, // deux colonnes de jours
  colW: 452,
  dayHead: 54,
  row: 60, // hauteur d'une carte + espace
  cardH: 54,
  dayGap: 18,
  // répartition des jours dans les colonnes
  split: [['lundi', 'mardi', 'mercredi'], ['jeudi', 'vendredi', 'samedi', 'dimanche']] as const,
};
