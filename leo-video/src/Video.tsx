/**
 * Montage complet : 6 scènes 3D + voix + bruitages + musique + sous-titres + textes.
 */
import "@fontsource/montserrat/900.css";
import "@fontsource/luckiest-guy/400.css";
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DEBUTS, DUREE_TOTALE, FPS, SCENES } from "./timeline";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./scenes/Scenes";

const COMPOSANTS = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];

// Textes du haut de l'écran : [scène, repère d'apparition, texte]
const TEXTES_HAUT: [number, string, string][] = [
  [1, "pop", "MENSONGE N°1"],
  [2, "pop", "MENSONGE N°2"],
  [3, "pop", "MENSONGE N°3"],
  [4, "debut", "300 MÈTRES"],
  [5, "s6a", "LA VÉRITÉ"],
];

// Bulle « POP ! » : [scène, position à l'écran en % (x, y), taille]
const BULLES_POP: [number, number, number, number][] = [
  [0, 70, 34, 1],
  [1, 74, 36, 1.1],
  [2, 74, 36, 1.15],
  [3, 72, 38, 1.3],
  [4, 70, 40, 1.3],
];

const contour = (px: number, couleur = "#000") => ({
  WebkitTextStroke: `${px}px ${couleur}`,
  paintOrder: "stroke fill" as const,
});

// ---------------------------------------------------------------------------
// Sous-titres : un mot à la fois, jaune gras, petit rebond à l'apparition
// ---------------------------------------------------------------------------
const MOTS = SCENES.flatMap((s, i) => s.lignes.flatMap((l) =>
  l.mots.map((m) => ({ mot: m.mot, debut: DEBUTS[i] + m.debut, fin: DEBUTS[i] + m.fin }))));

const SousTitres = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // mot courant : celui qui a commencé le plus récemment, gardé à l'écran jusqu'au suivant (max 0,6 s)
  let courant: (typeof MOTS)[number] | undefined;
  for (const m of MOTS) if (m.debut <= f) courant = m;
  if (!courant || f > courant.fin + fps * 0.6) return null;
  const s = spring({ frame: f - courant.debut, fps, config: { damping: 10, stiffness: 300, mass: 0.4 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: "60%" }}>
      <div style={{
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 108, color: "#ffe500", ...contour(16),
        textShadow: "0 8px 0 rgba(0,0,0,0.35)", transform: `scale(${0.6 + 0.4 * s})`, letterSpacing: -1,
        padding: "0 60px", textAlign: "center", lineHeight: 1.05,
      }}>
        {courant.mot.replace(/[.,!?:…]+$/, "")}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Texte en haut de l'écran (majuscules)
// ---------------------------------------------------------------------------
const TexteHaut = ({ texte }: { texte: string }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
      <div style={{
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, color: "#ffffff", ...contour(14),
        textShadow: "0 8px 0 rgba(0,0,0,0.3)", transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, letterSpacing: 1,
      }}>
        {texte}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Bulle de BD « POP ! » + flash blanc
// ---------------------------------------------------------------------------
const BullePop = ({ x, y, taille }: { x: number; y: number; taille: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 7, stiffness: 260, mass: 0.5 } });
  const o = interpolate(f, [14, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pointes = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 62 : 100;
    return `${100 + Math.cos(a) * r},${100 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.55, 0], { extrapolateRight: "clamp" }) }} />
      <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: 0, height: 0, opacity: o }}>
        <div style={{ position: "absolute", transform: `translate(-50%, -50%) scale(${s * taille}) rotate(-12deg)`, width: 380, height: 380 }}>
          <svg viewBox="0 0 200 200" width={380} height={380} style={{ position: "absolute" }}>
            <polygon points={pointes} fill="#ffe500" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
          </svg>
          <div style={{
            position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "Luckiest Guy", fontSize: 104, color: "#ff3b30", ...contour(10, "#111"), paddingTop: 18,
          }}>POP !</div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Montage
// ---------------------------------------------------------------------------
const Son = ({ a, fichier, volume = 1, duree }: { a: number; fichier: string; volume?: number; duree?: number }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={duree} layout="none">
    <Audio src={staticFile(`sons/${fichier}.wav`)} volume={volume} />
  </Sequence>
);

export const VideoLeo = () => {
  const s = SCENES;
  const d = DEBUTS;
  const R = (i: number, r: string) => d[i] + (r === "debut" ? 0 : s[i].reperes[r]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Images */}
      {s.map((scene, i) => {
        const C = COMPOSANTS[i];
        return (
          <Sequence key={scene.nom} from={d[i]} durationInFrames={scene.duree} name={`Scène ${i + 1} – ${scene.nom}`}>
            <C scene={scene} />
          </Sequence>
        );
      })}

      {/* Incrustations */}
      {BULLES_POP.map(([i, x, y, t]) => (
        <Sequence key={`pop${i}`} from={R(i, "pop")} durationInFrames={24} layout="none">
          <BullePop x={x} y={y} taille={t} />
        </Sequence>
      ))}
      {TEXTES_HAUT.map(([i, r, texte]) => (
        <Sequence key={texte} from={R(i, r)} durationInFrames={d[i] + s[i].duree - R(i, r)} layout="none">
          <TexteHaut texte={texte} />
        </Sequence>
      ))}
      <SousTitres />

      {/* Voix */}
      {s.flatMap((scene, i) => scene.lignes.map((l) => (
        <Sequence key={l.id} from={d[i] + l.debut} layout="none">
          <Audio src={staticFile(`voix/${l.id}.wav`)} volume={l.id === "s5a" ? 0.8 : 1} />
        </Sequence>
      )))}

      {/* Bruitages */}
      {[0, 1, 2, 3, 4].map((i) => (
        <React.Fragment key={`sfx${i}`}>
          <Son a={R(i, "pop") - 3} fichier="gonfle" volume={0.35} />
          <Son a={R(i, "pop")} fichier="pop" volume={0.9} />
          <Son a={R(i, "pop") + 4} fichier="boing" volume={0.35} />
        </React.Fragment>
      ))}
      <Son a={R(3, "envol")} fichier="whoosh" volume={0.7} />
      <Son a={d[4]} fichier="vent" volume={0.35} duree={s[4].duree} />
      <Son a={d[4] + 10} fichier="oiseaux" volume={0.35} />
      <Son a={d[5]} fichier="vent" volume={0.3} duree={s[5].reperes.crash - 10} />
      <Son a={R(5, "degonfle")} fichier="degonfle" volume={0.8} />
      <Son a={R(5, "crash")} fichier="crash" volume={1} />
      <Son a={R(5, "crash") + 12} fichier="etoiles" volume={0.3} />

      {/* Musique de fond, discrète */}
      <Audio src={staticFile("sons/musique.wav")} volume={(f) => interpolate(f, [0, 10, DUREE_TOTALE - 30, DUREE_TOTALE], [0, 0.13, 0.13, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const DUREE = DUREE_TOTALE;
export { FPS };
