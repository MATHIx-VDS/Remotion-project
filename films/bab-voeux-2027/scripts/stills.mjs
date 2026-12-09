// Rend des images fixes de contrôle (une par scène + transitions), en une seule mise en paquet.
// node scripts/stills.mjs Planning 60,300,450 [dossier]
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const [id = 'Planning', list = '60', outDir = 'out/stills'] = process.argv.slice(2);
const frames = list.split(',').map(Number);
fs.mkdirSync(outDir, { recursive: true });
const browser = fs.readdirSync('/opt/pw-browsers').filter((d) => d.startsWith('chromium_headless_shell-'))
  .map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p));
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id, browserExecutable: browser });
for (const frame of frames) {
  const output = path.join(outDir, `${id}_${String(frame).padStart(3, '0')}.png`);
  await renderStill({ serveUrl, composition, frame, output, browserExecutable: browser, chromiumOptions: { gl: 'angle' } });
  console.log(output);
}
