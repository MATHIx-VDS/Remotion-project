# Boxe Académie Brive : réseaux sociaux

Relire ce fichier avant chaque nouvelle demande.

## Le club

- Boxe Académie Brive (Brive-la-Gaillarde), site : boxe-academie.fr
- Disciplines : boxe anglaise, boxe française, boxe thaï, MMA, LadyBoxe, boxe loisir
- Mathis, stagiaire, gère l'Instagram du club. Le président s'appelle Christian.

## Ton

Sportif, dur, jeune, pas ringard.

## Charte graphique (identique sur tous les visuels, pour un feed cohérent)

| Élément | Règle |
| --- | --- |
| Fond | noir |
| Accents | orange, la couleur du logo : `#E8511E` (relevée sur le X de « BOXE ») |
| Texte | blanc |
| Titres | typo très grasse et condensée : Anton, Bebas Neue ou Oswald Bold. Anton est dans `films/bab-championnat-regional/public/fonts`. |
| Texte courant | Inter ou Montserrat. Inter est installé sur la machine et aussi dans `films/bab-planning-2026/public/fonts`. |
| Logo | `./assets/logo.png`, la version « sticker » avec un contour blanc, lisible sur le noir. Toujours visible, jamais déformé (proportions 1014×900). |

## Règles de production

- Ne rien inventer : afficher uniquement les informations données (pas de date, de lieu, de prix ni de nom ajoutés).
- Aucune photo de banque d'images avec filigrane. Faire des visuels 100 % graphiques, ou utiliser les photos du club
  fournies (par exemple `./assets/photo.jpg`).
- Marges de sécurité : rien d'important à moins de 80 px des bords.
- Story 1080×1920 : laisser 250 px libres en haut et en bas pour l'interface d'Instagram.
- Formats : post feed 1080×1350 (4:5), story 1080×1920 (9:16).
- Fabrication : HTML/CSS, puis export PNG avec Playwright (déjà installé, `require('playwright')`). Les exports vont
  dans `./export/`.
- Toujours montrer un aperçu et proposer des variantes avant de finaliser quand c'est demandé.
- Photos de mineurs : ne pas les pousser sur GitHub.

## Gala « Le Choc des Gaillards III »

- Date : samedi 27 mars 2027, à partir de 18h00
- Lieu : Espace des 3 Provinces, Brive-la-Gaillarde
- Organisé par la Boxe Académie Brive
- Fédérations partenaires : FFBoxe, FF Savate, FFKMDA (logos dans ./assets/ffboxe.png, ./assets/ffsavate.png,
  ./assets/ffkmda.png). Ne jamais redessiner ces logos : utiliser les fichiers fournis tels quels, sans les déformer.
- C'est la 3e édition : le chiffre romain « III » fait partie de l'identité de l'événement
- Mission : lancer la pré-communication du gala sur l'Instagram du club
- Photo éventuelle : ./assets/photo-gala.jpg (vraie photo du club). Pas de silhouette de boxeur générée par IA.
- Visuels : `affiches/gala/` (affiche, save the date, compte à rebours J-XX)

## Demandes à venir (garder la même charte)

- Visuels sponsors : un sponsor par visuel.
- Planning du jour en image.
- Annonce du gala : voir la section Gala ci-dessus.
- Vœux 2027.
