# 🎈 Léo — le garçon dont la tête gonfle quand il ment

Vidéo verticale **9:16 (1080 × 1920)** d'environ **55 secondes**, au format « histoire racontée » de TikTok : un seul narrateur (Léo), des plans courts, des gros plans, des bulles de dialogue et des sous-titres jaunes mot à mot. Tout est fabriqué en code avec [Remotion](https://www.remotion.dev) et Three.js : le même Léo d'un bout à l'autre, sans générateur vidéo IA.

## L'histoire

| # | Scène | Narration (résumé) | Bulles / textes |
|---|---|---|---|
| 1 | Le village | « Dans mon village, il y a une règle… chaque fois que tu mens, ta tête gonfle. » Un voisin ment : *POP*. « Moi, c'est Léo… je mens tout le temps. » | « J'ai jamais triché aux cartes ! » |
| 2 | Cuisine | Maman demande les devoirs. « Je réponds : oui. » *POP* | « T'as fait tes devoirs ? » · MENSONGE N°1 |
| 3 | École | « Mon chien l'a mangé. » *POP* « Le problème… j'ai même pas de chien. » | « Il est où, ton devoir ? » · MENSONGE N°2 |
| 4 | Rue | La fille la plus populaire du village. « Je soulève 200 kilos. » *POP* « Et là… j'ai décollé. » | « Tu fais du sport ? » · MENSONGE N°3 |
| 5 | Ciel | « 300 mètres au-dessus du village. » Maman crie d'en bas. « J'arrive dans 2 minutes. » *POP* « Grosse erreur. » | « LÉO ! À TABLE ! » · 300 MÈTRES |
| 6 | La vérité | « J'ai dit la vérité. » La tête se dégonfle, vrille, chute, étoiles. « Morale : dis toujours la vérité. Sinon… partie 2 ? » | « D'accord… J'AI MENTI ! » · LA VÉRITÉ |

## Les deux versions

- **`Leo`, sans musique** (version principale) : narration + bruitages. Ajoutez la musique **dans TikTok** : *Ajouter un son*, ou, sur une vidéo dont vous aimez le son, touchez le disque en bas à droite puis *Utiliser ce son*. TikTok a les droits sur les sons de sa bibliothèque.
- **`LeoAvecMusique`** : même vidéo avec la petite musique pizzicato synthétisée par le projet (libre de droits).

## Publier sur TikTok

1. Récupérez le MP4 (envoyé dans la conversation).
2. Ajoutez le son depuis la bibliothèque TikTok (version sans musique), volume du son original à 100 % et musique vers 15-25 % pour que la voix reste audible.
3. Activez l'étiquette **« Contenu généré par IA »** : la voix est une voix de synthèse.
4. Les sous-titres sont déjà incrustés : n'ajoutez pas les sous-titres automatiques.

## La voix

Synthèse vocale [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (licence Apache 2.0, usage commercial autorisé) : une voix masculine lisant le français, mélangée à un peu de voix féminine et légèrement aiguë pour sonner « ado ». Chaque phrase est vérifiée par transcription automatique (Whisper). Il reste un léger accent.

**Pour une voix plus naturelle**, le mieux est d'enregistrer la narration vous-même (texte complet dans `scripts/voix.py`, une phrase par fichier `public/voix/n01.wav` … `n21.wav`), puis de relancer le minutage : la vidéo se recale toute seule sur vos durées.

## Modifier la vidéo depuis un iPad (GitHub Codespaces)

1. Sur la page GitHub du dépôt : **Code → Codespaces → Create codespace** (sur la branche de ce projet).
2. Dans le terminal :
   ```bash
   cd leo-video
   npm install
   npm run studio
   ```
   Ouvrez le port **3000** dans le navigateur : c'est **Remotion Studio**, avec une timeline image par image.
3. Pour fabriquer le MP4 : `npm run render` (sans musique) ou `npx remotion render LeoAvecMusique out/leo-musique.mp4`. Comptez 10 à 20 minutes : la 3D est calculée sans carte graphique.

### Où changer quoi

| Je veux changer… | Fichier |
|---|---|
| le texte de la narration, la voix | `scripts/voix.py` puis `npm run voix` |
| le minutage, les pauses | `src/timeline.ts` |
| les bulles, textes du haut, « POP ! », sous-titres, volumes | `src/Video.tsx` |
| les plans, caméras, expressions | `src/scenes/Scenes.tsx` |
| la taille de la tête à chaque scène | `TETE` dans `src/scenes/commun.tsx` |
| les personnages (couleurs, coiffures) | `src/3d/Personnage.tsx` |
| le village, la cuisine, l'école, la lumière | `src/3d/Decors.tsx` |

### Régénérer les voix (facultatif)

```bash
pip install -r requirements.txt     # Python 3.10 à 3.12
npm run voix                         # régénère public/voix/*.wav et src/voix.json
```

## Comment c'est construit

```
leo-video/
├── src/
│   ├── Root.tsx            compositions « Leo » et « LeoAvecMusique » (1080×1920, 30 i/s)
│   ├── Video.tsx           montage : scènes, sous-titres, bulles, POP, traits de vitesse, audio
│   ├── timeline.ts         minutage calculé depuis la durée réelle de la narration
│   ├── voix.json           durées + minutage mot à mot (généré par scripts/voix.py)
│   ├── scenes/
│   │   ├── commun.tsx      toile 3D, ressorts, secousses, découpage en plans
│   │   └── Scenes.tsx      les 6 scènes, chacune découpée en plans courts
│   └── 3d/
│       ├── Personnage.tsx  personnages en blocs ; tête-cube qui devient ballon en gonflant
│       ├── Decors.tsx      village, montagnes, nuages, cuisine, école, effets
│       └── materiaux.tsx   matériau « plastique de jouet »
├── scripts/
│   ├── voix.py             narration (Kokoro) + minutage des sous-titres (Whisper)
│   └── sons.py             bruitages et musique synthétisés
└── public/                 voix et sons utilisés par la vidéo
```

L'astuce de la tête-ballon : la géométrie de la tête contient une seconde forme (une sphère). Plus la tête gonfle, plus le cube se transforme en sphère, et le visage et les cheveux suivent la surface.
