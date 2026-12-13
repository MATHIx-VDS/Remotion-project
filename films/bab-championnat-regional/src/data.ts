// Tout le texte du visuel, tel que donné par le club. Rien d'inventé : pas de date, pas de lieu,
// pas de noms pour les médailles de bronze (le club ne les a pas donnés).
export const TEXTE = {
  surtitre: 'Championnat régional',
  titre: 'Les résultats',
  bilan: [
    { n: 5, label: 'Champions' },
    { n: 4, label: 'Vice-champions' },
    { n: 3, label: 'Médailles de bronze' },
  ],
  qualifies: {
    texte: '3 qualifiés pour les championnats de France :',
    noms: ['Julien', 'Diégo', 'Nathan'],
  },
  listes: [
    { titre: 'Champions', noms: ['Julien', 'Diégo', 'Chem’s', 'Juan', 'Soufia'] },
    { titre: 'Vice-champions', noms: ['Nathan', 'William', 'Malo', 'Raphaël'] },
  ],
  club: 'Boxe Académie Brive',
  site: 'boxe-academie.fr',
};

// Photos retouchées (scripts/enhance.py) : taille d'origine, pour recadrer sans déformer.
export const PHOTOS = {
  groupe: { file: 'photos/groupe.jpg', w: 1600, h: 1200 },
  victoire: { file: 'photos/victoire.jpg', w: 1536, h: 2048 },
  coinGants: { file: 'photos/coin-gants.jpg', w: 1536, h: 2048 },
  highKick: { file: 'photos/high-kick.jpg', w: 1536, h: 2048 },
  conseils: { file: 'photos/conseils-adulte.jpg', w: 1536, h: 2048 },
} as const;
export type PhotoId = keyof typeof PHOTOS;
