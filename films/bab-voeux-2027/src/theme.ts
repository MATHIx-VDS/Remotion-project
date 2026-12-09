import timeline from '../data/timeline.json';
import flip from '../data/flip.json';

export const TL = timeline;
export const CUE = timeline.cues;
export const COPY = timeline.copy;
export const FLIP = flip;

export const W = 1080;
export const H = 1920;
export const IW = 1620; // images sources (1,5 × la vidéo : marge pour les poussées caméra)
export const IH = 2880;
export const FIT = W / IW;

/** Début de chaque plan (images), d'après data/timeline.json. */
export const SHOT = Object.fromEntries(timeline.shots.map((s) => [s.id, s.from])) as Record<number, number>;

export const C = {
  orange: '#FF6A14',
  orangeHot: '#FF8B2E',
  orangeDeep: '#C9480A',
  white: '#F5F2ED',
  ink: '#0A0908',
};

export const FONT = {
  head: 'Anton, "Noto Color Emoji", sans-serif',
  body: 'Inter, "Noto Color Emoji", sans-serif',
};

// Zones à garder libres pour l'interface Instagram (en haut : profil ; en bas : légende et boutons).
export const SAFE = { top: 220, bottom: 380, side: 80 };
