/* Planning 2026-2027 de la Boxe Académie Brive : SOURCE DE VÉRITÉ unique.
   Aucun composant ne contient d'horaire ou de nom de cours en dur : tout vient d'ici.
   (Le MMA ados du samedi est annulé : il n'existe pas dans ces données.) */

export type Badge = 'NOUVEAU' | 'NOUVEL HORAIRE';

export type Course = {
  start: string; // « HH:MM »
  end: string;
  name: string;
  audience?: string;
  badge?: Badge;
};

export type DayKey = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche';

export type Day = {
  key: DayKey;
  label: string; // « Lundi »
  courses: Course[];
};

export const SEASON = '2026–2027';

export const WEEK: Day[] = [
  {
    key: 'lundi',
    label: 'Lundi',
    courses: [
      { start: '12:15', end: '13:00', name: 'Cross Boxing', audience: 'Tous niveaux' },
      { start: '18:00', end: '19:00', name: 'BodyBoxe', audience: 'Dès 15 ans' },
      { start: '18:00', end: '19:30', name: 'Boxe Anglaise Amateur' },
      { start: '19:00', end: '20:30', name: 'MMA Global', audience: 'Adultes 15 ans+' },
      { start: '19:30', end: '21:00', name: 'Boxe Thaï / K1', audience: 'Adultes 15 ans+' },
    ],
  },
  {
    key: 'mardi',
    label: 'Mardi',
    courses: [
      { start: '18:00', end: '19:00', name: 'Body Karaté avec Audrey', audience: 'Dès 15 ans', badge: 'NOUVEAU' },
      { start: '19:00', end: '20:30', name: 'Boxe Loisir', audience: 'Dès 15 ans' },
      { start: '19:00', end: '20:30', name: 'MMA Cage Control', audience: 'Adultes 15 ans+' },
      { start: '20:30', end: '21:30', name: 'Lady Boxe' },
    ],
  },
  {
    key: 'mercredi',
    label: 'Mercredi',
    courses: [
      { start: '16:30', end: '17:15', name: 'Baby Boxe', audience: '4–6 ans', badge: 'NOUVEL HORAIRE' },
      { start: '16:30', end: '17:30', name: 'Kickboxing enfants', audience: '6–9 ans' },
      { start: '17:30', end: '18:30', name: 'Boxe Éducative Assaut' },
      { start: '17:30', end: '18:30', name: 'Kickboxing ados', audience: '10–14 ans' },
      { start: '18:30', end: '20:00', name: 'Boxe Anglaise Amateur' },
      { start: '18:30', end: '20:00', name: 'Kickboxing adultes', audience: '15 ans+' },
      { start: '20:00', end: '21:30', name: 'Boxe Française', audience: 'Ados & adultes' },
    ],
  },
  {
    key: 'jeudi',
    label: 'Jeudi',
    courses: [
      { start: '17:30', end: '19:00', name: 'Striking', audience: '9–14 ans', badge: 'NOUVEAU' },
      { start: '18:30', end: '19:30', name: 'BodyBoxe', audience: 'Dès 15 ans' },
      { start: '19:00', end: '20:30', name: 'MMA Lutte & Sol', audience: 'Adultes 15 ans+' },
      { start: '19:30', end: '21:00', name: 'Boxe Loisir', audience: 'Dès 15 ans' },
    ],
  },
  {
    key: 'vendredi',
    label: 'Vendredi',
    courses: [
      { start: '17:30', end: '18:30', name: 'Boxe Éducative Assaut' },
      { start: '18:30', end: '20:00', name: 'Boxe Anglaise Amateur' },
      { start: '19:00', end: '20:30', name: 'MMA Striking', audience: 'Adultes 15 ans+' },
      { start: '20:00', end: '21:00', name: 'Lady Boxe' },
    ],
  },
  {
    key: 'samedi',
    label: 'Samedi',
    courses: [
      { start: '10:30', end: '12:00', name: 'Kickboxing / Boxe Thaï / K1', audience: 'Enfants · dès 8 ans' },
      { start: '10:30', end: '12:00', name: 'Kickboxing / Boxe Thaï / K1', audience: 'Ados · 10–14 ans' },
      { start: '10:30', end: '12:00', name: 'Kickboxing / Boxe Thaï / K1', audience: 'Adultes · 15 ans+' },
      { start: '10:30', end: '12:00', name: 'Boxe Française', audience: 'Ados & adultes' },
      { start: '15:30', end: '17:00', name: 'Open Mat', audience: 'Sur invitation · 16 ans+' },
    ],
  },
  {
    key: 'dimanche',
    label: 'Dimanche',
    courses: [{ start: '10:00', end: '11:30', name: 'BodyBoxe', audience: 'Dès 15 ans' }],
  },
];

/** Un temps fort par jour : le cours mis en avant (repéré par son nom et son heure) et l'accroche. */
export type Highlight = {
  day: DayKey;
  course: { name: string; start: string };
  subtitle: string; // affiché tel quel : « Jour · Cours · heure »
  hook: string[]; // l'accroche, une entrée par ligne
};

export const HIGHLIGHTS: Highlight[] = [
  { day: 'lundi', course: { name: 'Cross Boxing', start: '12:15' }, subtitle: 'Lundi · Cross Boxing · 12:15', hook: ['MÊME À MIDI.'] },
  { day: 'mardi', course: { name: 'Body Karaté avec Audrey', start: '18:00' }, subtitle: 'Mardi · Body Karaté · 18:00', hook: ['NOUVEAU :', 'BODY KARATÉ.'] },
  { day: 'mercredi', course: { name: 'Baby Boxe', start: '16:30' }, subtitle: 'Mercredi · Baby Boxe · 16:30', hook: ['DÈS 4 ANS.'] },
  { day: 'jeudi', course: { name: 'Striking', start: '17:30' }, subtitle: 'Jeudi · Striking 9–14 ans · 17:30', hook: ['LES ADOS', 'FRAPPENT FORT.'] },
  { day: 'vendredi', course: { name: 'Lady Boxe', start: '20:00' }, subtitle: 'Vendredi · Lady Boxe · 20:00', hook: ['ENTRE FILLES.'] },
  { day: 'samedi', course: { name: 'Open Mat', start: '15:30' }, subtitle: 'Samedi · Open Mat · 15:30', hook: ['LE SAMEDI AUSSI.'] },
  { day: 'dimanche', course: { name: 'BodyBoxe', start: '10:00' }, subtitle: 'Dimanche · BodyBoxe · 10:00', hook: ['7 JOURS SUR 7.'] },
];

/** Textes de l'intro, du dézoom et de l'end card. */
export const COPY = {
  intro: { title: ['PLANNING', SEASON], updated: 'MIS À JOUR.', changes: '4 CHANGEMENTS' },
  clock: { from: 10, to: 21.5, hook: 'QUAND TU VEUX.' }, // premier cours 10:00, dernier cours jusqu'à 21:30
  overview: ['UN COURS', 'POUR TOI.'], // une entrée par ligne
  club: { name: ['BOXE', 'ACADÉMIE', 'BRIVE'], site: 'boxe-academie.fr', call: 'APPELER', phone: '06 77 87 46 25', address: 'Avenue Ribot · Brive' },
};

/** Annonce Téléthon (vidéo 2). */
export const TELETHON = {
  mobilise: ['LA BOXE ACADÉMIE', 'SE MOBILISE'],
  cause: 'POUR LE TÉLÉTHON.',
  what: 'VENTE DE GÂTEAUX',
  price: 'DON LIBRE',
  date: 'SAMEDI 5 DÉCEMBRE',
  hours: '10H – 12H',
  where: ['À LA SALLE', 'AVENUE RIBOT, BRIVE'],
  bakers: ['Tu cuisines ?', 'Dépose tes gâteaux sucrés ou salés dès 9h30.'],
  thanks: ['MERCI POUR', 'VOTRE SOLIDARITÉ'],
  club: 'BOXE ACADÉMIE BRIVE',
};

/** Helpers */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const findDay = (key: DayKey) => {
  const d = WEEK.find((x) => x.key === key);
  if (!d) throw new Error(`Jour inconnu : ${key}`);
  return d;
};
export const findCourseIndex = (h: Highlight) => {
  const i = findDay(h.day).courses.findIndex((c) => c.name === h.course.name && c.start === h.course.start);
  if (i < 0) throw new Error(`Cours introuvable : ${h.subtitle}`);
  return i;
};
