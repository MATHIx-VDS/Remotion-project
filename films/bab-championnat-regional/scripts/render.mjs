// Rend les deux visuels « Championnat régional — Les résultats » en une seule mise en paquet :
//   out/resultats-championnat-regional-carre.jpg   post Instagram/Facebook 1080×1080
//   out/resultats-championnat-regional-story.jpg   story 1080×1920
//   node scripts/render.mjs        (ou : npm run render)
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const browserExecutable = fs.existsSync('/opt/pw-browsers')
  ? fs.readdirSync('/opt/pw-browsers').filter((d) => d.startsWith('chromium_headless_shell-'))
    .map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p))
  : undefined;
const common = { browserExecutable, chromiumOptions: { gl: 'angle' } };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
fs.mkdirSync('out', { recursive: true });

for (const [id, suffix] of [['Carre', 'carre'], ['Story', 'story']]) {
  const composition = await selectComposition({ serveUrl, id, inputProps: {}, ...common });
  const output = `out/resultats-championnat-regional-${suffix}.jpg`;
  await renderStill({ serveUrl, composition, output, imageFormat: 'jpeg', jpegQuality: 94, ...common });
  console.log(output);
}
