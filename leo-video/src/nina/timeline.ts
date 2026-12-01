/**
 * Minutage de l'histoire de Nina, calculé depuis la durée réelle de la narration (voix.json).
 */
import voix from "./voix.json";
import { construire, debuts, dureeTotale, Etape, FPS, motsVideo, ouvertureBouche, Scene, VoixJson } from "../commun/histoire";

export { FPS };
export type { Scene };

const c = (nom: string, etapes: Etape[]) => construire(voix as VoixJson, nom, etapes);

export const SCENES: Scene[] = [
  // 1. Le village : « C'est moi. Nina. » ; démonstration arc-en-ciel
  c("village", [
    { pause: 0.3 }, { ligne: "n01" }, { pause: 0.15 }, { ligne: "n02" }, { pause: 0.15 }, { ligne: "n03" },
    { pause: 0.1 }, { ligne: "n04" }, { pause: 0.4 },
  ]),
  // 2. La classe : contrôle surprise (blanc), puis 20/20 (doré)
  c("classe", [
    { pause: 0.15 }, { ligne: "n05" }, { pause: 0.05 }, { repere: "blanc" }, { ligne: "n06" }, { pause: 0.45 },
    { ligne: "n07" }, { pause: 0.05 }, { repere: "dore" }, { ligne: "n08" }, { pause: 0.6 },
  ]),
  // 3. La récré : Théo dit bonjour (rose)
  c("recre", [
    { pause: 0.15 }, { ligne: "n09" }, { pause: 0.05 }, { repere: "rose" }, { ligne: "n10" }, { pause: 0.45 },
    { ligne: "n11" }, { pause: 0.6 },
  ]),
  // 4. Le soir : le journal intime (rouge)
  c("journal", [
    { pause: 0.15 }, { ligne: "n12" }, { pause: 0.05 }, { repere: "rouge" }, { ligne: "n13" }, { pause: 0.9 },
  ]),
  // 5. La nuit : panne de courant, les cheveux de Nina éclairent le village
  c("panne", [
    { pause: 0.3 }, { ligne: "n14" }, { pause: 0.2 }, { ligne: "n15" }, { pause: 0.2 }, { repere: "lueur" },
    { ligne: "n16" }, { pause: 0.15 }, { ligne: "n17" }, { pause: 0.2 }, { ligne: "n18" }, { pause: 0.5 },
  ]),
  // 6. Fin : Théo… rose, encore
  c("fin", [
    { pause: 0.2 }, { ligne: "n19" }, { pause: 0.05 }, { repere: "rose" }, { ligne: "n20" }, { pause: 0.35 },
    { ligne: "n21" }, { pause: 1.4 },
  ]),
];

export const DEBUTS = debuts(SCENES);
export const DUREE_TOTALE = dureeTotale(SCENES);
export const MOTS = motsVideo(SCENES);

// Nina raconte en voix off, sauf quand elle se présente (n02, n04) et à la toute fin (n21).
export const VOIX_OFF = new Set(Object.keys(voix).filter((id) => !["n02", "n04", "n21"].includes(id)));

export const bouche = (scene: Scene, perso: string, f: number) => ouvertureBouche(scene, perso, f, VOIX_OFF);

// ---------------------------------------------------------------------------
// Couleurs des cheveux de Nina
// ---------------------------------------------------------------------------
export const CHEVEUX = {
  normal: "#4a2c1c",
  blanc: "#f2f5ff",
  dore: "#ffc21f",
  rose: "#ff5fb0",
  rouge: "#ff2a1a",
  lumiere: "#ffcf4a",
};
export const ARC_EN_CIEL = ["#ff3b30", "#ff9500", "#ffd60a", "#34c759", "#00c7be", "#0a84ff", "#af52de", "#ff2d92"];
