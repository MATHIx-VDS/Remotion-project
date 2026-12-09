// Rend les visuels de chaque partenaire en une seule mise en paquet :
//   out/<id>/partenaire-<id>-reel.mp4   Reel 9:16, 1080×1920, 60 i/s, 9,4 s, avec le son
//   out/<id>/partenaire-<id>-story.jpg  Story 9:16 (sert aussi de couverture du Reel)
//   out/<id>/partenaire-<id>-post.jpg   Post 4:5, 1080×1350
//
//   node scripts/render-all.mjs                     tous les partenaires de data/sponsors.json
//   node scripts/render-all.mjs debard boulangerie  seulement ceux-là (par id)
//   node scripts/render-all.mjs --stills            sans les Reels (plus rapide)
//   node scripts/render-all.mjs --check=40,90,420   images de contrôle du Reel dans out/stills
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v = true] = a.slice(2).split('='); return [k, v]; }));
const data = JSON.parse(fs.readFileSync('data/sponsors.json', 'utf8'));
const wanted = args.filter((a) => !a.startsWith('--'));
const list = data.partenaires.filter((p) => !wanted.length || wanted.includes(p.id));
if (!list.length) throw new Error(`aucun partenaire ne correspond à : ${wanted.join(', ')}`);

const browserExecutable = fs.existsSync('/opt/pw-browsers')
  ? fs.readdirSync('/opt/pw-browsers').filter((d) => d.startsWith('chromium_headless_shell-'))
    .map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p))
  : undefined;
const common = { browserExecutable, chromiumOptions: { gl: 'angle' } };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });

for (const p of list) {
  const inputProps = { id: p.id };
  const dir = path.join('out', p.id);
  fs.mkdirSync(dir, { recursive: true });
  if (flags.check) {
    fs.mkdirSync('out/stills', { recursive: true });
    const composition = await selectComposition({ serveUrl, id: 'Reel', inputProps, ...common });
    for (const frame of flags.check.split(',').map(Number)) {
      const output = `out/stills/${p.id}_${String(frame).padStart(3, '0')}.png`;
      await renderStill({ serveUrl, composition, frame, output, inputProps, ...common });
      console.log(output);
    }
    continue;
  }
  for (const [id, suffix] of [['Story', 'story'], ['Post', 'post']]) {
    const composition = await selectComposition({ serveUrl, id, inputProps, ...common });
    const output = path.join(dir, `partenaire-${p.id}-${suffix}.jpg`);
    await renderStill({ serveUrl, composition, output, inputProps, imageFormat: 'jpeg', jpegQuality: 93, ...common });
    console.log(output);
  }
  if (!flags.stills) {
    const composition = await selectComposition({ serveUrl, id: 'Reel', inputProps, ...common });
    const output = path.join(dir, `partenaire-${p.id}-reel.mp4`);
    let last = -1;
    await renderMedia({
      serveUrl, composition, inputProps, outputLocation: output, codec: 'h264', crf: 18, audioCodec: 'aac', audioBitrate: '320k',
      imageFormat: 'jpeg', jpegQuality: 95, colorSpace: 'bt709', ...common,
      onProgress: ({ progress }) => {
        const pc = Math.floor(progress * 10);
        if (pc !== last) { last = pc; process.stdout.write(`${p.id} ${pc * 10} %\r`); }
      },
    });
    console.log(output);
  }
}
