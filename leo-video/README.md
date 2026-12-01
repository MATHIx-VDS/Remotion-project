# 🎈 Léo — le garçon dont la tête gonfle quand il ment

Vidéo verticale **9:16 (1080 × 1920)** d'environ **41 secondes**, entièrement fabriquée en code avec [Remotion](https://www.remotion.dev) et Three.js. Aucun générateur vidéo IA (Veo, Kling, Sora) : les personnages en blocs, les décors et les animations sont construits en 3D, donc **le même Léo d'un bout à l'autre**.

## L'histoire (6 scènes)

| # | Scène | Ce qui se passe | Texte du haut |
|---|---|---|---|
| 1 | Rue du village | « Moi, c'est Léo ! Et j'ai un petit problème. » — sa tête gonfle un peu, *pop* | — |
| 2 | Cuisine | Maman : « T'as fait tes devoirs ? » Léo, regard fuyant : « Euh… oui. » — *POP*, la tête double | MENSONGE N°1 |
| 3 | Devant l'école | Le prof chauve à lunettes : « Il est où… ton devoir ? » « Mon chien l'a mangé. » — *POP* | MENSONGE N°2 |
| 4 | Dans la rue | La fille : « Tu fais du sport, toi ? » « Je soulève 200 kg ! » — *POP*, la tête l'emporte dans le ciel | MENSONGE N°3 |
| 5 | Dans le ciel | Maman, d'en bas : « Léo ! À table ! » « J'arrive dans 2 minutes ! » — *POP* | 300 MÈTRES |
| 6 | La vérité | « D'accord, d'accord ! J'ai menti ! » — la tête se dégonfle, vrille, chute, étoiles. « Morale : dis toujours la vérité. Sinon… partie 2 ? » | LA VÉRITÉ |

Les voix off de Léo (« Premier mensonge de la journée », « J'ai même pas de chien »…) sont dites sans bouger les lèvres ; les dialogues font bouger la bouche des personnages.

## Ce qui est inclus

- **Voix** : synthèse vocale [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (licence Apache 2.0, usage commercial autorisé). Kokoro n'a qu'une voix française féminine, donc :
  - Léo = voix masculine (espagnole) lisant le français, mélangée à un peu de voix féminine et légèrement aiguë → voix d'ado ;
  - Maman = voix française ; Prof = voix masculine (portugaise) plus grave ; Fille = voix française plus aiguë.
  - Chaque réplique a été vérifiée par transcription automatique (Whisper). Il reste un léger accent sur les voix masculines.
- **Sous-titres** jaunes en gras, **un mot à la fois**, calés sur la voix au mot près.
- **Textes du haut** en majuscules, **bulle de BD « POP ! »** + flash à chaque mensonge.
- **Bruitages** (pop, couinement de ballon, boing, décollage, vent, oiseaux, dégonflage « pfrrrt », crash, étoiles) et **musique** pizzicato : tous **synthétisés** par `scripts/sons.py`, donc sans problème de droits.

## Publier sur TikTok

1. Récupérez `out/leo.mp4` (envoyé dans la conversation).
2. Dans TikTok, activez l'étiquette **« Contenu généré par IA »** : les voix sont des voix de synthèse.
3. Pas besoin de sous-titres automatiques : ils sont déjà incrustés. Si vous ajoutez quand même du texte dans CapCut ou TikTok, laissez libre la zone du milieu-bas de l'écran (vers 60 % de la hauteur) où sont les sous-titres.

## Modifier la vidéo depuis un iPad (GitHub Codespaces)

1. Sur la page GitHub du dépôt : **Code → Codespaces → Create codespace** (sur la branche de ce projet).
2. Dans le terminal :
   ```bash
   cd leo-video
   npm install
   npm run studio
   ```
   Codespaces propose d'ouvrir le port **3000** dans le navigateur : c'est **Remotion Studio**, avec une timeline pour voir chaque image.
3. Pour fabriquer le MP4 : `npm run render` → fichier `out/leo.mp4` (clic droit → *Download*). Comptez 10 à 20 minutes : la 3D est calculée sans carte graphique.

### Où changer quoi

| Je veux changer… | Fichier |
|---|---|
| le minutage, les pauses, l'ordre des répliques | `src/timeline.ts` |
| les textes du haut, la bulle POP, les sous-titres, le volume des sons | `src/Video.tsx` |
| les mouvements, expressions, caméras de chaque scène | `src/scenes/Scenes.tsx` |
| la taille de la tête à chaque scène | `TETE` dans `src/scenes/commun.tsx` |
| les couleurs et tenues des personnages | `LEO`, `MAMAN`, `PROF`, `FILLE` dans `src/3d/Personnage.tsx` |
| le village, la cuisine, l'école, les nuages | `src/3d/Decors.tsx` |
| le texte des répliques ou les voix | `scripts/voix.py` puis `npm run voix` |

### Régénérer les voix (facultatif)

Les fichiers audio sont déjà dans `public/voix/`. Pour changer une réplique :
```bash
pip install -r requirements.txt     # Python 3.10 à 3.12
npm run voix                         # régénère public/voix/*.wav et src/voix.json
```
Le minutage de la vidéo (`src/timeline.ts`) se recale tout seul sur la nouvelle durée des voix.

## Comment c'est construit

```
leo-video/
├── src/
│   ├── Root.tsx            composition « Leo » 1080×1920, 30 i/s
│   ├── Video.tsx           montage : scènes, sous-titres, textes, bulles POP, audio
│   ├── timeline.ts         minutage calculé depuis la durée réelle des voix
│   ├── voix.json           durées + minutage mot à mot (généré par scripts/voix.py)
│   ├── scenes/
│   │   ├── commun.tsx      toile 3D, ressorts, secousses de caméra
│   │   └── Scenes.tsx      les 6 scènes
│   └── 3d/
│       ├── Personnage.tsx  personnage en blocs ; tête-cube qui devient ballon en gonflant
│       ├── Decors.tsx      village, montagnes, nuages, cuisine, école, effets
│       └── materiaux.tsx   matériau « plastique de jouet »
├── scripts/
│   ├── voix.py             répliques (Kokoro) + minutage des sous-titres (Whisper)
│   └── sons.py             bruitages et musique synthétisés
└── public/                 voix et sons utilisés par la vidéo
```

L'astuce de la tête-ballon : la géométrie de la tête contient une seconde forme (une sphère). Plus la tête gonfle, plus le cube se transforme en sphère, et le visage et les boucles suivent la surface.
