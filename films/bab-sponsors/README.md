# Boxe Académie Brive · visuels « Partenaire officiel »

Un visuel par sponsor, publié à tour de rôle toutes les deux semaines. La scène est la même pour tous les sponsors, seuls le logo et le nom changent. Chaque visuel existe en trois formats :

| Fichier | Format | Usage |
|---|---|---|
| `out/<id>/partenaire-<id>-reel.mp4` | Reel 9:16, 1080×1920, 60 i/s, 9,4 s, son | Fil Instagram/Facebook et story |
| `out/<id>/partenaire-<id>-story.jpg` | Story 9:16, 1080×1920 | Story fixe, ou couverture du Reel |
| `out/<id>/partenaire-<id>-post.jpg` | Post 4:5, 1080×1350 | Publication photo classique |
| `out/<id>/legende.txt` | Texte | Légende prête à coller |

Le dossier `out/exemple/` contient la démonstration du modèle, avec un emplacement de logo vide.

## Direction artistique

- **Décor.** Arène réelle : un ring vide sous un projecteur, avec de la fumée et des faisceaux. L'étalonnage est naturel : les ombres sont relevées et ne tombent pas dans le noir bouché.
- **Rappel des flammes.** Des braises orange montent du bas de l'image. Le visuel de référence (DTMS Fight Night) a seulement inspiré l'ambiance, ses illustrations (tigre, dragon) ne sont pas reprises.
- **Typographie.** Celle du site du club : Big Shoulders Black pour les titres, Archivo pour le texte. Aucun emoji dans l'image.
- **Couleurs.** Celles du site : orange `#FF5A1F` et blanc cassé `#F4F1EC`.
- **Logo du sponsor.** Il est posé sur une plaque, avec des coins de cadrage orange.
  - La plaque est blanche par défaut.
  - Si le logo est dessiné sur un fond plein, elle prend la couleur de ce fond.
  - Si le logo est blanc, elle passe en sombre.
  - Si le logo est très large (logo texte), la plaque prend la forme d'un bandeau.
- **Signature.** Le vrai logo du club, détouré en sticker, accompagné de « Merci pour votre soutien » et du compte Instagram.
- **Animation du Reel.**
  1. Les projecteurs s'allument en clignotant.
  2. « Partenaire officiel » monte par masque.
  3. Le logo arrive sur l'impact : onde de choc, fumée, flash.
  4. Le nom et l'activité du sponsor apparaissent, puis la signature du club.
  5. Un reflet passe sur la plaque.
- **Son.** Un beat phonk à 120 BPM, synthétisé ici et donc libre de droits. La cloche de ring sonne en fin de boucle.
- **Marges Instagram.** Rien d'important dans les 220 px du haut ni dans les 380 px du bas, zones couvertes par l'interface du Reel.

## Ajouter un partenaire

1. Mettre son logo dans `assets/logos/`. Le meilleur format est un SVG ou un PNG transparent d'au moins 1000 px. Un JPG sur fond blanc fonctionne aussi.
2. Ajouter une entrée dans `data/sponsors.json` (bloc `partenaires`). Les commentaires `//` ci-dessous sont des explications : ne pas les recopier, le JSON ne les accepte pas.

   ```json
   {
     "id": "debard",                         // court, sans espace ni accent : nom des fichiers
     "nom": "Groupe Debard Automobiles",     // nom du partenaire (légende, et sous le logo)
     "afficherNom": true,                    // false si le logo contient déjà le nom (wordmark)
     "activite": "Concessionnaire · Brive",  // ligne grise sous le nom ("" pour l'enlever)
     "logo": "debard.png",                   // fichier dans assets/logos/
     "panneau": null,                        // couleur de plaque imposée, ex. "#0E2A5C" (null = automatique)
     "instagram": "@compte_du_partenaire",   // cité dans la légende
     "site": "",                             // ajouté à la légende
     "message": ""                           // phrase en plus dans la légende
   }
   ```

   Supprimer l'entrée `exemple` une fois les vrais partenaires saisis.
3. Lancer :

   ```bash
   npm install        # la première fois seulement
   npm run prep       # rogne les logos, choisit la couleur de plaque, étalonne l'arène
   npm run render     # tous les partenaires : Reel + story + post (≈ 4 min par Reel)
   npm run planning   # dates, légendes, agenda
   ```

   Pour ne rendre qu'un partenaire : `node scripts/render-all.mjs debard`.
   Pour les images seules, plus rapide : `--stills`.

Les textes communs se règlent dans le bloc `visuel` de `data/sponsors.json` : surtitre « Saison 2026 — 2027 », titre, remerciement.

## Partenaires actuels et origine des logos

25 partenaires, d'après la page « Ils nous font déjà confiance » de la plaquette du club (photo envoyée le 11/12/2026).

- **Logos officiels téléchargés** : Intersport, Citroën (Midi Auto Tulle), Crédit Agricole, Téréva (Wikimedia Commons) ;
  INISUP (inisup.fr) ; PES (p-e-s.fr, logo blanc, d'où le panneau sombre).
- **Logos repris de la photo** (aucun fichier officiel trouvé en ligne) : TDSC, Festival Production, Capeneo Job, Elaz Market,
  BBLOX, Devaud TP, Énergie 19, @com Brive, Loc' Vaisselle 19, Edenauto, Victor Fortunato, Blédina, Direct Cuisines,
  Girerd ENR, Isoreno France, V and B, Otago, Serrurerie Métallerie (R L T), foureimmo.fr.
  Éclairage du papier égalisé, puis agrandissement ×4 (Real-ESRGAN general-x4v3) : lisibles sur l'affiche, mais les petites
  lignes de texte restent floues. Dès qu'un partenaire envoie son logo (PNG/SVG), le déposer dans `assets/logos/<id>.png`
  puis `npm run prep && npm run render -- --stills <id>`.
- **Nom non affiché** (lecture incertaine sur la photo) : Serrurerie Métallerie, foureimmo.fr. Leur légende reste générique.
- **Non repris** (logo illisible ou nom inconnu sur la photo) : carré violet, chevron bleu, carte de visite noire, Le Collonges,
  Esprit du Sud, « & … Noir », logo noir et rouge (« Truffe… »), logo bleu sur fond noir, deux logos ronds noirs,
  menuiserie PVC Alu Bois.

## Publication toutes les deux semaines

Le bloc `publication` de `data/sponsors.json` règle le planning : date de début, intervalle, heure, nombre de publications.

- **Intervalle.** Par défaut 14 jours, pour que la publication tombe toujours le même jour (un mardi sur deux à 18 h 30). Mettre 15 pour un rythme strict de 15 jours.
- **Fichiers produits par `npm run planning` :**
  - `out/planning-sponsors.csv` : le tableau des dates, des fichiers et des légendes (s'ouvre dans Excel).
  - `out/planning-sponsors.ics` : les mêmes dates en rendez-vous, avec un rappel 30 minutes avant. Il s'importe dans l'agenda du téléphone.

Il y a deux façons de publier :

1. **Programmation dans Meta Business Suite (recommandé, gratuit, outil officiel de Meta).**
   - Importer en une fois les Reels de la série.
   - Programmer chaque publication à sa date, pour Instagram et Facebook ensemble.
   - Une fois programmé, tout part seul : il suffit de recommencer quand la série est épuisée ou qu'un sponsor arrive.
2. **Publication 100 % automatique par l'API Instagram.**
   - Il faut un compte Instagram professionnel relié à la page Facebook du club, une application Meta et un jeton d'accès.
   - Une tâche planifiée rend alors le visuel du jour et le publie sans intervention.
   - À mettre en place seulement si la programmation dans Meta Business Suite ne suffit pas.
