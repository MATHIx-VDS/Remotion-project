/**
 * Les 6 scènes de l'histoire de Léo.
 * Chaque scène reçoit son minutage (répliques + repères) depuis timeline.ts.
 */
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FILLE, LEO, MAMAN, PROF, Personnage } from "../3d/Personnage";
import {
  Camera, Cuisine, Ecole, Etoiles, Lumieres, Montagnes, Nuages, Oiseau, Pouf, Sol, Village,
} from "../3d/Decors";
import { bouche, Scene } from "../timeline";
import { ajoute, glisse, ressort, secousse, TETE, tailleTete, Toile3D, vibration } from "./commun";

type P = { scene: Scene };

const NUAGES_RUE = [
  { p: [-30, 34, -110] as [number, number, number], e: 3.2 },
  { p: [18, 40, -130] as [number, number, number], e: 3.8 },
  { p: [-8, 26, -80] as [number, number, number], e: 2.4 },
  { p: [40, 30, -95] as [number, number, number], e: 2.8 },
  { p: [-60, 44, -150] as [number, number, number], e: 4.5 },
];

/** Bras qui fait coucou. */
const coucou = (f: number): [number, number, number] => [0, 0, -2.5 + Math.sin(f * 0.45) * 0.35];

// ===========================================================================
// SCÈNE 1 — Léo dans la rue, sourit puis s'inquiète : la tête gonfle un peu
// ===========================================================================
export const Scene1 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, s1b, fin_s1a } = scene.reperes;
  const tete = tailleTete(f, pop, fps, TETE.s1[0], TETE.s1[1]);
  const inquiet = f >= s1b;
  const choc = f >= pop && f < pop + 14;
  const [sx, sy] = secousse(f, pop, 0.12);
  const avance = glisse(f, 0, scene.duree, 0, 1, Easing.out(Easing.quad));
  const cam: [number, number, number] = [0 + sx, 2.3 + sy + avance * 0.15, 9.5 - avance * 3.4];
  return (
    <Toile3D>
      <Camera position={cam} cible={[0, 2.05 + avance * 0.25, 0]} fov={40} />
      <Lumieres centre={[0, 0, -10]} taille={30} />
      <Sol />
      <Village graine={11} />
      <Montagnes />
      <Nuages liste={NUAGES_RUE} />
      <Personnage
        tenue={LEO}
        tete={tete}
        oscillation={vibration(f, pop, 0.1)}
        yeux={choc ? "choc" : inquiet ? "normal" : f < fin_s1a ? "normal" : "joie"}
        regard={inquiet && !choc ? [0.3, -0.6] : [0, 0]}
        sourcils={inquiet ? "inquiet" : "neutre"}
        bouche={choc ? "o" : inquiet ? "inquiet" : "grand_sourire"}
        parle={bouche(scene, "leo", f)}
        pose={{ brasD: f < fin_s1a + 6 ? coucou(f) : [0, 0, -0.08], brasG: inquiet ? [-0.3, 0, 0.25] : [0, 0, 0.08] }}
        position={[0, 0.16, 0]}
      />
      <Pouf position={[0, 2.0 + tete * 0.5, 0.3]} t={f - pop} taille={tete * 0.8} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 2 — Cuisine : « T'as fait tes devoirs ? » « Euh… oui. » POP
// ===========================================================================
export const Scene2 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, s2b, fin_s2a } = scene.reperes;
  const tete = tailleTete(f, pop, fps, TETE.s2[0], TETE.s2[1]);
  const apres = f >= pop;
  const fuyant = f >= fin_s2a && f < pop;
  const [sx, sy] = secousse(f, pop, 0.2);
  const recul = ressort(f, pop, fps);
  const cam: [number, number, number] = [0.2 + sx, 2.7 + sy + recul * 0.6, 10.2 + recul * 1.8 - glisse(f, 0, pop, 0, 1.2)];
  return (
    <Toile3D ciel={false}>
      <color attach="background" args={["#ffe9a6"]} />
      <Camera position={cam} cible={[0, 2.5 + recul * 0.9, 0]} fov={40} />
      <Lumieres centre={[0, 0, 0]} taille={10} intensite={1.05} />
      <Cuisine />
      {/* Maman, en colère, doigt pointé */}
      <Personnage
        tenue={MAMAN}
        position={[-1.3, 0, 0.6]}
        rotation={[0, 0.65, 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "colere"}
        bouche={apres ? "o" : "colere"}
        parle={bouche(scene, "maman", f)}
        regard={[0.4, 0]}
        pose={apres
          ? { brasG: [0, 0, 2.6], brasD: [0, 0, -2.6] }
          : { brasD: [-1.45, 0, 0], brasG: [0, 0, 0.55] }}
      />
      {/* Léo, regard fuyant */}
      <Personnage
        tenue={LEO}
        position={[1.25, 0, 0.3]}
        rotation={[0, -0.7 + (fuyant ? 0.45 : 0), 0]}
        tete={tete}
        oscillation={vibration(f, pop, 0.12)}
        yeux={fuyant ? "fuyants" : apres && f < pop + 12 ? "choc" : "normal"}
        regard={fuyant ? [1, 0.2] : apres ? [0, -0.5] : [-0.4, 0]}
        sourcils={apres ? "inquiet" : fuyant ? "neutre" : "neutre"}
        bouche={f >= s2b && f < pop ? "neutre" : apres ? "inquiet" : "neutre"}
        parle={bouche(scene, "leo", f)}
        pose={{ brasG: [-0.25, 0, 0.12], brasD: fuyant ? [-0.6, 0, -0.5] : [0, 0, -0.08] }}
      />
      <Pouf position={[1.25, 1.85 + tete * 0.5, 0.6]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 3 — Devant l'école : « Mon chien l'a mangé. » POP
// ===========================================================================
export const Scene3 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, fin_s3a } = scene.reperes;
  const tete = tailleTete(f, pop, fps, TETE.s3[0], TETE.s3[1]);
  const apres = f >= pop;
  const [sx, sy] = secousse(f, pop, 0.22);
  const recul = ressort(f, pop, fps);
  const cam: [number, number, number] = [0.3 + sx, 2.9 + sy + recul * 0.4, 12.8 - glisse(f, 0, pop, 0, 1.3) + recul * 1.2];
  return (
    <Toile3D>
      <Camera position={cam} cible={[0, 3.3 + recul * 0.5, 0]} fov={42} />
      <Lumieres centre={[0, 0, -2]} taille={16} />
      <Sol couleur="#7acb52" />
      <Ecole />
      <Montagnes z={-170} />
      <Nuages liste={NUAGES_RUE} />
      {/* Le prof chauve, bras croisés */}
      <Personnage
        tenue={PROF}
        position={[-1.35, 0, 0.9]}
        rotation={[0, 0.55, 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "colere"}
        bouche={apres ? "o" : "neutre"}
        parle={bouche(scene, "prof", f)}
        regard={[0.5, apres ? 0.4 : 0]}
        pose={apres ? { brasG: [-0.4, 0, 0.6], brasD: [-0.4, 0, -0.6] } : { brasG: [-1.35, -0.95, 0], brasD: [-1.25, 0.95, 0] }}
      />
      {/* Léo, nerveux */}
      <Personnage
        tenue={LEO}
        position={[1.35, 0, 0.9]}
        rotation={[0, -0.55, 0]}
        tete={tete}
        oscillation={vibration(f, pop, 0.12) + (f > fin_s3a && f < pop ? Math.sin(f * 1.7) * 0.02 : 0)}
        yeux={f > fin_s3a && f < pop ? "fuyants" : apres && f < pop + 12 ? "choc" : "normal"}
        regard={f > fin_s3a && f < pop ? [1, 0.3] : [-0.5, 0]}
        sourcils="inquiet"
        bouche={apres ? "inquiet" : "neutre"}
        parle={bouche(scene, "leo", f)}
        pose={{ brasG: [-0.5, 0, 0.3], brasD: [-0.5, 0, -0.3] }}
      />
      <Pouf position={[1.35, 1.85 + tete * 0.5, 1.2]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 4 — La fille : « Je soulève 200 kg ! » POP, la tête l'emporte dans le ciel
// ===========================================================================
export const Scene4 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, envol, s4b, fin_s4a } = scene.reperes;
  const tete = tailleTete(f, pop, fps, TETE.s4[0], TETE.s4[1]);
  const apres = f >= pop;
  const frime = f >= s4b && f < pop + 8;
  // Montée : lente au début, puis de plus en plus vite
  const montee = f < envol ? 0 : Math.pow((f - envol) / fps, 2) * 2.4 + (f - envol) / fps * 0.6;
  const balance = f >= envol ? Math.sin((f - envol) * 0.12) * 0.12 : 0;
  const tremble = apres && f < envol ? Math.sin(f * 2.3) * 0.05 : 0;
  const yLeo = 0.16 + montee;
  const [sx, sy] = secousse(f, pop, 0.25);
  // Caméra en contre-plongée, qui suit Léo vers le ciel
  const suivi = Math.min(montee, 26);
  const cam: [number, number, number] = [0.4 + sx, 0.9 + sy + suivi * 0.25, 11.8 + ressort(f, pop, fps) * 1.5];
  return (
    <Toile3D>
      <Camera position={cam} cible={[0.3, 3.6 + suivi * 0.92 + ressort(f, pop, fps) * 0.8, 0]} fov={46} />
      <Lumieres centre={[0, 0, -10]} taille={30} />
      <Sol />
      <Village graine={23} />
      <Montagnes decalage={30} />
      <Nuages liste={[...NUAGES_RUE, { p: [-6, 18, -20], e: 1.8 }, { p: [10, 24, -30], e: 2.2 }]} />
      {/* La fille */}
      <Personnage
        tenue={FILLE}
        position={[-1.35, 0.16, 1.2]}
        rotation={[0, 0.5 + (f > envol ? -0.2 : 0), 0]}
        yeux={apres ? "choc" : "normal"}
        sourcils={apres ? "hauts" : "neutre"}
        bouche={apres ? "o" : "sourire"}
        parle={bouche(scene, "fille", f)}
        regard={f > envol ? [0.3, 1] : [0.5, 0.1]}
        pose={f > envol ? { brasG: [-0.2, 0, 0.5], brasD: [-2.3, 0, -0.3] } : {}}
      />
      {/* Léo frime, puis s'envole */}
      <Personnage
        tenue={LEO}
        position={[1.3 + (f > envol ? Math.sin((f - envol) * 0.07) * 0.6 : 0), yLeo, 1.2]}
        rotation={[0, -0.5 + (f > envol ? 0.35 : 0), balance + tremble]}
        tete={tete}
        oscillation={vibration(f, pop, 0.18) + (apres ? Math.sin(f * 0.35) * 0.05 : 0)}
        yeux={frime ? "joie" : apres && f < envol ? "choc" : f >= envol ? "choc" : "normal"}
        sourcils={frime ? "hauts" : apres ? "inquiet" : "neutre"}
        bouche={frime ? "grand_sourire" : apres ? "o" : "sourire"}
        parle={bouche(scene, "leo", f)}
        regard={f >= envol ? [0, -0.8] : [-0.5, 0]}
        pose={frime ? { brasG: [0, 0, 2.3 + Math.sin(f * 0.5) * 0.15], brasD: [0, 0, -2.3 - Math.sin(f * 0.5) * 0.15] }
          : f >= envol ? { brasG: [0, 0, 1.0 + Math.sin(f * 0.4) * 0.5], brasD: [0, 0, -1.0 - Math.sin(f * 0.4 + 1) * 0.5],
            jambeG: Math.sin(f * 0.5) * 0.5, jambeD: -Math.sin(f * 0.5) * 0.5 }
          : f > fin_s4a ? { brasG: [-0.2, 0, 0.2] } : {}}
      />
      <Pouf position={[1.3, 2.0 + tete * 0.5, 1.6]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 5 — Haut dans le ciel : « À table ! » « J'arrive dans 2 minutes ! » POP
// ===========================================================================
const ALTITUDE = 46;

export const Scene5 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pop, s5a, s5b } = scene.reperes;
  const tete = tailleTete(f, pop, fps, TETE.s5[0], TETE.s5[1]);
  const apres = f >= pop;
  const crie = f >= s5b && f < pop;
  const derive = Math.sin(f * 0.05) * 0.8;
  const leo: [number, number, number] = [derive, ALTITUDE + Math.sin(f * 0.07) * 0.6, 0];
  const [sx, sy] = secousse(f, pop, 0.4);
  const zoom = glisse(f, 0, scene.duree, 0, 1, Easing.inOut(Easing.sin));
  const cam: [number, number, number] = [9 + sx - zoom * 2, ALTITUDE + 3.5 + sy, 40 - zoom * 5];
  return (
    <Toile3D brouillard={["#cfe6ff", 70, 260]}>
      <Camera position={cam} cible={[0, ALTITUDE - 3, -4]} fov={44} />
      <Lumieres centre={leo} taille={14} />
      <hemisphereLight args={["#e6f4ff", "#8fd16a", 0.4]} />
      <group>
        <Sol />
        <Village graine={31} de={-120} a={40} />
        <Montagnes z={-230} />
      </group>
      <Nuages vitesse={0.03} liste={[
        { p: [-26, ALTITUDE - 6, -18], e: 2.6 }, { p: [16, ALTITUDE + 4, -30], e: 3.2 }, { p: [-14, ALTITUDE + 10, -45], e: 3 },
        { p: [24, ALTITUDE - 12, -10], e: 2.2 }, { p: [-40, ALTITUDE + 2, -60], e: 4 }, { p: [4, ALTITUDE - 18, -40], e: 3.5 },
      ]} />
      {[0, 1, 2].map((i) => (
        <Oiseau key={i} phase={i * 1.7}
          position={[interpolate(f, [0, scene.duree], [-16 - i * 2.5, 18 - i * 2.5]), ALTITUDE + 1.5 + i * 0.9 + Math.sin(f * 0.1 + i) * 0.3, 3 - i * 1.5]} />
      ))}
      <Personnage
        tenue={LEO}
        position={leo}
        rotation={[0, 0.35 + Math.sin(f * 0.04) * 0.2, Math.sin(f * 0.06) * 0.12]}
        tete={tete}
        oscillation={vibration(f, pop, 0.2) + Math.sin(f * 0.08) * 0.04}
        yeux={apres && f < pop + 14 ? "choc" : "normal"}
        regard={f >= s5a && f < pop ? [0.2, -1] : [0, 0]}
        sourcils={crie ? "hauts" : "inquiet"}
        bouche={crie ? "crie" : apres ? "inquiet" : "inquiet"}
        parle={bouche(scene, "leo", f)}
        pose={{ brasG: [0, 0, 1.0 + Math.sin(f * 0.3) * 0.4], brasD: crie ? [-0.6, 0, -1.6] : [0, 0, -1.0 - Math.sin(f * 0.3 + 1) * 0.4],
          jambeG: Math.sin(f * 0.25) * 0.4, jambeD: -Math.sin(f * 0.25) * 0.4 }}
      />
      <Pouf position={[leo[0], leo[1] + 1.85 + tete * 0.5, 1]} t={f - pop} taille={tete * 0.75} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 6 — « J'ai menti ! » : dégonflage, vrille, chute, étoiles
// ===========================================================================
export const Scene6 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { degonfle, crash, s6c } = scene.reperes;
  const chute = Math.round(0.35 * fps); // durée de la chute avant l'impact

  // --- Partie A : dans le ciel, la tête se vide et Léo part en vrille
  if (f < crash - chute) {
    const d = Math.max(0, f - degonfle);
    const k = Math.min(1, d / (1.6 * fps));
    const tete = f < degonfle ? TETE.s6[0] : TETE.s6[0] + (TETE.s6[1] - TETE.s6[0]) * Easing.out(Easing.quad)(k) + Math.sin(d * 1.3) * 0.25 * (1 - k);
    const trajet: [number, number, number] = d > 0
      ? [Math.sin(d * 0.22) * 6 + d * 0.15, ALTITUDE + Math.sin(d * 0.31) * 3 - d * d * 0.004, Math.cos(d * 0.17) * 3 - 3 + 3]
      : [0, ALTITUDE, 0];
    const vrille = d * 0.55;
    const cam: [number, number, number] = [trajet[0] + 6, trajet[1] + 4, trajet[2] + 30 - Math.min(d, 40) * 0.3];
    return (
      <Toile3D brouillard={["#cfe6ff", 70, 260]}>
        <Camera position={cam} cible={[trajet[0], trajet[1] + 2.5, trajet[2]]} fov={44} roulis={d > 0 ? Math.sin(d * 0.2) * 0.08 : 0} />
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
          rotation={[vrille * 0.7, 0.35 + vrille, vrille * 0.45]}
          tete={tete}
          rondeur={Math.min(0.9, 0.1 + Math.max(0, tete - 1) * 0.32)}
          yeux={d > 0 ? "choc" : "fuyants"}
          sourcils="inquiet"
          bouche={d > 0 ? "crie" : "crie"}
          parle={bouche(scene, "leo", f) || (d > 0 ? 0.8 : 0)}
          pose={{ brasG: [Math.sin(f * 0.8) * 0.8, 0, 2.2], brasD: [Math.cos(f * 0.8) * 0.8, 0, -2.2],
            jambeG: Math.sin(f * 0.9) * 0.9, jambeD: -Math.sin(f * 0.9) * 0.9 }}
        />
        {/* bouffées d'air qui s'échappent */}
        {d > 0 && [0, 6, 12, 18, 24, 30, 36, 42].map((o) => (
          <Pouf key={o} position={ajoute(trajet, -Math.sin(d * 0.22) * 1.5, 1.5, 0)} t={(d - o) % 22} taille={0.7} nombre={6} />
        ))}
      </Toile3D>
    );
  }

  // --- Partie B : chute sur la route, Léo se relève étourdi
  const dc = f - crash; // < 0 pendant la chute
  const y = dc < 0 ? interpolate(dc, [-chute, 0], [11, 0.16], { easing: Easing.in(Easing.quad) }) : 0.16;
  const [sx, sy] = secousse(f, crash, 0.35);
  const assis = dc > 8;
  const reveil = ressort(f, crash + 8, fps);
  const sourit = f >= s6c;
  const cam: [number, number, number] = [-0.4 + sx, 3.3 + sy, 8.8 - glisse(f, crash, scene.duree, 0, 1.5)];
  return (
    <Toile3D>
      <Camera position={cam} cible={[0.2, assis ? 1.45 : 1.0, 0]} fov={40} />
      <Lumieres centre={[0, 0, -10]} taille={30} />
      <Sol />
      <Village graine={11} />
      <Montagnes />
      <Nuages liste={NUAGES_RUE} />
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
