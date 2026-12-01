/**
 * Montage de « Nina » : 6 scènes 3D + narration + bruitages + sous-titres + bulles + textes.
 * La musique n'est pas incluse par défaut (à ajouter dans TikTok) ; voir NinaAvecMusique.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DEBUTS, DUREE_TOTALE, FPS, MOTS, SCENES } from "./timeline";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./Scenes";
import { Bulle, contour, DEGRADES, Onomatopee, Son, SousTitres, TexteHaut, Vignette } from "../commun/ui";

const COMPOSANTS = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];

const R = (i: number, r: string) => DEBUTS[i] + (r === "debut" ? 0 : SCENES[i].reperes[r]);
const FIN = (i: number) => DEBUTS[i] + SCENES[i].duree;
const PANNE = R(4, "n14") + Math.round(1.35 * FPS);

// Textes du haut : [début, fin, texte, couleur]
const TEXTES_HAUT: [number, number, string, string][] = [
  [R(1, "blanc"), R(1, "dore"), "LA PEUR", "#ffffff"],
  [R(1, "dore"), FIN(1), "LA FIERTÉ", "#ffd21f"],
  [R(2, "rose"), FIN(2), "LE CRUSH", "#ff6fc1"],
  [R(3, "rouge"), FIN(3), "LA COLÈRE", "#ff4a2e"],
  [PANNE, R(4, "lueur"), "PANNE GÉNÉRALE", "#ffffff"],
  [R(4, "lueur") + 10, FIN(4), "SUPER-POUVOIR", "#ffe867"],
  [R(5, "rose"), FIN(5), "OH NON…", "#ff6fc1"],
];

// Onomatopées : [image, texte, dégradé, x %, y %, taille, flash]
const ONOMATOPEES: [number, string, string, number, number, number, number][] = [
  [R(1, "blanc"), "GLOUPS !", DEGRADES.blanc, 62, 30, 1, 0.4],
  [R(1, "dore"), "TADAAA !", DEGRADES.or, 50, 30, 1.05, 0.5],
  [R(2, "rose"), "BOUM BOUM !", DEGRADES.rose, 50, 31, 0.9, 0.3],
  [R(3, "rouge"), "GRRR !", DEGRADES.rouge, 60, 30, 1.15, 0.4],
  [PANNE, "CLAC !", DEGRADES.blanc, 50, 34, 1.1, 0],
  [R(4, "lueur") + 4, "BLING !", DEGRADES.jaune, 60, 30, 1.1, 0.6],
  [R(5, "rose"), "BOUM BOUM !", DEGRADES.rose, 50, 31, 0.9, 0.3],
];

// Bulles : [début, fin, texte, x %, y %, queue à gauche ?]
const BULLES: [number, number, string, number, number, boolean][] = [
  [R(0, "n01") + 40, R(0, "n02") - 4, "C'est Nina !", 62, 30, true],
  [R(2, "n09") + 70, R(2, "rose") - 1, "Salut Nina !", 60, 27, false],
  [R(2, "n11") + 2, FIN(2), "Ouuuuuh !", 54, 25, false],
  [R(3, "n12") + 34, R(3, "rouge") - 1, "« Cher journal, Théo est trop mignon… »", 54, 25, false],
  [R(4, "n15") + 4, R(4, "lueur") - 2, "AU SECOURS ! J'vois rien !", 50, 25, false],
  [R(5, "n19") + 40, R(5, "rose") - 1, "Tu me raccompagnes ?", 62, 26, false],
];

// ---------------------------------------------------------------------------
// La copie « 20/20 » qui apparaît quand la prof rend les contrôles
// ---------------------------------------------------------------------------
const Copie = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 180, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{
        width: 560, height: 700, background: "#fffdf6", borderRadius: 16, transform: `translateY(${(1 - s) * 400}px) rotate(${-6 + (1 - s) * 20}deg) scale(${0.6 + 0.4 * s})`,
        boxShadow: "0 20px 0 rgba(0,0,0,0.25)", border: "6px solid #222", position: "relative", marginTop: -260,
        backgroundImage: "repeating-linear-gradient(180deg, transparent 0 58px, #b9d6ff 58px 61px)",
      }}>
        <div style={{ position: "absolute", left: 40, top: 30, fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "#333" }}>Contrôle de maths</div>
        <div style={{ position: "absolute", left: 40, top: 90, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color: "#555" }}>Nina</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: "Luckiest Guy", fontSize: 230, color: "#e0322b",
          transform: `rotate(-8deg) scale(${spring({ frame: f - 8, fps, config: { damping: 7, stiffness: 260 } })})` }}>20/20</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#e0322b", ...contour(0) }}>Bravo !</div>
      </div>
    </AbsoluteFill>
  );
};

/** Écran qui s'assombrit d'un coup au moment de la panne. */
const Noir = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 2, 10], [0.9, 0.6, 0], { extrapolateRight: "clamp" }) }} />;
};

export const VideoNina = ({ musique = false }: { musique?: boolean }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((scene, i) => {
      const C = COMPOSANTS[i];
      return (
        <Sequence key={scene.nom} from={DEBUTS[i]} durationInFrames={scene.duree} name={`Scène ${i + 1} – ${scene.nom}`}>
          <C scene={scene} />
        </Sequence>
      );
    })}
    <Vignette force={0.32} />

    {/* Incrustations */}
    <Sequence from={PANNE} durationInFrames={12} layout="none"><Noir /></Sequence>
    <Sequence from={R(1, "n07") + 52} durationInFrames={R(1, "dore") - R(1, "n07") - 50} layout="none"><Copie /></Sequence>
    {BULLES.map(([a, b, texte, x, y, g]) => (
      <Sequence key={texte} from={a} durationInFrames={b - a} layout="none"><Bulle texte={texte} x={x} y={y} gauche={g} /></Sequence>
    ))}
    {ONOMATOPEES.map(([a, texte, degrade, x, y, t, flash]) => (
      <Sequence key={`o${a}`} from={a} durationInFrames={28} layout="none">
        <Onomatopee texte={texte} degrade={degrade} x={x} y={y} taille={t} flash={flash} />
      </Sequence>
    ))}
    {TEXTES_HAUT.map(([a, b, texte, couleur]) => (
      <Sequence key={texte} from={a} durationInFrames={b - a} layout="none"><TexteHaut texte={texte} couleur={couleur} /></Sequence>
    ))}
    <SousTitres mots={MOTS} />

    {/* Narration */}
    {SCENES.flatMap((scene, i) => scene.lignes.map((l) => (
      <Sequence key={l.id} from={DEBUTS[i] + l.debut} layout="none">
        <Audio src={staticFile(`voix-nina/${l.id}.wav`)} />
      </Sequence>
    )))}

    {/* Bruitages */}
    <Son a={R(0, "n03") + 40} fichier="magie" volume={0.35} />
    <Son a={R(0, "n03") + 70} fichier="magie" volume={0.25} />
    <Son a={R(1, "blanc")} fichier="frisson" volume={0.5} />
    <Son a={R(1, "blanc")} fichier="magie" volume={0.25} />
    <Son a={R(1, "n07") + 52} fichier="whoosh" volume={0.35} />
    <Son a={R(1, "dore")} fichier="etoiles" volume={0.35} />
    <Son a={R(1, "dore")} fichier="magie" volume={0.3} />
    <Son a={R(2, "rose")} fichier="coeur" volume={0.8} />
    <Son a={R(2, "rose")} fichier="magie" volume={0.25} />
    <Son a={R(3, "rouge")} fichier="vapeur" volume={0.45} />
    <Son a={R(3, "rouge") + 30} fichier="whoosh" volume={0.3} />
    <Son a={PANNE} fichier="panne" volume={0.8} />
    <Son a={R(4, "lueur") + 4} fichier="etoiles" volume={0.35} />
    <Son a={R(4, "lueur")} fichier="magie" volume={0.35} />
    <Son a={R(5, "rose")} fichier="coeur" volume={0.8} />
    <Son a={R(5, "rose")} fichier="magie" volume={0.25} />

    {musique && (
      <Audio src={staticFile("sons/musique.wav")} loop
        volume={(f) => interpolate(f, [0, 10, DUREE_TOTALE - 30, DUREE_TOTALE], [0, 0.28, 0.28, 0], { extrapolateRight: "clamp" })} />
    )}
  </AbsoluteFill>
);

export const DUREE = DUREE_TOTALE;
export { FPS };
