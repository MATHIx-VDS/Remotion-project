# Boxe Académie Brive · Vœux 2027 + annonce du gala

Reel 9:16 de 15 s (1080x1920, 60 i/s, H.264 CRF 18, son AAC 320 kb/s), avec sa couverture et sa légende.

| Livrable | Contenu |
|---|---|
| `out/voeux-2027-gala.mp4` | le Reel, avec la bande-son |
| `out/cover-voeux-2027.jpg` | couverture 1080x1920 (les textes tiennent dans le recadrage 3:4 de la grille du profil) |
| `out/legendes.txt` | légende (CTA, 2 emojis, hashtags) |
| `out/beats.txt` | temps forts, si vous remplacez la musique dans Instagram |

## Déroulé

| Temps | Plan | Texte | Son |
|---|---|---|---|
| 0–2 s | salle sombre, panneau « ROUND 2026 » au-dessus du ring, faisceau, fumée, cordes floues | — | cloche du ring |
| 2–4 s | le panneau se retourne : « ROUND 2027 » (2027 en orange), confettis orange | — | impact, le beat démarre |
| 4–6 s | macro des bandes blanches, poussière de craie | BONNE | impact |
| 6–8 s | coup dans le sac, explosion de craie, sueur, affiches, lumière de fenêtre, secousse | ANNÉE | impact + coup de poing |
| 8–10 s | pattes d'ours avec le coach, néons, zooms sur chaque frappe | 2027 🥊 | impact + frappes |
| 10–12 s | flash blanc, ring vide sous un projecteur, fumée, chaises vides | Et cette année… / LE GALA ARRIVE | boum + cloche, silence, impact |
| 12–15 s | couloir, boxeur capuche vu de dos, gants sur l'épaule, lumière orange | ON SE RETROUVE EN 2027 🔥 / Boxe Académie Brive / Infos à venir | le beat revient, cloche de fin |

Tout le minutage est dans **`data/timeline.json`**, lu à la fois par la vidéo (`src/`) et par la bande-son (`scripts/sound.py`) :
déplacer un repère décale l'image et le son ensemble. Les textes sont dans le même fichier (`copy`).

## Commandes

```bash
npm install
npm run prep      # étalonne les images (assets/canva -> public/img), plateaux propres du panneau, texture de fumée
npm run audio     # synthétise la bande-son -> public/audio/voeux-2027.wav
npm run render    # -> out/voeux-2027-gala.mp4
npm run cover     # -> out/cover-voeux-2027.jpg
npx remotion studio
node scripts/stills.mjs Voeux 30,120,246,366,484,700,790   # images de contrôle
```

## Images

- Les 7 plans sont des images générées par IA sur Canva (photoréalistes, 1620x2880, soit 1,5 fois la vidéo pour pouvoir
  pousser la caméra), rangées telles quelles dans `assets/canva/`. Boxeurs adultes, aucune blessure visible.
- Le mouvement vient du montage : poussées et coups de zoom, secousses sur les impacts, roulis de marche dans le couloir,
  particules (confettis, craie, sueur, poussière dans la lumière), fumée animée, néons qui grésillent, lampe qui s'allume.
- Étalonnage commun (`scripts/prep.py`) : sombre et désaturé, seuls les oranges francs gardent leur couleur, noirs denses,
  ombres un peu froides, grain et vignettage par-dessus.
- Le plan 2 est une retouche du plan 1 (même cadrage). Pour le retournement, le panneau est découpé (`data/flip.json`)
  et pivote en 3D devant un décor où il a été effacé ; le nouveau panneau se plaque avec un léger rebond.
- Plan 4 : l'affiche du mur disait « CHAMPIONSHIP 2025 » ; « 2025 » a été effacé (une date passée dans des vœux 2027).

## Son

Entièrement synthétisé par `scripts/sound.py` (aucun échantillon, aucune musique d'un tiers : libre de droits par construction) :
beat phonk/trap à 120 BPM (808 saturée, clap, charleston avec roulements, mélodie de cowbell), cloche de ring,
impacts sourds sur chaque mot, coup de poing, frappes sur pattes d'ours, montées, whoosh, boum du flash, battements de cœur.
Une mesure = 2 s = un plan : les coupes tombent sur les temps forts.

## Non renseigné volontairement

Ni date, ni lieu, ni tarif du gala : le brief dit « Infos à venir ».
