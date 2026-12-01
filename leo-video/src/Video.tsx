/**
 * Montage complet : 6 scènes 3D + narration + bruitages + sous-titres + bulles + textes.
 *
 * La musique n'est PAS incluse par défaut : ajoutez le son de votre choix directement
 * dans TikTok (« Ajouter un son »). Pour une version avec la petite musique synthétisée
 * du projet, voir le README (commande ffmpeg).
 */
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/luckiest-guy/400.css";
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DEBUTS, DUREE_TOTALE, FPS, SCENES } from "./timeline";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./scenes/Scenes";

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

const contour = (px: number, couleur = "#000") => ({
  WebkitTextStroke: `${px}px ${couleur}`,
  paintOrder: "stroke fill" as const,
});

// ---------------------------------------------------------------------------
// Sous-titres : un mot à la fois, jaune, gros contour sombre
// ---------------------------------------------------------------------------
const MOTS = SCENES.flatMap((s, i) => s.lignes.flatMap((l) =>
  l.mots.map((m) => ({ mot: m.mot, debut: DEBUTS[i] + m.debut, fin: DEBUTS[i] + m.fin }))))
  // une ponctuation isolée (« 2 ? ») est collée au mot précédent
  .reduce<{ mot: string; debut: number; fin: number }[]>((acc, m) => {
    if (/^[?!:;…]+$/.test(m.mot) && acc.length) acc[acc.length - 1] = { ...acc[acc.length - 1], mot: `${acc[acc.length - 1].mot} ${m.mot}`, fin: m.fin };
    else acc.push(m);
    return acc;
  }, []);

const SousTitres = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let courant: (typeof MOTS)[number] | undefined;
  for (const m of MOTS) if (m.debut <= f) courant = m;
  if (!courant || f > courant.fin + fps * 0.5) return null;
  const s = spring({ frame: f - courant.debut, fps, config: { damping: 10, stiffness: 320, mass: 0.4 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: "61%" }}>
      <div style={{
        fontFamily: "Montserrat", fontWeight: 800, fontSize: 118, color: "#ffe14a", ...contour(22, "#1d1400"),
        textShadow: "0 10px 0 rgba(0,0,0,0.35)", transform: `scale(${0.7 + 0.3 * s})`, letterSpacing: -1,
        padding: "0 50px", textAlign: "center", lineHeight: 1.05,
      }}>
        {courant.mot}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Texte du haut (majuscules)
// ---------------------------------------------------------------------------
const TexteHaut = ({ texte }: { texte: string }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 230 }}>
      <div style={{
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 90, color: "#ffffff", ...contour(16, "#111"),
        textShadow: "0 8px 0 rgba(0,0,0,0.3)", transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, letterSpacing: 1,
      }}>
        {texte}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Onomatopée « POP ! » (lettres orange, gros contour) + flash
// ---------------------------------------------------------------------------
const Onomatopee = ({ x, y, taille }: { x: number; y: number; taille: number }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 6, stiffness: 280, mass: 0.5 } });
  const o = interpolate(f, [16, 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tremble = f < 10 ? Math.sin(f * 3.1) * 6 : 0;
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.5, 0], { extrapolateRight: "clamp" }) }} />
      <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, opacity: o,
        transform: `translate(-50%, -50%) translate(${tremble}px, 0) scale(${s * taille}) rotate(-10deg)` }}>
        <div style={{
          fontFamily: "Luckiest Guy", fontSize: 170, lineHeight: 1, whiteSpace: "nowrap",
          background: "linear-gradient(180deg, #ffe24a 0%, #ffa21f 55%, #ff6a00 100%)",
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          WebkitTextStroke: "12px #3a1a05", paintOrder: "stroke fill",
          filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.35))",
        }}>POP !</div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Bulle de dialogue
// ---------------------------------------------------------------------------
const Bulle = ({ texte, x, y, gauche }: { texte: string; x: number; y: number; gauche: boolean }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 260, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${s})`,
      transformOrigin: gauche ? "20% 120%" : "50% 120%" }}>
      <div style={{
        position: "relative", background: "#fff", border: "7px solid #111", borderRadius: 40, padding: "22px 34px",
        fontFamily: "Montserrat", fontWeight: 800, fontSize: 60, color: "#111", width: "max-content", maxWidth: 760, textAlign: "center", lineHeight: 1.15,
        boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
      }}>
        {texte}
        <svg width={70} height={54} viewBox="0 0 70 54" style={{ position: "absolute", bottom: -50, left: gauche ? 50 : "calc(50% - 35px)" }}>
          <polygon points="4,0 66,0 18,50" fill="#fff" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
          <rect x={7} y={-6} width={56} height={10} fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Traits de vitesse (envol, chute)
// ---------------------------------------------------------------------------
const TraitsVitesse = ({ sens }: { sens: number }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const o = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o * 0.75 }}>
      <svg width={width} height={height}>
        {Array.from({ length: 34 }, (_, i) => {
          const x = ((i * 397) % 1000) / 1000 * width;
          const l = 180 + ((i * 131) % 7) * 70;
          const v = 70 + ((i * 53) % 5) * 25;
          const y = ((((i * 211) % 1000) / 1000) * (height + l) + sens * f * v) % (height + l) - l;
          const yy = y < -l ? y + height + l : y;
          return <rect key={i} x={x} y={yy} width={i % 3 === 0 ? 6 : 3} height={l} rx={3} fill="#ffffff" opacity={0.45 + (i % 4) * 0.12} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Léger assombrissement des bords, pour un rendu plus « cinéma ». */
const Vignette = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.28) 100%)" }} />
);

// ---------------------------------------------------------------------------
// Montage
// ---------------------------------------------------------------------------
const Son = ({ a, fichier, volume = 1, duree }: { a: number; fichier: string; volume?: number; duree?: number }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={duree} layout="none">
    <Audio src={staticFile(`sons/${fichier}.wav`)} volume={volume} />
  </Sequence>
);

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
    <SousTitres />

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
