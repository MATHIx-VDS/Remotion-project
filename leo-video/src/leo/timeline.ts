/**
 * Minutage de l'histoire de Léo, calculé depuis la durée réelle de la narration (voix.json).
 */
import voix from "./voix.json";
import { construire, debuts, dureeTotale, Etape, FPS, motsVideo, ouvertureBouche, Scene, VoixJson } from "../commun/histoire";

export { FPS };
export type { Scene };

const c = (nom: string, etapes: Etape[]) => construire(voix as VoixJson, nom, etapes);

export const SCENES: Scene[] = [
  // 1. Le village et sa règle ; le voisin ment, sa tête gonfle ; Léo se présente
  c("village", [
    { pause: 0.3 }, { ligne: "n01" }, { pause: 0.15 }, { ligne: "n02" }, { pause: 0.05 }, { ligne: "n03" },
    { repere: "pop" }, { pause: 0.55 }, { ligne: "n04" }, { pause: 0.45 },
  ]),
  // 2. Cuisine : maman, premier mensonge
  c("cuisine", [
    { pause: 0.15 }, { ligne: "n05" }, { pause: 0.2 }, { ligne: "n06" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.5 }, { ligne: "n07" }, { pause: 0.45 },
  ]),
  // 3. École : le prof
  c("ecole", [
    { pause: 0.15 }, { ligne: "n08" }, { pause: 0.2 }, { ligne: "n09" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.5 }, { ligne: "n10" }, { pause: 0.45 },
  ]),
  // 4. La fille : 200 kilos, la tête l'emporte
  c("rue", [
    { pause: 0.15 }, { ligne: "n11" }, { pause: 0.15 }, { ligne: "n12" }, { pause: 0.2 }, { ligne: "n13" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.7 }, { repere: "envol" }, { pause: 0.3 }, { ligne: "n14" }, { pause: 1.0 },
  ]),
  // 5. 300 mètres au-dessus du village
  c("ciel", [
    { pause: 0.3 }, { ligne: "n15" }, { pause: 0.2 }, { ligne: "n16" }, { pause: 0.2 }, { ligne: "n17" }, { pause: 0.05 },
    { repere: "pop" }, { pause: 0.55 }, { ligne: "n18" }, { pause: 0.6 },
  ]),
  // 6. La vérité : dégonflage, vrille, chute, étoiles
  c("verite", [
    { pause: 0.2 }, { ligne: "n19" }, { pause: 0.15 },
    { repere: "degonfle" }, { pause: 2.2 }, { repere: "crash" }, { pause: 1.1 },
    { ligne: "n20" }, { pause: 0.3 }, { ligne: "n21" }, { pause: 1.4 },
  ]),
];

export const DEBUTS = debuts(SCENES);
export const DUREE_TOTALE = dureeTotale(SCENES);
export const MOTS = motsVideo(SCENES);

// Tout est raconté par Léo en voix off : personne ne bouge les lèvres pendant la narration,
// sauf Léo quand il se présente face caméra (n04) et à la toute fin (n21).
export const VOIX_OFF = new Set(["n01", "n02", "n03", "n05", "n06", "n07", "n08", "n09", "n10", "n11", "n12", "n13", "n14", "n15", "n16", "n17", "n18", "n19", "n20"]);

/** Ouverture de bouche (0..1) si le personnage parle face caméra à l'image f. */
export const bouche = (scene: Scene, perso: string, f: number) => ouvertureBouche(scene, perso, f, VOIX_OFF);
