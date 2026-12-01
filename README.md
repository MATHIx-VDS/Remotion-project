# Remotion-project
Projet de création de vidéo avec Remotion et Claude.

## « Dans cette ville… » — épisode Léo (la tête qui gonfle)

Vidéo verticale 1080×1920, même format que la vidéo « Wazaaa » : décor 3D en blocs, un mot de sous-titre
à la fois au centre, étiquettes jaunes en haut à gauche, bulles de BD et gros chiffres jaunes.

```
npm install
npm run studio            # aperçu
npm run render            # -> out/tete-gonfle.mp4
```

### La voix
La voix est **clonée à partir de la vidéo d'origine** avec [Chatterbox multilingue](https://github.com/resemble-ai/chatterbox)
(open source, licence MIT, gère le français) :

1. on isole la voix de la vidéo d'origine (musique retirée) avec `demucs` ;
2. on donne ~10 s de cette voix comme référence à Chatterbox (`audio_prompt_path`) ;
3. chaque phrase de `voice/script.json` est générée séparément, puis `voice/assemble.py`
   choisit la meilleure prise (vérif. par Whisper), coupe les silences, colle le tout dans
   `public/voix.wav` et écrit les temps de chaque mot dans `src/timeline.json` (sous-titres + timing des scènes).

Pour changer le texte : modifie `voice/script.json`, régénère les phrases, relance `python3 voice/assemble.py <dossier_prises>`.

### Épisode 2 : « La nuit » (voix seule)
Composition `LaNuit` (`src/Nuit.tsx`), texte dans `voice/script_nuit.json`, rendu : `npm run render:nuit`. Pas de musique ni de bruitages.

### Sons
`voice/make_sfx.py` synthétise tous les bruitages (gonflement, pop, crash, sonnerie, whoosh) et la petite musique de fond :
aucun fichier externe, aucun problème de droits.
