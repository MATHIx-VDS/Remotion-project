/**
 * Les 6 scènes de l'histoire de Nina, la fille dont les cheveux changent de couleur
 * selon ses émotions. Chaque scène est découpée en plans courts calés sur la narration.
 */
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FIGURANTS, FRERE, NINA, Personnage, PROFESSEURE, THEO, Tenue } from "../3d/Personnage";
import { Ambiance, Camera, Ecole, Lumieres, Montagnes, Moment, Nuages, Sol, Village } from "../3d/Decors";
import { Classe } from "../3d/Classe";
import { Coeurs, Fumee, Paillettes, Sueur } from "../3d/Effets";
import { Plastique } from "../3d/materiaux";
import { ARC_EN_CIEL, bouche, CHEVEUX, Scene } from "./timeline";
import { glisse, melange, plan, ressort, secousse, Toile3D } from "../commun/scene3d";

type P = { scene: Scene };
type V3 = [number, number, number];
type Cam = { position: V3; cible: V3; fov?: number };

const NUAGES = [
  { p: [-30, 34, -110] as V3, e: 3.2 }, { p: [18, 40, -130] as V3, e: 3.8 }, { p: [-8, 26, -80] as V3, e: 2.4 },
  { p: [40, 30, -95] as V3, e: 2.8 }, { p: [-60, 44, -150] as V3, e: 4.5 },
];

const marche = (f: number, v = 0.35, a = 0.55) => ({
  jambeG: Math.sin(f * v) * a, jambeD: -Math.sin(f * v) * a,
  brasG: [-Math.sin(f * v) * a * 0.9, 0, 0.08] as V3, brasD: [Math.sin(f * v) * a * 0.9, 0, -0.08] as V3,
});

/** Couleur et lueur des cheveux : suite d'étapes [image, couleur, lueur], fondu de 6 images. */
const cheveux = (f: number, etapes: [number, string, number][]) => {
  let i = 0;
  for (let k = 0; k < etapes.length; k++) if (f >= etapes[k][0]) i = k;
  const [d, c, l] = etapes[i];
  if (i === 0) return { couleur: c, lueur: l };
  const [, cp, lp] = etapes[i - 1];
  const k = Math.min(1, (f - d) / 6);
  return { couleur: melange(cp, c, k), lueur: lp + (l - lp) * k };
};

/** Décor de rue avec ambiance. */
const Rue = ({ moment, allume, graine = 11, centre = [0, 0, -10] as V3 }: { moment: Moment; allume: boolean; graine?: number; centre?: V3 }) => (
  <Ambiance.Provider value={{ moment, allume }}>
    <Lumieres centre={centre} taille={30} />
    <Sol couleur={moment === "nuit" ? "#4f8a3c" : "#76c94f"} />
    <Village graine={graine} />
    <Montagnes />
    <Nuages liste={NUAGES} />
  </Ambiance.Provider>
);

// ===========================================================================
// SCÈNE 1 — « Dans mon village… C'est moi. Nina. » + démonstration arc-en-ciel
// ===========================================================================
export const Scene1 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { n02, n03, n04, fin_n03 } = scene.reperes;
  const p = plan(f, [n02 - 3, n03 + 30, n04 - 3]);
  const debutArc = n03 + 40;
  const arc = f >= debutArc && f < fin_n03 + 2;
  const couleur = arc ? ARC_EN_CIEL[Math.floor((f - debutArc) / 4) % ARC_EN_CIEL.length] : CHEVEUX.normal;

  let cam: Cam;
  if (p === 0) {
    const k = glisse(f, 0, n02, 0, 1, Easing.inOut(Easing.cubic));
    cam = { position: [0.5, 24 - k * 21.5, 38 - k * 29], cible: [0, 2 - k * 0.2, -18 + k * 17], fov: 44 };
  } else if (p === 1) cam = { position: [0.4, 2.3, 6.2 - glisse(f, n02, n03 + 30, 0, 0.8)], cible: [0, 2.1, 0], fov: 38 };
  else if (p === 2) cam = { position: [0.3, 2.45, 3.6 - glisse(f, n03 + 30, n04, 0, 0.5)], cible: [0, 2.4, 0], fov: 36 };
  else cam = { position: [0.3, 2.5, 7.2 - glisse(f, n04, scene.duree, 0, 0.8)], cible: [0, 2.1, 0], fov: 40 };

  const zNina = p === 0 ? -7 + f * 0.04 : 0;
  // les passants se retournent sur elle
  const tourne = p === 0 ? glisse(f, 30, 80, 0, 1) : 1;
  return (
    <Toile3D ciel="jour">
      <Camera {...cam} />
      <Rue moment="jour" allume={false} />
      <Personnage tenue={FIGURANTS[0]} position={[2.8, 0.16, -14]} rotation={[0, Math.PI + tourne * 0.8, 0]} yeux={tourne > 0.5 ? "choc" : "normal"} bouche={tourne > 0.5 ? "o" : "sourire"} />
      <Personnage tenue={FIGURANTS[1]} position={[-3.0, 0.16, -18]} rotation={[0, Math.PI - tourne * 0.9, 0]} yeux={tourne > 0.5 ? "choc" : "normal"} bouche={tourne > 0.5 ? "o" : "sourire"} />
      <Personnage tenue={FIGURANTS[3]} position={[3.6, 0.16, -24]} rotation={[0, -0.6, 0]} pose={{ brasD: [-2.2, 0, -0.2] }} />
      <Personnage
        tenue={NINA}
        position={[0, 0.16, zNina]}
        couleurCheveux={couleur}
        lueurCheveux={arc ? 0.35 : 0}
        yeux={p === 2 && arc ? "choc" : p === 3 ? "ferme" : "normal"}
        sourcils={p === 3 ? "inquiet" : "neutre"}
        bouche={p === 2 && arc ? "o" : p === 3 ? "sourire" : "sourire"}
        parle={bouche(scene, "nina", f)}
        regard={p === 2 ? [0, 0.6] : [0, 0]}
        pose={p === 0 ? marche(f) : p === 1 ? { brasD: [0, 0, -2.5 + Math.sin(f * 0.45) * 0.35] }
          : p === 3 ? { brasG: [0, 0, 0.9], brasD: [0, 0, -0.9] } : {}}
      />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 2 — La classe : contrôle surprise (BLANC), puis 20/20 (DORÉ)
// ===========================================================================
const ELEVES: [Tenue, V3][] = [
  [FIGURANTS[0], [-2.4, 0.3, 1.25]], [FIGURANTS[2], [2.4, 0.3, 1.25]],
  [FIGURANTS[1], [-2.4, 0.3, 3.85]], [FIGURANTS[3], [0, 0.3, 3.85]], [FIGURANTS[4], [2.4, 0.3, 3.85]],
];

export const Scene2 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { blanc, n07, dore } = scene.reperes;
  const p = plan(f, [blanc - 2, n07 - 3, dore - 2]);
  const h = cheveux(f, [[0, CHEVEUX.normal, 0], [blanc, CHEVEUX.blanc, 0.4], [dore, CHEVEUX.dore, 0.45]]);
  const peur = f >= blanc && f < dore;
  const fiere = f >= dore;
  const [sx, sy] = secousse(f, blanc, 0.08);
  const debout = ressort(f, dore, fps);

  let cam: Cam;
  if (p === 0) cam = { position: [3.0, 3.9, 9.5 - glisse(f, 0, blanc, 0, 1.5)], cible: [-0.6, 2.9, -4], fov: 42 };
  else if (p === 1) cam = { position: [0.3 + sx, 2.1 + sy, -1.9 + glisse(f, blanc, n07, 0, 0.4)], cible: [0, 2.0, 1.25], fov: 38 };
  else if (p === 2) cam = { position: [-2.3, 2.5, -2.4], cible: [0.5, 1.8, 0.9], fov: 42 };
  else cam = { position: [0.5, 1.1, -2.6], cible: [0, 2.7, 1.25], fov: 44 };

  // la prof passe du tableau au pupitre de Nina pour rendre la copie
  const posProf: V3 = p < 2 ? [-1.6, 0, -3.7] : [1.35, 0, 0.6];
  return (
    <Toile3D ciel={false}>
      <color attach="background" args={["#f3e3b5"]} />
      <Camera {...cam} />
      <Lumieres centre={[0, 0, 0]} taille={10} intensite={1.05} />
      <Classe />
      <Personnage tenue={PROFESSEURE} position={posProf} rotation={[0, p < 2 ? 0.25 : -1.2, 0]}
        yeux="normal" sourcils={p < 2 ? "colere" : "hauts"} bouche={p < 2 ? "neutre" : "sourire"}
        pose={p < 2 ? { brasD: [-2.4, 0, -0.3] } : { brasD: [-1.4, 0, 0] }} />
      {p === 2 && (
        // la copie dans la main de la prof
        <mesh position={[0.45, 1.75, 0.7]} rotation={[-0.4, -1.2, 0]}>
          <boxGeometry args={[0.55, 0.75, 0.02]} />
          <Plastique color="#ffffff" />
        </mesh>
      )}
      {ELEVES.map(([t, pos], i) => (
        <Personnage key={i} tenue={t} position={pos} rotation={[0, Math.PI, 0]} assis
          yeux={fiere ? "joie" : "normal"} bouche={fiere ? "grand_sourire" : "neutre"}
          pose={fiere ? { brasG: [0, 0, 2.2 + Math.sin(f * 0.5 + i) * 0.2], brasD: [0, 0, -2.2 - Math.sin(f * 0.5 + i) * 0.2] } : {}} />
      ))}
      <Personnage
        tenue={NINA}
        position={[0, 0.3 * (1 - debout), 1.25]}
        rotation={[0, Math.PI, peur ? Math.sin(f * 2.6) * 0.03 : 0]}
        assis={!fiere || debout < 0.5}
        couleurCheveux={h.couleur}
        lueurCheveux={h.lueur}
        yeux={peur ? "choc" : fiere ? "joie" : "normal"}
        sourcils={peur ? "inquiet" : fiere ? "hauts" : "neutre"}
        bouche={peur ? "inquiet" : fiere ? "grand_sourire" : "neutre"}
        regard={peur ? [0, -0.4] : [0, 0]}
        pose={fiere ? { brasG: [0, 0, 2.5 + Math.sin(f * 0.4) * 0.15], brasD: [0, 0, -2.5 - Math.sin(f * 0.4) * 0.15] } : peur ? { brasG: [-0.6, 0, 0.3], brasD: [-0.6, 0, -0.3] } : {}}
      />
      <Sueur position={[0, 2.0, 1.25]} t={peur ? f - blanc - 6 : -1} duree={n07 - blanc} />
      <Paillettes position={[0, 2.7, 1.25]} t={f - dore} rayon={1.1} duree={scene.duree - dore} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 3 — La récré : Théo dit bonjour (ROSE) ; toute la cour a compris
// ===========================================================================
const COUR: [Tenue, V3, number][] = [
  [FIGURANTS[0], [-4.2, 0, -0.8], 0.6], [FIGURANTS[2], [4.0, 0, -1.0], -0.7], [FIGURANTS[1], [-3.4, 0, 3.0], 0.9],
  [FIGURANTS[4], [3.6, 0, 3.2], -1.0], [FIGURANTS[3], [-5.6, 0, 1.4], 1.2],
];

export const Scene3 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { rose, n11 } = scene.reperes;
  const p = plan(f, [rose - 2, n11 - 3]);
  const h = cheveux(f, [[0, CHEVEUX.normal, 0], [rose, CHEVEUX.rose, 0.3]]);
  const amour = f >= rose;
  const xTheo = interpolate(f, [0, 70], [6.5, 1.4], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const theoMarche = f < 70;

  let cam: Cam;
  if (p === 0) cam = { position: [0.3, 2.7, 12.5 - glisse(f, 0, rose, 0, 2)], cible: [0, 2.4, 0.6], fov: 42 };
  else if (p === 1) cam = { position: [-0.5, 2.45, 5.0 - glisse(f, rose, n11, 0, 0.6)], cible: [-1.3, 2.35, 1.0], fov: 38 };
  else cam = { position: [0.2, 4.4, 14 - glisse(f, n11, scene.duree, 0, 1)], cible: [-0.4, 2.0, 0.8], fov: 48 };

  return (
    <Toile3D ciel="jour">
      <Camera {...cam} />
      <Ambiance.Provider value={{ moment: "jour", allume: false }}>
        <Lumieres centre={[0, 0, -2]} taille={16} />
        <Sol couleur="#7acb52" />
        <Ecole />
        <Montagnes z={-170} />
        <Nuages liste={NUAGES} />
      </Ambiance.Provider>
      {COUR.map(([t, pos, rot], i) => {
        const moque = p === 2;
        return (
          <Personnage key={i} tenue={t} position={pos} rotation={[0, moque ? Math.atan2(-1.3 - pos[0], 1 - pos[2]) : rot, 0]}
            yeux={moque ? "joie" : "normal"} bouche={moque ? "grand_sourire" : "sourire"} parle={moque ? 0.5 + Math.abs(Math.sin(f * 0.7 + i)) * 0.5 : 0}
            pose={moque ? { brasD: [-1.45, 0, 0], brasG: [0, 0, 0.3 + Math.sin(f * 0.6 + i) * 0.2] } : {}} />
        );
      })}
      <Personnage tenue={THEO} position={[xTheo, 0, 1.3]} rotation={[0, theoMarche ? -Math.PI / 2 : -0.6, 0]}
        yeux="normal" sourcils="hauts" bouche="sourire"
        pose={theoMarche ? marche(f, 0.32, 0.45) : { brasD: [0, 0, -2.4 + Math.sin(f * 0.5) * 0.3] }} />
      <Personnage
        tenue={NINA}
        position={[-1.3, 0, 1.0]}
        rotation={[0, 0.6, 0]}
        couleurCheveux={h.couleur}
        lueurCheveux={h.lueur}
        yeux={amour ? (p === 2 ? "ferme" : "joie") : "normal"}
        sourcils={amour ? "inquiet" : "neutre"}
        bouche={amour ? "sourire" : "sourire"}
        regard={[0.6, 0]}
        pose={amour ? { brasG: [-1.2, 0.5, 0], brasD: [-1.2, -0.5, 0] } : {}}
      />
      <Coeurs position={[-1.3, 2.4, 1.0]} t={f - rose - 3} taille={1.1} duree={scene.duree - rose} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 4 — Le soir : le journal intime lu à voix haute (ROUGE)
// ===========================================================================
export const Scene4 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { rouge } = scene.reperes;
  const fuite = rouge + 30;
  const p = plan(f, [rouge - 2, fuite]);
  const h = cheveux(f, [[0, CHEVEUX.normal, 0], [rouge, CHEVEUX.rouge, 0.35]]);
  const colere = f >= rouge;
  const [sx, sy] = secousse(f, rouge, 0.12);
  const xFrere = p === 2 ? interpolate(f, [fuite, fuite + 45], [1.15, 9], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) }) : 1.15;

  let cam: Cam;
  if (p === 0) cam = { position: [0.1, 2.3, 10 - glisse(f, 0, rouge, 0, 1.2)], cible: [0.1, 1.8, 0.6], fov: 42 };
  else if (p === 1) cam = { position: [-0.4 + sx, 2.45 + sy, 4.6], cible: [-1.0, 2.35, 0.6], fov: 38 };
  else cam = { position: [0.5, 2.8, 10.5], cible: [1.2, 1.8, 0], fov: 44 };

  return (
    <Toile3D ciel="soir">
      <Camera {...cam} />
      <Rue moment="soir" allume graine={17} />
      {/* le petit frère, journal rose dans les mains */}
      <group>
        <Personnage tenue={FRERE} echelle={0.78} position={[xFrere, 0.16, 1.0]}
          rotation={[0, p === 2 ? Math.PI / 2 : -0.5, 0]}
          yeux={colere ? "choc" : "joie"} bouche={colere ? "o" : "grand_sourire"}
          parle={!colere ? 0.4 + Math.abs(Math.sin(f * 0.9)) * 0.6 : 0}
          pose={p === 2 ? marche(f, 0.7, 0.9) : { brasG: [-1.3, 0.25, 0], brasD: [-1.3, -0.25, 0] }} />
        {p < 2 && (
          <group position={[1.15 - 0.3, 0.16 + 1.32, 1.0 + 0.52]} rotation={[-0.5, -0.5, 0]}>
            <mesh castShadow><boxGeometry args={[0.62, 0.44, 0.1]} /><Plastique color="#ff6fb5" /></mesh>
            <mesh position={[0, 0, 0.055]}><boxGeometry args={[0.16, 0.16, 0.01]} /><Plastique color="#ffd21f" /></mesh>
            <mesh position={[0.31, 0, 0]}><boxGeometry args={[0.02, 0.4, 0.09]} /><Plastique color="#ffffff" /></mesh>
          </group>
        )}
      </group>
      <Personnage
        tenue={NINA}
        position={[-1.0, 0.16, 0.6]}
        rotation={[0, 0.55, colere ? Math.sin(f * 2.4) * 0.035 : 0]}
        couleurCheveux={h.couleur}
        lueurCheveux={h.lueur}
        yeux={colere ? "normal" : "choc"}
        sourcils={colere ? "colere" : "hauts"}
        bouche={colere ? "colere" : "o"}
        regard={[0.7, 0]}
        pose={colere ? { brasG: [0, 0, 0.5], brasD: [0, 0, -0.5] } : { brasG: [-2.6, 0.3, 0], brasD: [-2.6, -0.3, 0] }}
      />
      <Fumee position={[-1.0, 2.9, 0.6]} t={f - rouge - 4} duree={scene.duree - rouge} taille={0.9} />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 5 — La nuit : panne de courant ; les cheveux de Nina éclairent le village
// ===========================================================================
/** Lampadaires proches qui éclairent la rue tant que le courant n'est pas coupé. */
const LAMPES: V3[] = [[-3.75, 3.6, 8], [-3.75, 3.6, -4], [3.75, 3.6, 2], [3.75, 3.6, -10]];

// Villageois répartis en demi-cercle DERRIÈRE Nina (jamais entre elle et la caméra)
const VILLAGEOIS: [Tenue, number][] = FIGURANTS.map((t, i) => [t, 0.15 * Math.PI + (i / (FIGURANTS.length - 1)) * 0.7 * Math.PI]);

export const Scene5 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { n14, lueur, n17, n18 } = scene.reperes;
  const panne = n14 + Math.round(1.35 * fps);
  const p = plan(f, [panne + 18, lueur - 2, n17 - 2]);
  const allume = f < panne;
  const montee = glisse(f, lueur, lueur + 40, 0, 1, Easing.out(Easing.quad));
  const h = cheveux(f, [[0, CHEVEUX.normal, 0], [lueur, CHEVEUX.lumiere, 0]]);
  const lueurCheveux = montee * 1.5 + (f > lueur + 40 ? Math.sin(f * 0.2) * 0.12 : 0);
  // les villageois se rapprochent de la lumière
  const rayon = 5.5 - 2.6 * glisse(f, n17, n18 + 30, 0, 1);
  const fete = f >= n18;

  let cam: Cam;
  if (p === 0) cam = { position: [0.5, 4.2, 15 - glisse(f, 0, panne + 18, 0, 2)], cible: [0, 2.2, -6], fov: 44 };
  else if (p === 1) cam = { position: [0.3, 3.4, 11], cible: [0, 1.6, 0], fov: 46 };
  else if (p === 2) cam = { position: [0.3, 2.4, 4.3 - glisse(f, lueur, n17, 0, 0.6)], cible: [0, 2.3, 0], fov: 38 };
  else cam = { position: [0.3, 5.2, 12.5 - glisse(f, n17, scene.duree, 0, 1.5)], cible: [0, 1.6, 0], fov: 44 };

  return (
    <Toile3D ciel="nuit">
      <Camera {...cam} />
      <Rue moment="nuit" allume={allume} />
      {lueurCheveux > 0.01 && (
        <pointLight position={[0, 2.7, 1.5]} color="#ffd98a" intensity={lueurCheveux * 45} distance={22} decay={1.6} />
      )}
      {allume && LAMPES.map((pos, i) => <pointLight key={i} position={pos} color="#ffd27a" intensity={18} distance={12} decay={1.5} />)}
      {VILLAGEOIS.map(([t, a], i) => {
        const pos: V3 = [Math.cos(a) * rayon, 0.16, -Math.sin(a) * rayon * 0.8];
        const peur = f < lueur;
        return (
          <Personnage key={i} tenue={t} position={pos} rotation={[0, Math.atan2(-pos[0], -pos[2]), 0]}
            yeux={peur ? "choc" : fete ? "joie" : "normal"} bouche={peur ? "o" : fete ? "grand_sourire" : "sourire"}
            oscillation={peur ? Math.sin(f * 2.2 + i) * 0.04 : 0}
            pose={fete ? { brasG: [0, 0, 2.4 + Math.sin(f * 0.5 + i) * 0.2], brasD: [0, 0, -2.4 - Math.sin(f * 0.5 + i) * 0.2] }
              : peur ? { brasG: [-1.0, 0.4, 0], brasD: [-1.0, -0.4, 0] } : {}} />
        );
      })}
      <Personnage
        tenue={NINA}
        position={[0, 0.16, 0]}
        couleurCheveux={h.couleur}
        lueurCheveux={lueurCheveux}
        yeux={f >= lueur ? "joie" : "normal"}
        sourcils="neutre"
        bouche={f >= lueur ? "grand_sourire" : "sourire"}
        pose={fete ? { brasG: [0, 0, 0.7], brasD: [0, 0, -0.7] } : {}}
      />
    </Toile3D>
  );
};

// ===========================================================================
// SCÈNE 6 — Fin : Théo demande à être raccompagné… ROSE, encore
// ===========================================================================
export const Scene6 = ({ scene }: P) => {
  const f = useCurrentFrame();
  const { rose, n21 } = scene.reperes;
  const p = plan(f, [rose - 2]);
  const h = cheveux(f, [[0, CHEVEUX.lumiere, 1.5], [rose, CHEVEUX.rose, 1.4]]);
  const xTheo = interpolate(f, [0, 55], [5.5, 1.3], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const couleurLumiere = f >= rose ? melange("#ffd98a", "#ff6fc1", Math.min(1, (f - rose) / 6)) : "#ffd98a";

  let cam: Cam;
  if (p === 0) cam = { position: [0.4, 2.5, 8.2 - glisse(f, 0, rose, 0, 1)], cible: [0.5, 2.1, 0], fov: 40 };
  else cam = { position: [-0.3, 2.45, 4.4 - glisse(f, rose, scene.duree, 0, 0.7)], cible: [0, 2.35, 0], fov: 38 };

  return (
    <Toile3D ciel="nuit">
      <Camera {...cam} />
      <Rue moment="nuit" allume={false} />
      <pointLight position={[0, 2.7, 1.5]} color={couleurLumiere} intensity={h.lueur * 45} distance={22} decay={1.6} />
      <Personnage tenue={THEO} position={[xTheo, 0.16, 0.3]} rotation={[0, f < 55 ? -Math.PI / 2 : -0.7, 0]}
        yeux="normal" sourcils="hauts" bouche="sourire"
        pose={f < 55 ? marche(f, 0.32, 0.45) : { brasD: [-0.9, 0, -0.2] }} />
      <Personnage
        tenue={NINA}
        position={[0, 0.16, 0]}
        rotation={[0, f >= n21 ? 0 : 0.35, 0]}
        couleurCheveux={h.couleur}
        lueurCheveux={h.lueur}
        yeux={f >= rose ? (f >= n21 ? "normal" : "ferme") : "joie"}
        sourcils={f >= rose ? "inquiet" : "neutre"}
        bouche={f >= n21 ? "grand_sourire" : "sourire"}
        parle={bouche(scene, "nina", f)}
        pose={f >= rose && f < n21 ? { brasG: [-1.2, 0.5, 0], brasD: [-1.2, -0.5, 0] } : {}}
      />
      <Coeurs position={[0, 2.5, 0]} t={f - rose - 3} taille={1.1} duree={scene.duree - rose} />
    </Toile3D>
  );
};
