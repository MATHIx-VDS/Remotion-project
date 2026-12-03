# Boxe Académie Brive · « 2 champions du monde » (pub / recap, 26 s)

Recap de l'entraînement du 28.11.2026 avec Kevin Albertus et Chloé Nandi, en Remotion (React + TypeScript).

## Livrables (`out/`)
| Fichier | Contenu |
|---|---|
| `pub_bab_champions.mp4` | 1080×1920, 30 i/s, H.264, 26 s (Reels / stories) |
| `pub_bab_champions_4x5.mp4` | 1080×1350, même montage adapté (fil Facebook / Instagram) |
| `cover.jpg` | couverture du Reel 1080×1920 |
| `beats.txt` | timecodes des coupes et des titres, pour caler une musique à 120 BPM dans CapCut |
| `legende.txt` | légende de publication |

## Code
- `src/theme.ts` : palette (4 couleurs), polices, easings, timeline calée sur une grille de 120 BPM, formats et zones de sécurité, tailles des photos.
- `src/scenes/` : une scène par fichier (hook, sparring, fiche champion ×2, élever le niveau, s'ouvrir/partager, groupe et citation, end card).
- `src/components/` : `Photo` (recadrage, push-in/panoramique, étalonnage, contrôle ×1,15 max), `MaskText` (lettres révélées par masque, stagger 1 frame, spring), `Graphics` (labels, filets, coins de cadre, grain, bandeau orange, whip pan).
- `scripts/prep_photos.py` : copie et légère accentuation des photos ; `scripts/stills.mjs` : images de contrôle.

```bash
npm install
npx tsc --noEmit
node scripts/stills.mjs Pub916 50,125,215          # images de contrôle
npx remotion render Pub916 out/pub_bab_champions.mp4 --crf=17
npx remotion render Pub45 out/pub_bab_champions_4x5.mp4 --crf=17
npx remotion still Cover out/cover.jpg --frame=60 --image-format=jpeg
```

## Choix et écarts par rapport au brief
- **Agrandissement ≤ 115 %** : seule la photo du sparring peut remplir le 9:16. Les autres sont des panneaux ou bandeaux sur fond noir. `Photo` refuse tout cadrage qui dépasserait ×1,15.
- **Kevin Albertus** : portrait de l'affiche officielle (il n'apparaît qu'en petit sur la photo de groupe, à gauche, tee-shirt « tmb »). **Chloé Nandi** : photo où elle tient des pattes d'ours face à un coach du club.
- **Polices** : « Big Shoulders Display » a été fusionnée par Google Fonts dans « Big Shoulders » (coupe Display = taille optique 72). Les fichiers woff2 de Google Fonts sont hébergés dans `public/fonts`, parce que le Chrome de rendu de Remotion ne pouvait pas les télécharger dans cet environnement (certificat du proxy).
- **Flou du whip pan** : flou directionnel horizontal (filtre SVG), proportionnel à la vitesse, à la place de `CameraMotionBlur`, qui laissait des copies fantômes visibles.
- **Photo 6** (groupe en plan large) non utilisée : doublon moins net de la photo de groupe.
- **Son** : vidéo muette, comme demandé, avec `beats.txt`.
