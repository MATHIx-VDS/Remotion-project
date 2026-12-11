// « Planning du jour » : rend les 7 jours + l'image « pas de cours », en post 4:5 et en story 9:16,
// et écrit une légende par jour. Une seule mise en paquet pour les 16 images.
//   node scripts/render-jours.mjs        (ou : npm run jours)
// Sorties : out/planning-jour/post/1-lundi.jpg … 8-repos.jpg, out/planning-jour/story/…, out/planning-jour/legendes.txt
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const site = JSON.parse(fs.readFileSync('data/planning-site.json', 'utf8'));
const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'repos'];
const OUT = 'out/planning-jour';
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const browserExecutable = fs.existsSync('/opt/pw-browsers')
  ? fs.readdirSync('/opt/pw-browsers').filter((d) => d.startsWith('chromium_headless_shell-'))
    .map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p))
  : undefined;
const common = { browserExecutable, chromiumOptions: { gl: 'angle' } };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });

for (const [id, dir] of [['JourPost', 'post'], ['JourStory', 'story']]) {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  for (let day = 0; day < DAYS.length; day++) {
    const inputProps = { day };
    const composition = await selectComposition({ serveUrl, id, inputProps, ...common });
    const output = path.join(OUT, dir, `${day + 1}-${DAYS[day]}.jpg`);
    await renderStill({ serveUrl, composition, output, inputProps, imageFormat: 'jpeg', jpegQuality: 93, ...common });
    console.log(output);
  }
}

// légendes : le planning du jour en texte (lisible sans zoomer, et utile pour la recherche Instagram)
const TAGS = '#BoxeAcademieBrive #Brive #Correze #Boxe #MMA #KickBoxing #BoxeAnglaise #BoxeFrancaise #BoxeThai';
const blocks = DAYS.slice(0, 7).map((d, day) => {
  const list = site.sessions.filter((s) => s.day === day);
  const lines = list.map((s) => `${hhmm(s.start)}–${hhmm(s.start + s.dur)}  ${s.name}${s.note ? ` (${s.note})` : ''}${s.level ? ` · ${s.level}` : ''}`);
  return [`===== ${d.toUpperCase()} =====`, `PLANNING DU ${d.toUpperCase()} 🥊`, '', ...lines, '',
    "2 séances d'essai offertes : 06 77 87 46 25", '39 bis avenue Ribot, Brive', '', TAGS].join('\n');
});
blocks.push(['===== REPOS (fermeture, vacances, férié) =====', "PAS DE COURS AUJOURD'HUI", '',
  'Le club est fermé aujourd’hui. Récupérez bien, on se retrouve au prochain cours !',
  'Planning complet : boxe-academie.fr', '', TAGS].join('\n'));
fs.writeFileSync(path.join(OUT, 'legendes.txt'), blocks.join('\n\n\n') + '\n');
console.log(path.join(OUT, 'legendes.txt'));
