# Boxe Académie Brive · Planning 2026-2027 + Téléthon 2026 + Boutique de Noël

Trois Reels 9:16 (1080x1920, 60 i/s, H.264 CRF 18), sans son, avec couvertures et légendes.

| Livrable | Contenu |
|---|---|
| `out/planning-2026-2027.mp4` | 31,5 s : intro « PLANNING 2026–2027 / MIS À JOUR. », compteur 10H → 21H30, zoom jour par jour, dézoom « UN COURS POUR TOI. », end card, planning complet figé 2 s |
| `out/telethon-2026.mp4` | 17,8 s : vente de gâteaux du samedi 5 décembre, 10H – 12H, ton chaud, typographie et icônes au trait |
| `out/boutique-noel-2026.mp4` | 18 s : « CADEAUX DE NOËL ? », guide cadeaux par budget (8 produits, vrais prix du site), commande en ligne, end card boutique |
| `out/cover-planning.jpg`, `out/cover-telethon.jpg`, `out/cover-boutique.jpg` | couvertures 1080x1920 (l'essentiel tient dans le recadrage 3:4 de la grille) |
| `out/legendes.txt` | une légende par vidéo (CTA, 2 emojis max, hashtags) |
| `out/beats.txt` | temps forts pour caler musique et bruitages |

## Affiche « planning de la semaine » (image fixe)

| Livrable | Contenu |
|---|---|
| `out/planning-semaine-post.jpg` | post 4:5 (1080×1350) : les 7 jours, tous les cours, encart « 2 séances d'essai offertes », adresse |
| `out/planning-semaine-story.jpg` | même affiche en story 9:16 (1080×1920), marges de l'interface respectées |
| `out/legende-planning-semaine.txt` | légende prête à coller |

L'affiche ne lit pas `data/planning.ts` (données du Reel) mais **le planning en ligne du site** : `scripts/fetch-planning.py`
copie dans `data/planning-site.json` le bloc `#planning-data` de boxe-academie.fr, tenu à jour dans l'administration du site.

```bash
npm run affiche   # récupère le planning du site puis rend le post et la story
```

Après chaque modification du planning sur le site, relancer `npm run affiche` : l'image suit (cours, horaires, publics, précisions).
Le gabarit place lui-même les jours et les cours, réduit une précision trop longue, et cale l'encart d'essai sous la 2e colonne.

## Images « planning du jour » (une par jour)

| Fichier | Contenu |
| --- | --- |
| `out/planning-jour/post/1-lundi.jpg` … `7-dimanche.jpg` | « PLANNING DU [JOUR] », post 4:5 (1080×1350) |
| `out/planning-jour/story/1-lundi.jpg` … `7-dimanche.jpg` | même image en story 9:16 (1080×1920) |
| `out/planning-jour/{post,story}/8-repos.jpg` | « Pas de cours aujourd'hui » : jours de fermeture, fériés, vacances |
| `out/planning-jour/legendes.txt` | une légende Instagram prête à copier pour chaque jour + repos |

Les images ne portent pas de date : elles resservent chaque semaine. Les données viennent du planning en ligne du site
(comme l'affiche de la semaine). Après une modification du planning sur le site :

```bash
npm run jours   # récupère le planning du site puis rend les 16 images et les légendes
```

## Modifier le planning

Tout vient de **`data/planning.ts`** (et **`data/boutique.ts`** pour la boutique) (cours, horaires, badges, accroches, textes de l'end card et du Téléthon).
Aucun composant ne contient d'horaire ni de nom de cours en dur : la planche, les zooms et le cadrage se recalculent.
Le design system (couleurs, typos, easings, timings, zones de sécurité) est dans `src/theme.ts`.

## Commandes

```bash
npm install
npx remotion studio                       # aperçu
npm run render                            # planning + Téléthon
npx remotion render Boutique out/boutique-noel-2026.mp4 --crf=18
npx remotion still CoverPlanning out/cover-planning.jpg --image-format=jpeg --jpeg-quality=92
npx remotion still CoverTelethon out/cover-telethon.jpg --image-format=jpeg --jpeg-quality=92
npx remotion still CoverBoutique out/cover-boutique.jpg --image-format=jpeg --jpeg-quality=92
node scripts/stills.mjs Planning 100,470,1405   # images de contrôle
```

## Écarts assumés par rapport au brief

- **Polices** : Oswald et Inter sont les fichiers woff2 d'origine de Google Fonts, mais hébergés dans `public/fonts`
  (`src/fonts.ts`) au lieu de `@remotion/google-fonts` : le navigateur de rendu ne pouvait pas les télécharger dans cet environnement.
- **Accroche du jeudi** raccourcie en « LES ADOS / FRAPPENT FORT. » pour rester lisible en gros.
- **Compteur** de 10H à 21H30, soit les vraies bornes de la semaine (dimanche 10:00, derniers cours jusqu'à 21:30).
- **Durées** : chaque jour reste 2,25 s à l'écran pour que l'accroche soit lisible au moins 1,2 s.
- Le MMA ados du samedi (annulé) n'apparaît nulle part.
- Pour les cours sans public précisé dans les données, la carte n'affiche pas de public (rien d'inventé).

## Boutique de Noël

- Produits, prix et photos repris de boxe-academie.fr/eshop.html (prix TTC indicatifs publiés au 28 septembre 2026,
  mention reprise en bas de l'end card). Photos d'origine en 300x300 : affichées en tuiles de 288 px pour rester nettes.
- Numéro affiché : celui que le site donne pour les questions boutique (Philippe, 06 83 54 73 53).
- Aucune date limite de commande n'est annoncée (le site n'en donne pas).
- Ambiance de Noël dessinée (`src/components/Xmas.tsx`, aucun clipart) : guirlandes lumineuses qui scintillent,
  halos de lumière, neige et flocons, neige au sol, étincelles dorées, nœuds cadeau sur les produits,
  prix sur étiquettes cadeau, « Joyeux Noël » manuscrit (police Great Vibes, fichier Google Fonts dans `public/fonts`).
