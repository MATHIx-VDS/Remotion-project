/**
 * Minutage de la vidéo, calculé à partir de la durée réelle des voix (src/voix.json).
 * Chaque scène est une suite d'étapes : une réplique, une pause, ou un « repère »
 * (ex. le moment où la tête gonfle). Si on régénère les voix, tout se recale seul.
 */
import voix from "./voix.json";

export const FPS = 30;

type IdVoix = keyof typeof voix;
type Etape = { ligne: IdVoix } | { pause: number } | { repere: string };

export type Ligne = {
  id: IdVoix;
  perso: string;
  texte: string;
  debut: number; // en images, relatif au début de la scène
  fin: number;
  mots: { mot: string; debut: number; fin: number }[]; // en images, relatif à la scène
};

export type Scene = {
  nom: string;
  duree: number; // en images
  lignes: Ligne[];
  reperes: Record<string, number>; // en images
};

const construire = (nom: string, etapes: Etape[]): Scene => {
  let t = 0; // secondes
  const lignes: Ligne[] = [];
  const reperes: Record<string, number> = {};
  for (const e of etapes) {
    if ("pause" in e) t += e.pause;
    else if ("repere" in e) reperes[e.repere] = Math.round(t * FPS);
    else {
      const v = voix[e.ligne];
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

export const SCENES: Scene[] = [
  // 1. Rue du village : Léo se présente, petite inflation
  construire("presentation", [
    { pause: 0.5 }, { ligne: "s1a" }, { pause: 0.35 }, { ligne: "s1b" }, { pause: 0.15 },
    { repere: "pop" }, { pause: 1.1 },
  ]),
  // 2. Cuisine : maman, premier mensonge, la tête double
  construire("cuisine", [
    { pause: 0.3 }, { ligne: "s2a" }, { pause: 0.45 }, { ligne: "s2b" }, { pause: 0.1 },
    { repere: "pop" }, { pause: 0.75 }, { ligne: "s2c" }, { pause: 0.55 },
  ]),
  // 3. Devant l'école : le prof
  construire("ecole", [
    { pause: 0.3 }, { ligne: "s3a" }, { pause: 0.4 }, { ligne: "s3b" }, { pause: 0.1 },
    { repere: "pop" }, { pause: 0.75 }, { ligne: "s3c" }, { pause: 0.55 },
  ]),
  // 4. Dans la rue : la fille, la tête énorme, décollage
  construire("envol", [
    { pause: 0.3 }, { ligne: "s4a" }, { pause: 0.35 }, { ligne: "s4b" }, { pause: 0.1 },
    { repere: "pop" }, { pause: 0.9 }, { repere: "envol" }, { pause: 0.6 }, { ligne: "s4c" }, { pause: 1.4 },
  ]),
  // 5. Dans le ciel : « À table ! »
  construire("ciel", [
    { pause: 0.8 }, { ligne: "s5a" }, { pause: 0.35 }, { ligne: "s5b" }, { pause: 0.1 },
    { repere: "pop" }, { pause: 0.8 }, { ligne: "s5c" }, { pause: 0.6 },
  ]),
  // 6. La vérité : dégonflage, vrille, chute, étoiles
  construire("chute", [
    { pause: 0.3 }, { ligne: "s6a" }, { pause: 0.1 },
    { repere: "degonfle" }, { pause: 2.3 }, { repere: "crash" }, { pause: 1.3 },
    { ligne: "s6b" }, { pause: 0.35 }, { ligne: "s6c" }, { pause: 1.6 },
  ]),
];

/** Début de chaque scène dans la vidéo complète (en images). */
export const DEBUTS = SCENES.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].duree], []);
export const DUREE_TOTALE = SCENES.reduce((a, s) => a + s.duree, 0);

/** Répliques dites en voix off (Léo commente, sa bouche ne bouge pas). */
export const VOIX_OFF = new Set(["s2c", "s3c", "s4c", "s5c", "s6b"]);

/** Ouverture de bouche (0..1) si le personnage parle à l'image f de la scène. */
export const bouche = (scene: Scene, perso: string, f: number): number => {
  const l = scene.lignes.find((x) => x.perso === perso && !VOIX_OFF.has(x.id) && f >= x.debut && f < x.fin - 2);
  if (!l) return 0;
  return 0.25 + 0.75 * Math.abs(Math.sin(f * 0.95) * Math.cos(f * 0.41 + 1));
};

/** Est-ce que `perso` est en train de parler ? */
export const parleA = (scene: Scene, perso: string, f: number) =>
  scene.lignes.some((x) => x.perso === perso && f >= x.debut && f < x.fin);
