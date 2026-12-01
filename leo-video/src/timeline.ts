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
  // 1. Le village et sa règle ; le voisin ment, sa tête gonfle ; Léo se présente
  construire("village", [
    { pause: 0.3 }, { ligne: "n01" }, { pause: 0.15 }, { ligne: "n02" }, { pause: 0.05 }, { ligne: "n03" },
    { repere: "pop" }, { pause: 0.55 }, { ligne: "n04" }, { pause: 0.45 },
  ]),
  // 2. Cuisine : maman, premier mensonge
  construire("cuisine", [
    { pause: 0.15 }, { ligne: "n05" }, { pause: 0.2 }, { ligne: "n06" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.5 }, { ligne: "n07" }, { pause: 0.45 },
  ]),
  // 3. École : le prof
  construire("ecole", [
    { pause: 0.15 }, { ligne: "n08" }, { pause: 0.2 }, { ligne: "n09" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.5 }, { ligne: "n10" }, { pause: 0.45 },
  ]),
  // 4. La fille : 200 kilos, la tête l'emporte
  construire("rue", [
    { pause: 0.15 }, { ligne: "n11" }, { pause: 0.15 }, { ligne: "n12" }, { pause: 0.2 }, { ligne: "n13" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.7 }, { repere: "envol" }, { pause: 0.3 }, { ligne: "n14" }, { pause: 1.0 },
  ]),
  // 5. 300 mètres au-dessus du village
  construire("ciel", [
    { pause: 0.3 }, { ligne: "n15" }, { pause: 0.2 }, { ligne: "n16" }, { pause: 0.2 }, { ligne: "n17" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.55 }, { ligne: "n18" }, { pause: 0.6 },
  ]),
  // 6. La vérité : dégonflage, vrille, chute, étoiles
  construire("verite", [
    { pause: 0.2 }, { ligne: "n19" }, { pause: 0.15 },
    { repere: "degonfle" }, { pause: 2.2 }, { repere: "crash" }, { pause: 1.1 },
    { ligne: "n20" }, { pause: 0.3 }, { ligne: "n21" }, { pause: 1.4 },
  ]),
];

/** Début de chaque scène dans la vidéo complète (en images). */
export const DEBUTS = SCENES.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].duree], []);
export const DUREE_TOTALE = SCENES.reduce((a, s) => a + s.duree, 0);

// Tout est raconté par Léo en voix off : personne ne bouge les lèvres pendant la narration,
// sauf Léo quand il se présente face caméra (n04) et à la toute fin (n21).
export const VOIX_OFF = new Set(["n01", "n02", "n03", "n05", "n06", "n07", "n08", "n09", "n10", "n11", "n12", "n13", "n14", "n15", "n16", "n17", "n18", "n19", "n20"]);

/** Ouverture de bouche (0..1) si le personnage parle à l'image f de la scène. */
export const bouche = (scene: Scene, perso: string, f: number): number => {
  const l = scene.lignes.find((x) => x.perso === perso && !VOIX_OFF.has(x.id) && f >= x.debut && f < x.fin - 2);
  if (!l) return 0;
  return 0.25 + 0.75 * Math.abs(Math.sin(f * 0.95) * Math.cos(f * 0.41 + 1));
};

/** Est-ce que `perso` est en train de parler ? */
export const parleA = (scene: Scene, perso: string, f: number) =>
  scene.lignes.some((x) => x.perso === perso && f >= x.debut && f < x.fin);
