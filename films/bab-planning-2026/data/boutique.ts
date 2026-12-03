/* Rappel « Cadeaux de Noël » : la boutique du club. SOURCE DE VÉRITÉ de la vidéo 3.
   Noms, prix et photos repris de boxe-academie.fr/eshop.html (prix TTC indicatifs publiés au 28 septembre 2026).
   Photos : public/shop/ (fichiers d'origine du site, 300x300). */

export type Product = { name: string; price: number; img: string };
export type Shelf = { kicker: string; title: string; products: Product[] };

export const SHELVES: Shelf[] = [
  {
    kicker: 'Petits cadeaux · moins de 20 €',
    title: 'PETITS PRIX.',
    products: [
      { name: 'Corde à sauter ajustable Speed', price: 8, img: 'shop/corde-a-sauter-ajustable-speed.jpg' },
      { name: 'Bonnet', price: 10, img: 'shop/bonnet.png' },
      { name: 'Claquettes', price: 16, img: 'shop/claquettes.png' },
    ],
  },
  {
    kicker: 'Aux couleurs de la Boxe Académie',
    title: '100 % CLUB.',
    products: [
      { name: 'Sweat à capuche noir', price: 35, img: 'shop/sweat-a-capuche-noir.png' },
      { name: 'Sweat à capuche Coconut Milk', price: 35, img: 'shop/sweat-a-capuche-coconut-milk.png' },
      { name: 'Tee-shirt oversize noir', price: 20, img: 'shop/tee-shirt-oversize-noir.png' },
    ],
  },
  {
    kicker: 'Le matériel validé par les coachs',
    title: 'POUR LA SALLE.',
    products: [
      { name: 'Gants entraînement', price: 30, img: 'shop/gants-entrainement.png' },
      { name: 'Sac de sport Speedlite IV taille L', price: 25, img: 'shop/sac-de-sport-speedlite-iv-taille-l.png' },
    ],
  },
];

export const SHOP = {
  hook: ['CADEAUX', 'DE NOËL ?'],
  hookSub: 'Pense à la boutique du club.',
  season: 'Noël 2026',
  order: {
    kicker: 'Comment ça marche',
    title: ['COMMANDE', 'EN LIGNE.'],
    steps: ['Choisis tes produits sur HelloAsso', 'Paie en ligne en sécurité', 'Récupère ta commande chez Intersport'],
  },
  end: {
    title: ['BOUTIQUE', 'DU CLUB.'],
    site: 'boxe-academie.fr',
    page: 'E-shop',
    cta: 'COMMANDER',
    platform: 'sur HelloAsso',
    pickup: 'Retrait chez Intersport',
    question: 'Une question ? Philippe',
    phone: '06 83 54 73 53',
    note: 'Prix TTC indicatifs · tailles et disponibilités sur HelloAsso',
  },
  club: ['BOXE', 'ACADÉMIE', 'BRIVE'],
  coverLabel: 'LA BOUTIQUE DU CLUB',
  wish: 'Joyeux Noël',
};

/** « 35 € » avec espace fine insécable, comme en typographie française. */
export const euro = (n: number) => `${n} €`;
