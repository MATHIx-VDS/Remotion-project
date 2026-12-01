# 🎬 Histoires TikTok en 3D (personnages en blocs)

Vidéos verticales **9:16 (1080 × 1920)** au format « histoire racontée » de TikTok : un narrateur à la première personne, des plans courts, des gros plans, des bulles de dialogue, des onomatopées et des sous-titres jaunes mot à mot. Tout est fabriqué en code avec [Remotion](https://www.remotion.dev) et Three.js, sans générateur vidéo IA.

| Histoire | Composition | Durée | Résumé |
|---|---|---|---|
| **Nina** | `Nina` / `NinaAvecMusique` | ~53 s | Ses cheveux changent de couleur selon ses émotions… jusqu'à la nuit de la panne de courant. |
| **Léo** | `Leo` / `LeoAvecMusique` | ~55 s | Sa tête gonfle comme un ballon à chaque mensonge. |

---

## 🌈 Nina — la fille dont les cheveux changent de couleur

| # | Scène | Narration (résumé) | Effets |
|---|---|---|---|
| 1 | Le village (jour) | « Dans mon village, il y a une fille que tout le monde reconnaît de loin. C'est moi. Nina. » Ses cheveux passent par toutes les couleurs. | arc-en-ciel |
| 2 | La classe | Contrôle surprise : **BLANC**, la peur. Une semaine plus tard, 20/20 : **DORÉ**, la fierté. | sueur, copie « 20/20 », paillettes |
| 3 | La récré | Théo, le garçon le plus stylé de l'école, dit bonjour : **ROSE**. Toute la cour a compris. | cœurs, « BOUM BOUM ! » |
| 4 | Le soir | Le petit frère lit son journal intime à voix haute : **ROUGE**. | fumée, « GRRR ! » |
| 5 | La nuit | Panne de courant dans tout le village. Les cheveux de Nina s'allument et éclairent la rue : un super-pouvoir. | « CLAC ! », lumière, villageois |
| 6 | Fin (nuit) | Théo demande à être raccompagné… **ROSE**, encore. « Partie 2 ? » | lumière rose, cœurs |

Voix : la voix française native de Kokoro, un peu plus aiguë (pas d'accent).

## 🎈 Léo — le garçon dont la tête gonfle quand il ment

Le voisin ment, sa tête gonfle ; Léo ment à sa mère, au prof, à la fille la plus populaire du village… jusqu'à s'envoler à 300 mètres. La vérité le fait dégonfler, vriller et s'écraser. Voix : voix masculine de Kokoro lisant le français (léger accent).

---

## Les deux versions de chaque vidéo

- **Sans musique** (recommandé) : ajoutez le son dans **TikTok** (*Ajouter un son*, ou *Utiliser ce son* depuis une autre vidéo). Volume du son original à 100 %, musique vers 15-25 %.
- **Avec musique** : petite musique pizzicato synthétisée par le projet (libre de droits).

Sur TikTok, activez l'étiquette **« Contenu généré par IA »** (voix de synthèse). Les sous-titres sont déjà incrustés.

## Modifier ou créer une histoire depuis un iPad (GitHub Codespaces)

1. Page GitHub du dépôt → **Code → Codespaces → Create codespace** (sur la branche du projet).
2. Dans le terminal :
   ```bash
   cd leo-video
   npm install
   npm run studio        # Remotion Studio sur le port 3000
   ```
3. Fabriquer un MP4 : `npm run render:nina` ou `npm run render:leo` (10 à 20 min, la 3D est calculée sans carte graphique).

### Où changer quoi

| Je veux changer… | Fichier |
|---|---|
| le texte de la narration | `scripts/voix.py` (listes `REPLIQUES_NINA`, `REPLIQUES_LEO`), puis `npm run voix:nina` |
| le minutage, les pauses, les couleurs des cheveux de Nina | `src/nina/timeline.ts` |
| les bulles, textes du haut, onomatopées, bruitages | `src/nina/Video.tsx` (ou `src/leo/Video.tsx`) |
| les plans, caméras, expressions | `src/nina/Scenes.tsx` (ou `src/leo/Scenes.tsx`) |
| les personnages (tenues, coiffures, lunettes) | `src/3d/Personnage.tsx` |
| le village, l'école, la cuisine, le jour / soir / nuit | `src/3d/Decors.tsx` |
| la salle de classe | `src/3d/Classe.tsx` |
| cœurs, paillettes, fumée, sueur | `src/3d/Effets.tsx` |

### Créer une nouvelle histoire

1. Ajoutez une liste de répliques dans `scripts/voix.py` et une entrée dans `HISTOIRES`, puis `python scripts/voix.py <nom>`.
2. Copiez le dossier `src/nina/` en `src/<nom>/` et adaptez `timeline.ts`, `Scenes.tsx`, `Video.tsx`.
3. Déclarez la composition dans `src/Root.tsx`.

### Régénérer les voix et les sons (facultatif)

```bash
pip install -r requirements.txt     # Python 3.10 à 3.12
npm run voix:nina                    # public/voix-nina/*.wav + src/nina/voix.json
npm run sons                         # public/sons/*.wav (bruitages et musique synthétisés)
```

## Comment c'est construit

```
leo-video/
├── src/
│   ├── Root.tsx              les compositions (Nina, Leo, avec / sans musique)
│   ├── commun/
│   │   ├── histoire.ts       minutage générique calé sur la durée réelle des voix
│   │   ├── scene3d.tsx       toile 3D, ciels jour / soir / nuit, caméra, ressorts, plans
│   │   └── ui.tsx            sous-titres, bulles, onomatopées, textes du haut, vignette
│   ├── nina/                 timeline, scènes et montage de Nina (+ voix.json)
│   ├── leo/                  timeline, scènes et montage de Léo (+ voix.json)
│   └── 3d/
│       ├── Personnage.tsx    personnages en blocs (tête qui gonfle, cheveux qui changent de couleur)
│       ├── Decors.tsx        village, montagnes, nuages, cuisine, école, ambiance jour/soir/nuit
│       ├── Classe.tsx        salle de classe
│       ├── Effets.tsx        cœurs, paillettes, fumée, sueur
│       └── materiaux.tsx     matériau « plastique de jouet »
├── scripts/
│   ├── voix.py               narration (Kokoro, Apache 2.0) + minutage des sous-titres (Whisper)
│   └── sons.py               bruitages et musique synthétisés
└── public/                   voix et sons utilisés par les vidéos
```
