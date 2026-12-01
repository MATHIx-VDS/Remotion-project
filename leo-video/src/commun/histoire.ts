/**
 * Outils de minutage communs à toutes les histoires.
 *
 * Une histoire = une liste de scènes ; une scène = une suite d'étapes :
 * une réplique (fichier audio), une pause, ou un « repère » nommé (ex. le moment
 * où la tête gonfle). Les durées viennent du fichier voix.json généré par
 * scripts/voix.py : si on régénère les voix, tout se recale seul.
 */
export const FPS = 30;

export type VoixJson = Record<string, { perso: string; texte: string; duree: number; mots: { mot: string; debut: number; fin: number }[] }>;
export type Etape = { ligne: string } | { pause: number } | { repere: string };

export type Ligne = {
  id: string;
  perso: string;
  texte: string;
  debut: number; // en images, relatif au début de la scène
  fin: number;
  mots: { mot: string; debut: number; fin: number }[];
};

export type Scene = {
  nom: string;
  duree: number; // en images
  lignes: Ligne[];
  reperes: Record<string, number>; // en images
};

export type Mot = { mot: string; debut: number; fin: number };

export const construire = (voix: VoixJson, nom: string, etapes: Etape[]): Scene => {
  let t = 0; // secondes
  const lignes: Ligne[] = [];
  const reperes: Record<string, number> = {};
  for (const e of etapes) {
    if ("pause" in e) t += e.pause;
    else if ("repere" in e) reperes[e.repere] = Math.round(t * FPS);
    else {
      const v = voix[e.ligne];
      if (!v) throw new Error(`Réplique inconnue : ${e.ligne}`);
      lignes.push({
        id: e.ligne,
        perso: v.perso,
        texte: v.texte,
        debut: Math.round(t * FPS),
        fin: Math.round((t + v.duree) * FPS),
        mots: v.mots.map((m) => ({ mot: m.mot, debut: Math.round((t + m.debut) * FPS), fin: Math.round((t + m.fin) * FPS) })),
      });
      reperes[e.ligne] = Math.round(t * FPS);
      reperes[`fin_${e.ligne}`] = Math.round((t + v.duree) * FPS);
      t += v.duree;
    }
  }
  return { nom, duree: Math.round(t * FPS), lignes, reperes };
};

/** Début de chaque scène dans la vidéo complète (en images). */
export const debuts = (scenes: Scene[]) =>
  scenes.reduce<number[]>((acc, _s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + scenes[i - 1].duree], []);

export const dureeTotale = (scenes: Scene[]) => scenes.reduce((a, s) => a + s.duree, 0);

/** Tous les mots de la narration, à l'échelle de la vidéo, pour les sous-titres. */
export const motsVideo = (scenes: Scene[]): Mot[] => {
  const d = debuts(scenes);
  return scenes.flatMap((s, i) => s.lignes.flatMap((l) =>
    l.mots.map((m) => ({ mot: m.mot, debut: d[i] + m.debut, fin: d[i] + m.fin }))))
    // une ponctuation isolée (« 2 ? ») est collée au mot précédent
    .reduce<Mot[]>((acc, m) => {
      if (/^[?!:;…]+$/.test(m.mot) && acc.length) acc[acc.length - 1] = { ...acc[acc.length - 1], mot: `${acc[acc.length - 1].mot} ${m.mot}`, fin: m.fin };
      else acc.push(m);
      return acc;
    }, []);
};

/** Ouverture de bouche (0..1) si `perso` parle face caméra à l'image f (hors voix off). */
export const ouvertureBouche = (scene: Scene, perso: string, f: number, voixOff: Set<string>): number => {
  const l = scene.lignes.find((x) => x.perso === perso && !voixOff.has(x.id) && f >= x.debut && f < x.fin - 2);
  if (!l) return 0;
  return 0.25 + 0.75 * Math.abs(Math.sin(f * 0.95) * Math.cos(f * 0.41 + 1));
};
