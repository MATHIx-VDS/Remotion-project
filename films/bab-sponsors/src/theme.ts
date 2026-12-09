import tl from '../data/timeline.json';
import data from '../data/sponsors.json';
import logos from '../data/logos.json';

export const TL = tl;
export const CUE = tl.cues;
export const DATA = data;

export type Sponsor = (typeof data.partenaires)[number];
export type LogoInfo = { file: string; ratio: number | null; panel: string };
export const LOGOS = logos as Record<string, LogoInfo>;

export const sponsorById = (id: string): Sponsor => data.partenaires.find((p) => p.id === id) ?? data.partenaires[0];

// Vidéo 1080×1920 ; image d'arène 1620×2880 (1,5×), cadrée plein écran à 2/3.
export const W = 1080;
export const H = 1920;
export const IW = 1620;
export const IH = 2880;
export const FIT = W / IW;

// Couleurs et polices du site du club (boxe-academie.fr).
export const C = {
  accent: '#FF5A1F',
  accentHot: '#FF7A2F',
  accentDeep: '#C93C0A',
  ink: '#F4F1EC',
  dim: '#C9C3BA',
  bg: '#0B0B0D',
};

export const FONT = {
  title: '"Big Shoulders", "Arial Narrow", sans-serif',
  body: 'Archivo, Inter, sans-serif',
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** Ressort amorti : 0 → 1 avec léger dépassement (k = raideur). */
export const springy = (x: number, k = 7) => (x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(k * 1.15 * x));
