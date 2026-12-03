# Boxe Académie Brive · Planning 2026-2027 + Téléthon 2026

Deux Reels 9:16 (1080x1920, 60 i/s, H.264 CRF 18), sans son, avec couvertures et légendes.

| Livrable | Contenu |
|---|---|
| `out/planning-2026-2027.mp4` | 31,5 s : intro « PLANNING 2026–2027 / MIS À JOUR. », compteur 10H → 21H30, zoom jour par jour, dézoom « UN COURS POUR TOI. », end card, planning complet figé 2 s |
| `out/telethon-2026.mp4` | 17,8 s : vente de gâteaux du samedi 5 décembre, 10H – 12H, ton chaud, typographie et icônes au trait |
| `out/cover-planning.jpg`, `out/cover-telethon.jpg` | couvertures 1080x1920 (l'essentiel tient dans le recadrage 3:4 de la grille) |
| `out/legendes.txt` | une légende par vidéo (CTA, 2 emojis max, hashtags) |
| `out/beats.txt` | temps forts pour caler musique et bruitages |

## Modifier le planning

Tout vient de **`data/planning.ts`** (cours, horaires, badges, accroches, textes de l'end card et du Téléthon).
Aucun composant ne contient d'horaire ni de nom de cours en dur : la planche, les zooms et le cadrage se recalculent.
Le design system (couleurs, typos, easings, timings, zones de sécurité) est dans `src/theme.ts`.

## Commandes

```bash
npm install
npx remotion studio                       # aperçu
npm run render                            # les deux vidéos
npx remotion still CoverPlanning out/cover-planning.jpg --image-format=jpeg --jpeg-quality=92
npx remotion still CoverTelethon out/cover-telethon.jpg --image-format=jpeg --jpeg-quality=92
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
