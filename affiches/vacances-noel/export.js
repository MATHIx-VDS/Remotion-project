// Exporte l'affiche « Vacances de Noël » en PNG à la taille exacte, avec un contrôle de la marge de sécurité.
//   node affiches/vacances-noel/export.js apercu      → les 2 variantes × 2 formats dans export/apercu/
//   node affiches/vacances-noel/export.js final a     → la variante choisie : export/post-vacances.png et export/story-vacances.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '../..');
const PAGE = path.join(__dirname, 'affiche.html');
const [mode = 'apercu', choix = 'a'] = process.argv.slice(2);
const jobs = mode === 'final'
  ? [[choix, 'post', 'export/post-vacances.png'], [choix, 'story', 'export/story-vacances.png']]
  : ['a', 'b'].flatMap((v) => ['post', 'story'].map((f) => [v, f, `export/apercu/variante-${v}-${f}.png`]));

(async () => {
  const b = await chromium.launch();
  for (const [v, f, out] of jobs) {
    const H = f === 'story' ? 1920 : 1350;
    const p = await b.newPage({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 });
    await p.goto(`file://${PAGE}?v=${v}&f=${f}`, { waitUntil: 'networkidle' });
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    // tout texte ou logo visible à moins de 80 px d'un bord (250 px en haut et en bas pour la story) est signalé
    const issues = await p.evaluate(({ H, f }) => {
      const out = [];
      const top = f === 'story' ? 250 : 80;
      document.querySelectorAll('.content h1 span, .content h2, .content p, .content img').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || getComputedStyle(el).display === 'none') return;
        if (r.left < 80 || r.right > 1000 || r.top < top || r.bottom > H - top) out.push(`«${(el.textContent || el.alt).trim().slice(0, 28)}» ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`);
      });
      const c = document.querySelector('.content');
      if (c.scrollHeight > c.clientHeight + 1) out.push(`contenu trop haut de ${c.scrollHeight - c.clientHeight} px`);
      return out;
    }, { H, f });
    fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
    await p.locator('.slide').screenshot({ path: path.join(ROOT, out) });
    console.log(out, issues.length ? '\n  ⚠ ' + issues.join('\n  ⚠ ') : 'ok');
    await p.close();
  }
  await b.close();
})();
