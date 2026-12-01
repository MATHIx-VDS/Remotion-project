/**
 * Incrustations 2D communes : sous-titres, texte du haut, onomatopées, bulles,
 * traits de vitesse, vignette, bruitages.
 */
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/luckiest-guy/400.css";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Mot } from "./histoire";

export const contour = (px: number, couleur = "#000") => ({
  WebkitTextStroke: `${px}px ${couleur}`,
  paintOrder: "stroke fill" as const,
});

// ---------------------------------------------------------------------------
// Sous-titres : un mot à la fois, jaune, gros contour sombre
// ---------------------------------------------------------------------------
export const SousTitres = ({ mots }: { mots: Mot[] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let courant: Mot | undefined;
  for (const m of mots) if (m.debut <= f) courant = m;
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
export const TexteHaut = ({ texte, couleur = "#ffffff" }: { texte: string; couleur?: string }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 230 }}>
      <div style={{
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 90, color: couleur, ...contour(16, "#111"),
        textShadow: "0 8px 0 rgba(0,0,0,0.3)", transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, letterSpacing: 1,
        whiteSpace: "nowrap",
      }}>
        {texte}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Onomatopée de BD (« POP ! », « GRRR ! »…) en lettres dégradées + flash
// ---------------------------------------------------------------------------
export const DEGRADES = {
  orange: "linear-gradient(180deg, #ffe24a 0%, #ffa21f 55%, #ff6a00 100%)",
  or: "linear-gradient(180deg, #fff6b0 0%, #ffd21f 45%, #d99a00 100%)",
  rose: "linear-gradient(180deg, #ffd1ec 0%, #ff6fc1 55%, #e0218a 100%)",
  rouge: "linear-gradient(180deg, #ffb199 0%, #ff4a2e 55%, #c4110a 100%)",
  blanc: "linear-gradient(180deg, #ffffff 0%, #e6f1ff 55%, #a9c8f0 100%)",
  jaune: "linear-gradient(180deg, #fffbe0 0%, #ffe867 50%, #ffc21f 100%)",
};

export const Onomatopee = ({ x, y, taille = 1, texte = "POP !", degrade = DEGRADES.orange, flash = 0.5 }: {
  x: number; y: number; taille?: number; texte?: string; degrade?: string; flash?: number;
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 6, stiffness: 280, mass: 0.5 } });
  const o = interpolate(f, [18, 26], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tremble = f < 10 ? Math.sin(f * 3.1) * 6 : 0;
  return (
    <>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [flash, 0], { extrapolateRight: "clamp" }) }} />}
      <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, opacity: o,
        transform: `translate(-50%, -50%) translate(${tremble}px, 0) scale(${s * taille}) rotate(-10deg)` }}>
        <div style={{
          fontFamily: "Luckiest Guy", fontSize: 165, lineHeight: 1, whiteSpace: "nowrap",
          background: degrade, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          WebkitTextStroke: "12px #2a1205", paintOrder: "stroke fill",
          filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.35))",
        }}>{texte}</div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Bulle de dialogue
// ---------------------------------------------------------------------------
export const Bulle = ({ texte, x, y, gauche }: { texte: string; x: number; y: number; gauche: boolean }) => {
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
export const TraitsVitesse = ({ sens }: { sens: number }) => {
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
export const Vignette = ({ force = 0.28 }: { force?: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${force}) 100%)` }} />
);

/** Bruitage placé à l'image `a`. */
export const Son = ({ a, fichier, volume = 1, duree }: { a: number; fichier: string; volume?: number; duree?: number }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={duree} layout="none">
    <Audio src={staticFile(`sons/${fichier}.wav`)} volume={volume} />
  </Sequence>
);
