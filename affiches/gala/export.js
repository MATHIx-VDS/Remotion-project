// Exporte les visuels du gala en PNG à la taille exacte, avec un contrôle des marges de sécurité.
//   node affiches/gala/export.js apercu            → 2 variantes × 2 formats dans export/apercu/
//   node affiches/gala/export.js final a           → export/gala-post.png et export/gala-story.png (+ save the date)
//   node affiches/gala/export.js compte a 30       → export/gala-j30-post.png et export/gala-j30-story.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '../..');
const [mode = 'apercu', choix = 'a', n = '30'] = process.argv.slice(2);
const page = (f) => path.join(__dirname, f);
let jobs;
if (mode === 'final') {
  jobs = [
    ['affiche.html', choix, 'post', 'export/gala-post.png'],
    ['affiche.html', choix, 'story', 'export/gala-story.png'],
    ['save-the-date.html', choix, 'post', 'export/gala-save-the-date-post.png'],
    ['save-the-date.html', choix, 'story', 'export/gala-save-the-date-story.png'],
  ];
} else if (mode === 'compte') {
  jobs = ['post', 'story'].map((f) => ['compte-a-rebours.html', choix, f, `export/gala-j${n}-${f}.png`, `&j=${n}`]);
} else {
  const quoi = process.argv[3] ? [process.argv[3]] : ['affiche', 'save-the-date', 'compte-a-rebours'];
  jobs = [];
  for (const q of quoi) for (const v of ['a', 'b']) for (const f of ['post', 'story'])
    jobs.push([`${q}.html`, v, f, `export/apercu/gala-${q}-${v}-${f}.png`, q === 'compte-a-rebours' ? '&j=30' : '']);
}

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [file, v, f, out, extra = ''] of jobs) {
    if (!fs.existsSync(page(file))) continue;
    const H = f === 'story' ? 1920 : 1350;
    const p = await b.newPage({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 });
    await p.goto(`file://${page(file)}?v=${v}&f=${f}${extra}`, { waitUntil: 'networkidle' });
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
      if (window.GALA && GALA.logos) await GALA.logos;
    });
    // tout texte ou logo à moins de 80 px d'un bord (250 px en haut et en bas pour la story) est signalé
    const issues = await p.evaluate(({ H, f }) => {
      const out = [];
      const tb = f === 'story' ? 250 : 80;
      document.querySelectorAll('.content h1 span, .content p, .content img, .content .fede, .content .emblem, .content .num').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || getComputedStyle(el).display === 'none') return;
        if (r.left < 80 || r.right > 1000 || r.top < tb || r.bottom > H - tb) out.push(`«${(el.textContent || el.alt || el.className).trim().slice(0, 28)}» ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`);
      });
      const c = document.querySelector('.content');
      if (c.scrollHeight > c.clientHeight + 1) out.push(`contenu trop haut de ${c.scrollHeight - c.clientHeight} px`);
      const manque = [...document.querySelectorAll('.fede.manque')].map((e) => e.dataset.nom);
      if (manque.length) out.push('logos absents (emplacement réservé) : ' + manque.join(', '));
      return out;
    }, { H, f });
    fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
    await p.locator('.slide').screenshot({ path: path.join(ROOT, out) });
    console.log(out, issues.length ? '\n  ⚠ ' + issues.join('\n  ⚠ ') : 'ok');
    await p.close();
  }
  await b.close();
})();
