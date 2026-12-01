/**
 * Les 6 scènes de l'histoire, racontée par Léo.
 * Chaque scène est découpée en plans courts (plan large, gros plan, contre-plongée…)
 * calés sur la narration (repères de timeline.ts).
 */
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FILLE, LEO, MAMAN, PROF, Personnage, VOISIN } from "../3d/Personnage";
import {
  Camera, Cuisine, Ecole, Etoiles, Lumieres, Montagnes, Nuages, Oiseau, Pouf, Sol, Village,
} from "../3d/Decors";
import { bouche, Scene } from "./timeline";
import { ajoute, glisse, plan, ressort, secousse, TETE, tailleTete, Toile3D, vibration } from "../commun/scene3d";

type P = { scene: Scene };
type V3 = [number, number, number];

const NUAGES_RUE = [
  { p: [-30, 34, -110] as V3, e: 3.2 },
  { p: [18, 40, -130] as V3, e: 3.8 },
  { p: [-8, 26, -80] as V3, e: 2.4 },
  { p: [40, 30, -95] as V3, e: 2.8 },
  { p: [-60, 44, -150] as V3, e: 4.5 },
];

const marche = (f: number, v = 0.35) => ({ jambeG: Math.sin(f * v) * 0.55, jambeD: -Math.sin(f * v) * 0.55, brasG: [-Math.sin(f * v) * 0.5, 0, 0.08] as V3, brasD: [Math.sin(f * v) * 0.5, 0, -0.08] as V3 });

/** Décor de rue commun (village, montagnes, nuages, lumière). */
const Rue = ({ graine = 11, centre = [0, 0, -10] as V3 }) => (
  <>
    <Lumieres centre={centre} taille={30} />
    <Sol />
    <Village graine={graine} />
    <Montagnes />
    <Nuages liste={NUAGES_RUE} />
  </>
);

// ===========================================================================
// SCÈNE 1 — « Dans mon village, il y a une règle… » ; le voisin ment ; « Moi, c'est Léo »
// ===========================================================================
export const Scene1 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { n02, pop, n04 } = scene.reperes;
  const p = plan(f, [n02 - 4, n04 - 4]);
  const teteVoisin = tailleTete(f, pop, fps, 1, 2.1);

  let cam: { position: V3; cible: V3; fov?: number };
  if (p === 0) {
    // Plan d'ouverture : la caméra descend du ciel vers la rue du village
    const k = glisse(f, 0, n02, 0, 1, Easing.inOut(Easing.cubic));
    cam = { position: [0.5, 26 - k * 23, 40 - k * 30], cible: [0, 2 - k * 0.3, -20 + k * 18], fov: 44 };
  } else if (p === 1) {
    const [sx, sy] = secousse(f, pop, 0.2);
    const recul = ressort(f, pop, fps);
    cam = { position: [-4.2 + sx, 2.7 + sy + recul * 0.9, -2 + recul * 4], cible: [-5.0, 2.5 + recul * 1.1, -8], fov: 38 };
  } else {
    const k = glisse(f, n04, scene.duree, 0, 1);
    cam = { position: [0.3, 2.4, 6.4 - k * 1.2], cible: [0, 2.2, 0], fov: 38 };
  }

  const yLeo = 0.16;
  const zLeo = p === 0 ? -6 + f * 0.04 : 0;
  return (
    <Toile3D>
      <Camera {...cam} />
      <Rue />
      {/* passants */}
      <Personnage tenue={FILLE} position={[2.6, 0.16, -18 + f * 0.03]} rotation={[0, Math.PI, 0]} pose={marche(f, 0.3)} />
      <Personnage tenue={PROF} position={[-3.2, 0.16, -26 - f * 0.025]} rotation={[0, Math.PI, 0]} pose={marche(f + 9, 0.28)} />
      <Personnage tenue={MAMAN} position={[3.4, 0.16, -34]} rotation={[0, -0.6, 0]} />
      {/* le voisin qui ment (plan 2) */}
      <Personnage
        tenue={VOISIN}
        position={[-5.0, 0.16, -8]}
        rotation={[0, 0.2, 0]}
        tete={teteVoisin}
        oscillation={vibration(f, pop, 0.12)}
        yeux={f >= pop ? "choc" : "fuyants"}
        regard={f >= pop ? [0, 0] : [1, 0.3]}
        sourcils={f >= pop ? "hauts" : "neutre"}
        bouche={f >= pop ? "o" : "sourire"}
      />
      <Pouf position={[-5.0, 2.0 + teteVoisin * 0.5, -7.6]} t={f - pop} taille={teteVoisin * 0.8} />
      {/* Léo */}
      <Personnage
        tenue={LEO}
        position={[0, yLeo, zLeo]}
        tete={1}
        yeux={p === 2 && f > n04 + 55 ? "joie" : "normal"}
        sourcils={p === 2 && f > n04 + 40 ? "hauts" : "neutre"}
        bouche={p === 2 && f > n04 + 40 ? "grand_sourire" : "sourire"}
        parle={bouche(scene, "leo", f)}
        regard={[0, 0]}
        pose={p === 0 ? marche(f) : { brasD: f < n04 + 30 ? [0, 0, -2.5 + Math.sin(f * 0.45) * 0.35] : [0, 0, -0.08], brasG: [0, 0, 0.08] }}
      />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 2 — Cuisine : « Je réponds : oui. » POP
// ===========================================================================
export const Scene2 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, n06 } = scene.reperes;
  const p = plan(f, [n06 - 3, pop + 12]);
  const tete = tailleTete(f, pop, fps, TETE.s2[0], TETE.s2[1]);
  const apres = f >= pop;
  const [sx, sy] = secousse(f, pop, 0.2);

  let cam: { position: V3; cible: V3; fov?: number };
  if (p === 0) cam = { position: [0.2, 2.6, 9.6 - glisse(f, 0, n06, 0, 1.4)], cible: [0, 2.3, 0], fov: 40 };
  else if (p === 1) cam = { position: [2.25 + sx, 1.85 + tete * 0.62 + sy, 0.3 + 3.3 + tete * 1.7], cible: [1.25, 1.85 + tete * 0.55, 0.3], fov: 36 };
  else cam = { position: [0.2 + sx, 3.2 + sy, 11 - glisse(f, pop, scene.duree, 0, 1)], cible: [0, 3.0, 0], fov: 40 };

  return (
    <Toile3D ciel={false}>
      <color attach="background" args={["#ffe9a6"]} />
      <Camera {...cam} />
      <Lumieres centre={[0, 0, 0]} taille={10} intensite={1.05} />
      <Cuisine />
      <Personnage
        tenue={MAMAN}
        position={[-1.3, 0, 0.6]}
        rotation={[0, 0.65, 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "colere"}
        bouche={apres ? "o" : "colere"}
        regard={[0.4, apres ? 0.4 : 0]}
        pose={apres ? { brasG: [0, 0, 2.6], brasD: [0, 0, -2.6] } : { brasD: [-1.45, 0, 0], brasG: [0, 0, 0.55] }}
      />
      <Personnage
        tenue={LEO}
        position={[1.25, 0, 0.3]}
        rotation={[0, -0.7 + (p === 1 && !apres ? 0.55 : 0), 0]}
        tete={tete}
        oscillation={vibration(f, pop, 0.12)}
        yeux={p === 1 && !apres ? "fuyants" : apres && f < pop + 12 ? "choc" : "normal"}
        regard={p === 1 && !apres ? [1, 0.2] : apres ? [0, -0.5] : [-0.4, 0]}
        sourcils={apres ? "inquiet" : "neutre"}
        bouche={p === 1 && !apres ? "sourire" : apres ? "inquiet" : "neutre"}
        pose={{ brasG: [-0.25, 0, 0.12], brasD: p === 1 ? [-0.6, 0, -0.5] : [0, 0, -0.08] }}
      />
      <Pouf position={[1.25, 1.85 + tete * 0.5, 0.6]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 3 — École : « Mon chien l'a mangé. » POP — « j'ai même pas de chien »
// ===========================================================================
export const Scene3 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { n09, pop, n10 } = scene.reperes;
  const milieuN10 = n10 + 32;
  const p = plan(f, [n09 - 3, pop + 14, milieuN10]);
  const tete = tailleTete(f, pop, fps, TETE.s3[0], TETE.s3[1]);
  const apres = f >= pop;
  const [sx, sy] = secousse(f, pop, 0.22);

  let cam: { position: V3; cible: V3; fov?: number };
  if (p === 0) cam = { position: [0.3, 2.6, 13.5 - glisse(f, 0, n09, 0, 1.8)], cible: [0, 3.4, 0], fov: 42 };
  else if (p === 1) cam = { position: [2.55 + sx, 1.85 + tete * 0.62 + sy, 0.9 + 3.4 + tete * 1.7], cible: [1.35, 1.85 + tete * 0.55, 0.9], fov: 36 };
  else if (p === 2) cam = { position: [0.3, 2.6, 5.4 - glisse(f, pop + 14, milieuN10, 0, 0.6)], cible: [-1.35, 2.3, 0.9], fov: 36 };
  else cam = { position: [0.3, 3.2, 13.5 - glisse(f, milieuN10, scene.duree, 0, 0.8)], cible: [0, 3.6, 0], fov: 42 };

  return (
    <Toile3D>
      <Camera {...cam} />
      <Lumieres centre={[0, 0, -2]} taille={16} />
      <Sol couleur="#7acb52" />
      <Ecole />
      <Montagnes z={-170} />
      <Nuages liste={NUAGES_RUE} />
      <Personnage
        tenue={PROF}
        position={[-1.35, 0, 0.9]}
        rotation={[0, 0.55, 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "colere"}
        bouche={apres ? "o" : "neutre"}
        regard={[0.5, apres ? 0.4 : 0]}
        pose={apres ? { brasG: [-0.4, 0, 0.6], brasD: [-0.4, 0, -0.6] } : { brasG: [-1.35, -0.95, 0], brasD: [-1.25, 0.95, 0] }}
      />
      <Personnage
        tenue={LEO}
        position={[1.35, 0, 0.9]}
        rotation={[0, -0.55, 0]}
        tete={tete}
        oscillation={vibration(f, pop, 0.12) + (p === 1 && !apres ? Math.sin(f * 1.7) * 0.02 : 0)}
        yeux={p === 1 && !apres ? "fuyants" : apres && f < pop + 12 ? "choc" : "normal"}
        regard={p === 1 && !apres ? [1, 0.3] : [-0.5, 0]}
        sourcils="inquiet"
        bouche={apres ? "inquiet" : "neutre"}
        pose={{ brasG: [-0.5, 0, 0.3], brasD: [-0.5, 0, -0.3] }}
      />
      <Pouf position={[1.35, 1.85 + tete * 0.5, 1.2]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 4 — La fille : « 200 kilos » POP, puis l'envol
// ===========================================================================
export const Scene4 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { n12, n13, pop, envol } = scene.reperes;
  const p = plan(f, [n12 - 3, n13 - 3, pop + 16]);
  const tete = tailleTete(f, pop, fps, TETE.s4[0], TETE.s4[1]);
  const apres = f >= pop;
  const frime = f >= n13 && f < pop + 8;
  const montee = f < envol ? 0 : Math.pow((f - envol) / fps, 2) * 2.4 + ((f - envol) / fps) * 0.6;
  const balance = f >= envol ? Math.sin((f - envol) * 0.12) * 0.12 : 0;
  const [sx, sy] = secousse(f, pop, 0.25);
  // la fille arrive en marchant pendant le plan 1
  const xFille = p === 0 ? interpolate(f, [0, n12], [-6, -1.35], { extrapolateRight: "clamp" }) : -1.35;

  let cam: { position: V3; cible: V3; fov?: number };
  if (p === 0) cam = { position: [3.2, 2.2, 7.5], cible: [xFille * 0.6, 2.2, 0.6], fov: 36 };
  else if (p === 1) cam = { position: [0.1, 2.9, 11.5], cible: [0, 3.0, 0.6], fov: 42 };
  else if (p === 2) cam = { position: [2.6 + sx, 2.0 + tete * 0.62 + sy, 1.2 + 3.6 + tete * 1.8], cible: [1.3, 2.0 + tete * 0.55, 1.2], fov: 38 };
  else {
    const suivi = Math.min(montee, 26);
    cam = { position: [0.4 + sx, 0.9 + sy + suivi * 0.25, 12.5], cible: [0.3, 4.4 + suivi * 0.92, 0], fov: 46 };
  }

  return (
    <Toile3D>
      <Camera {...cam} />
      <Rue graine={23} />
      <Personnage
        tenue={FILLE}
        position={[xFille, 0.16, 1.2]}
        rotation={[0, p === 0 ? 1.4 : 0.5, 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "neutre"}
        bouche={apres ? "o" : "sourire"}
        regard={f > envol ? [0.3, 1] : [0.5, 0.1]}
        pose={p === 0 ? marche(f, 0.32) : f > envol ? { brasG: [-0.2, 0, 0.5], brasD: [-2.3, 0, -0.3] } : {}}
      />
      <Personnage
        tenue={LEO}
        position={[1.3 + (f > envol ? Math.sin((f - envol) * 0.07) * 0.6 : 0), 0.16 + montee, 1.2]}
        rotation={[0, -0.5 + (f > envol ? 0.35 : 0), balance + (apres && f < envol ? Math.sin(f * 2.3) * 0.05 : 0)]}
        tete={tete}
        oscillation={vibration(f, pop, 0.18) + (apres ? Math.sin(f * 0.35) * 0.05 : 0)}
        yeux={frime ? "joie" : apres ? "choc" : p === 0 ? "choc" : "normal"}
        sourcils={frime ? "hauts" : apres ? "inquiet" : "neutre"}
        bouche={frime ? "grand_sourire" : apres ? "o" : p === 0 ? "o" : "sourire"}
        regard={f >= envol ? [0, -0.8] : [-0.5, 0]}
        pose={frime ? { brasG: [0, 0, 2.3 + Math.sin(f * 0.5) * 0.15], brasD: [0, 0, -2.3 - Math.sin(f * 0.5) * 0.15] }
          : f >= envol ? { brasG: [0, 0, 1.0 + Math.sin(f * 0.4) * 0.5], brasD: [0, 0, -1.0 - Math.sin(f * 0.4 + 1) * 0.5],
            jambeG: Math.sin(f * 0.5) * 0.5, jambeD: -Math.sin(f * 0.5) * 0.5 } : {}}
      />
      <Pouf position={[1.3, 2.0 + tete * 0.5, 1.6]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 5 — 300 mètres au-dessus du village
// ===========================================================================
const ALTITUDE = 46;

export const Scene5 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { n16, n17, pop } = scene.reperes;
  const p = plan(f, [n16 - 3, n17 - 3, pop + 14]);
  const tete = tailleTete(f, pop, fps, TETE.s5[0], TETE.s5[1]);
  const apres = f >= pop;
  const leo: V3 = [Math.sin(f * 0.05) * 0.8, ALTITUDE + Math.sin(f * 0.07) * 0.6, 0];
  const [sx, sy] = secousse(f, pop, 0.4);

  let cam: { position: V3; cible: V3; fov?: number };
  let brouillard: [string, number, number] = ["#d7e9ff", 70, 260];
  if (p === 0) {
    const z = glisse(f, 0, n16, 0, 1, Easing.inOut(Easing.sin));
    cam = { position: [9 - z * 2, ALTITUDE + 3.5, 40 - z * 5], cible: [0, ALTITUDE - 3, -4], fov: 44 };
  } else if (p === 1) {
    // depuis la rue : maman (de dos) crie vers le ciel, où flotte Léo
    cam = { position: [0, 0.9, 34.5], cible: [0, 30, 0], fov: 70 };
    brouillard = ["#d7e9ff", 120, 400];
  } else if (p === 2) {
    cam = { position: [leo[0] + 4 + sx, leo[1] + 2.2 + tete * 0.5 + sy, 9 + tete * 1.6], cible: [leo[0], leo[1] + 1.8 + tete * 0.5, 0], fov: 40 };
  } else {
    cam = { position: [10 + sx, ALTITUDE + 3.5 + sy, 42], cible: [0, ALTITUDE - 2, -4], fov: 44 };
  }

  return (
    <Toile3D brouillard={brouillard}>
      <Camera {...cam} />
      <Lumieres centre={p === 1 ? [0, 0, 30] : leo} taille={p === 1 ? 20 : 14} />
      <hemisphereLight args={["#e6f4ff", "#8fd16a", 0.4]} />
      <Sol />
      <Village graine={31} de={-120} a={40} />
      <Montagnes z={-230} />
      <Nuages vitesse={0.03} liste={[
        { p: [-26, ALTITUDE - 6, -18], e: 2.6 }, { p: [16, ALTITUDE + 4, -30], e: 3.2 }, { p: [-14, ALTITUDE + 10, -45], e: 3 },
        { p: [24, ALTITUDE - 12, -10], e: 2.2 }, { p: [-40, ALTITUDE + 2, -60], e: 4 }, { p: [4, ALTITUDE - 18, -40], e: 3.5 },
      ]} />
      {[0, 1, 2].map((i) => (
        <Oiseau key={i} phase={i * 1.7}
          position={[interpolate(f, [0, scene.duree], [-16 - i * 2.5, 18 - i * 2.5]), ALTITUDE + 1.5 + i * 0.9 + Math.sin(f * 0.1 + i) * 0.3, 3 - i * 1.5]} />
      ))}
      {/* maman dans la rue, mains en porte-voix */}
      <Personnage
        tenue={MAMAN}
        position={[0.8, 0.16, 30]}
        rotation={[0, Math.PI - 1.1, 0]}
        yeux="normal" regard={[0, 1]} sourcils="colere" bouche="crie" parle={p === 1 ? 0.7 + Math.sin(f * 0.8) * 0.3 : 0}
        pose={{ brasG: [-2.6, 0.4, 0], brasD: [-2.6, -0.4, 0] }}
      />
      <Personnage
        tenue={LEO}
        position={leo}
        rotation={[0, 0.35 + Math.sin(f * 0.04) * 0.2, Math.sin(f * 0.06) * 0.12]}
        tete={tete}
        oscillation={vibration(f, pop, 0.2) + Math.sin(f * 0.08) * 0.04}
        yeux={apres && f < pop + 14 ? "choc" : p === 2 && !apres ? "fuyants" : "normal"}
        regard={p === 1 ? [0.2, -1] : p === 2 && !apres ? [1, 0] : [0, 0]}
        sourcils={p === 2 && !apres ? "neutre" : "inquiet"}
        bouche={p === 2 && !apres ? "grand_sourire" : "inquiet"}
        pose={{ brasG: [0, 0, 1.0 + Math.sin(f * 0.3) * 0.4], brasD: [0, 0, -1.0 - Math.sin(f * 0.3 + 1) * 0.4],
          jambeG: Math.sin(f * 0.25) * 0.4, jambeD: -Math.sin(f * 0.25) * 0.4 }}
      />
      <Pouf position={[leo[0], leo[1] + 1.85 + tete * 0.5, 1]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 6 — La vérité : dégonflage, vrille, chute, étoiles
// ===========================================================================
export const Scene6 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { degonfle, crash, n21 } = scene.reperes;
  const chute = Math.round(0.35 * fps);

  // --- Partie A : gros plan sur la tête géante, puis dégonflage en vrille
  if (f < crash - chute) {
    const d = Math.max(0, f - degonfle);
    const k = Math.min(1, d / (1.6 * fps));
    const tete = f < degonfle ? TETE.s6[0] : TETE.s6[0] + (TETE.s6[1] - TETE.s6[0]) * Easing.out(Easing.quad)(k) + Math.sin(d * 1.3) * 0.25 * (1 - k);
    const trajet: V3 = d > 0
      ? [Math.sin(d * 0.22) * 6 + d * 0.15, ALTITUDE + Math.sin(d * 0.31) * 3 - d * d * 0.004, Math.cos(d * 0.17) * 3 - 3 + 3]
      : [0, ALTITUDE, 0];
    const vrille = d * 0.55;
    const avant = f < degonfle;
    const cam: { position: V3; cible: V3; fov?: number; roulis?: number } = avant
      ? { position: [2.5, ALTITUDE + 1.85 + tete * 0.62, 21 - glisse(f, 0, degonfle, 0, 3)], cible: [0, ALTITUDE + 1.85 + tete * 0.6, 0], fov: 40 }
      : { position: [trajet[0] + 6, trajet[1] + 4, trajet[2] + 30 - Math.min(d, 40) * 0.3], cible: [trajet[0], trajet[1] + 2.5, trajet[2]], fov: 44, roulis: Math.sin(d * 0.2) * 0.08 };
    return (
      <Toile3D brouillard={["#d7e9ff", 70, 260]}>
        <Camera {...cam} />
        <Lumieres centre={trajet} taille={16} />
        <Sol />
        <Village graine={31} de={-120} a={40} />
        <Montagnes z={-230} />
        <Nuages vitesse={0.03} liste={[
          { p: [-26, ALTITUDE - 6, -18], e: 2.6 }, { p: [16, ALTITUDE + 4, -30], e: 3.2 }, { p: [-14, ALTITUDE + 10, -45], e: 3 },
          { p: [24, ALTITUDE - 12, -10], e: 2.2 }, { p: [4, ALTITUDE - 18, -40], e: 3.5 },
        ]} />
        <Personnage
          tenue={LEO}
          position={trajet}
          rotation={[vrille * 0.7, 0.2 + vrille, vrille * 0.45]}
          tete={tete}
          yeux={d > 0 ? "choc" : f > degonfle - 40 ? "ferme" : "normal"}
          sourcils="inquiet"
          bouche={d > 0 ? "crie" : "inquiet"}
          parle={d > 0 ? 0.8 : 0}
          pose={d > 0 ? { brasG: [Math.sin(f * 0.8) * 0.8, 0, 2.2], brasD: [Math.cos(f * 0.8) * 0.8, 0, -2.2], jambeG: Math.sin(f * 0.9) * 0.9, jambeD: -Math.sin(f * 0.9) * 0.9 }
            : { brasG: [0, 0, 1.0 + Math.sin(f * 0.3) * 0.3], brasD: [0, 0, -1.0 - Math.sin(f * 0.3 + 1) * 0.3] }}
        />
        {d > 0 && [0, 6, 12, 18, 24, 30, 36, 42].map((o) => (
          <Pouf key={o} position={ajoute(trajet, -Math.sin(d * 0.22) * 1.5, 1.5, 0)} t={(d - o) % 20} taille={0.7} nombre={6} />
        ))}
      </Toile3D>
    );
  }

  // --- Partie B : chute sur la route, Léo se relève étourdi
  const dc = f - crash;
  const y = dc < 0 ? interpolate(dc, [-chute, 0], [11, 0.16], { easing: Easing.in(Easing.quad) }) : 0.16;
  const [sx, sy] = secousse(f, crash, 0.35);
  const assis = dc > 8;
  const reveil = ressort(f, crash + 8, fps);
  const sourit = f >= n21;
  const cam: V3 = [-0.4 + sx, 3.3 + sy, 8.8 - glisse(f, crash, scene.duree, 0, 1.5)];
  return (
    <Toile3D>
      <Camera position={cam} cible={[0.2, assis ? 1.45 : 1.0, 0]} fov={40} />
      <Rue />
      <Personnage
        tenue={LEO}
        position={[0, dc >= 0 && !assis ? 0.45 : y, 0]}
        rotation={dc < 0 ? [0, 0, Math.PI + dc * 0.3] : assis ? [0, 0.55, (1 - reveil) * 0.6] : [-Math.PI / 2, 0, 0.2]}
        tete={1}
        yeux={sourit ? "normal" : "etourdi"}
        sourcils={sourit ? "hauts" : "inquiet"}
        bouche={sourit ? "grand_sourire" : "o"}
        parle={bouche(scene, "leo", f)}
        oscillation={assis && !sourit ? Math.sin(f * 0.25) * 0.12 : 0}
        assis={assis}
        pose={assis ? { brasG: [0, 0, 0.6], brasD: sourit ? [-1.3, 0.3, 0] : [0, 0, -0.6] } : { brasG: [0, 0, 1.4], brasD: [0, 0, -1.4] }}
      />
      {assis && <Etoiles position={[0, 1.2 + 1.25, 0]} rayon={0.95} t={f} />}
      <Pouf position={[0, 0.3, 0]} t={dc} taille={1.6} nombre={18} couleur="#e9e2d0" />
    </Toile3D>
  );
};
