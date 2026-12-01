/**
 * Montage complet : 6 scènes 3D + narration + bruitages + sous-titres + bulles + textes.
 *
 * La musique n'est PAS incluse par défaut : ajoutez le son de votre choix directement
 * dans TikTok (« Ajouter un son »). Pour une version avec la petite musique synthétisée
 * du projet, voir le README (commande ffmpeg).
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { DEBUTS, DUREE_TOTALE, FPS, MOTS, SCENES } from "./timeline";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./Scenes";
import { Bulle, Onomatopee, Son, SousTitres, TexteHaut, TraitsVitesse, Vignette } from "../commun/ui";

const COMPOSANTS = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];

/** Repère d'une scène (en images depuis le début de la vidéo). */
const R = (i: number, r: string) => DEBUTS[i] + (r === "debut" ? 0 : SCENES[i].reperes[r]);
const FIN = (i: number) => DEBUTS[i] + SCENES[i].duree;

// Textes en haut de l'écran : [début, fin, texte]
const TEXTES_HAUT: [number, number, string][] = [
  [R(1, "pop"), FIN(1), "MENSONGE N°1"],
  [R(2, "pop"), FIN(2), "MENSONGE N°2"],
  [R(3, "pop"), FIN(3), "MENSONGE N°3"],
  [R(4, "debut"), FIN(4), "300 MÈTRES"],
  [R(5, "degonfle") - 12, FIN(5), "LA VÉRITÉ"],
];

// Onomatopée « POP ! » : [image, x %, y %, taille]
const POPS: [number, number, number, number][] = [
  [R(0, "pop"), 66, 30, 1],
  [R(1, "pop"), 68, 31, 1.05],
  [R(2, "pop"), 68, 31, 1.1],
  [R(3, "pop"), 68, 32, 1.15],
  [R(4, "pop"), 66, 33, 1.2],
];

// Bulles de dialogue : [début, fin, texte, x %, y %, queue vers la gauche ?]
const BULLES: [number, number, string, number, number, boolean][] = [
  [R(0, "n02") - 2, R(0, "pop") + 4, "J'ai jamais triché aux cartes !", 50, 22, true],
  [R(1, "n05") + 30, R(1, "n06") - 3, "T'as fait tes devoirs ?", 32, 25, true],
  [R(2, "n08") + 28, R(2, "n09") - 3, "Il est où, ton devoir ?", 32, 28, true],
  [R(3, "n12") + 12, R(3, "n13") - 3, "Tu fais du sport ?", 30, 30, true],
  [R(4, "n16") + 8, R(4, "n17") - 3, "LÉO ! À TABLE !", 46, 44, false],
  [R(4, "n17") + 30, R(4, "pop") - 1, "J'arrive dans 2 minutes !", 50, 24, false],
  [R(5, "n19") + 58, R(5, "degonfle") + 14, "D'accord… J'AI MENTI !", 50, 24, false],
];

// Traits de vitesse : [début, fin, sens (1 = vers le bas, -1 = vers le haut)]
const VITESSE: [number, number, number][] = [
  [R(3, "envol") + 8, FIN(3), 1],
  [R(5, "degonfle") + 6, R(5, "crash") - 2, -1],
];

// ---------------------------------------------------------------------------
// Montage
// ---------------------------------------------------------------------------
export const VideoLeo = ({ musique = false }: { musique?: boolean }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* Images */}
    {SCENES.map((scene, i) => {
      const C = COMPOSANTS[i];
      return (
        <Sequence key={scene.nom} from={DEBUTS[i]} durationInFrames={scene.duree} name={`Scène ${i + 1} – ${scene.nom}`}>
          <C scene={scene} />
        </Sequence>
      );
    })}
    <Vignette />

    {/* Incrustations */}
    {VITESSE.map(([a, b, sens]) => (
      <Sequence key={`v${a}`} from={a} durationInFrames={b - a} layout="none"><TraitsVitesse sens={sens} /></Sequence>
    ))}
    {BULLES.map(([a, b, texte, x, y, g]) => (
      <Sequence key={texte} from={a} durationInFrames={b - a} layout="none"><Bulle texte={texte} x={x} y={y} gauche={g} /></Sequence>
    ))}
    {POPS.map(([a, x, y, t]) => (
      <Sequence key={`pop${a}`} from={a} durationInFrames={26} layout="none"><Onomatopee x={x} y={y} taille={t} /></Sequence>
    ))}
    {TEXTES_HAUT.map(([a, b, texte]) => (
      <Sequence key={texte} from={a} durationInFrames={b - a} layout="none"><TexteHaut texte={texte} /></Sequence>
    ))}
    <SousTitres mots={MOTS} />

    {/* Narration */}
    {SCENES.flatMap((scene, i) => scene.lignes.map((l) => (
      <Sequence key={l.id} from={DEBUTS[i] + l.debut} layout="none">
        <Audio src={staticFile(`voix/${l.id}.wav`)} />
      </Sequence>
    )))}

    {/* Bruitages */}
    {POPS.map(([a]) => (
      <React.Fragment key={`sfx${a}`}>
        <Son a={a - 3} fichier="gonfle" volume={0.3} />
        <Son a={a} fichier="pop" volume={0.75} />
        <Son a={a + 4} fichier="boing" volume={0.3} />
      </React.Fragment>
    ))}
    <Son a={R(3, "envol")} fichier="whoosh" volume={0.6} />
    <Son a={DEBUTS[4]} fichier="vent" volume={0.3} duree={SCENES[4].duree} />
    <Son a={DEBUTS[4] + 10} fichier="oiseaux" volume={0.3} />
    <Son a={DEBUTS[5]} fichier="vent" volume={0.25} duree={SCENES[5].reperes.crash - 10} />
    <Son a={R(5, "degonfle")} fichier="degonfle" volume={0.7} />
    <Son a={R(5, "crash")} fichier="crash" volume={0.9} />
    <Son a={R(5, "crash") + 12} fichier="etoiles" volume={0.25} />

    {musique && (
      <Audio src={staticFile("sons/musique.wav")} loop
        volume={(f) => interpolate(f, [0, 10, DUREE_TOTALE - 30, DUREE_TOTALE], [0, 0.28, 0.28, 0], { extrapolateRight: "clamp" })} />
    )}
  </AbsoluteFill>
);

export const DUREE = DUREE_TOTALE;
export { FPS };
