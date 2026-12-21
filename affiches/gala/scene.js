// Décor commun aux visuels du gala « Le Choc des Gaillards III » :
// projecteurs, fumée, cordes de ring floues, braises, vignettage, et les logos (club + fédérations).
// Tout est dessiné en SVG/CSS : aucune photo de banque d'images, aucune silhouette générée.
(() => {
  const q = new URLSearchParams(location.search);
  const v = q.get('v') === 'b' ? 'b' : 'a';
  const f = q.get('f') === 'story' ? 'story' : 'post';
  const H = f === 'story' ? 1920 : 1350;
  const W = 1080;
  const slide = document.getElementById('slide');
  slide.classList.add('v' + v, f);
  const page = slide.dataset.page || 'affiche';
  window.GALA = { v, f, H, page };

  // hasard reproductible
  let s = (v === 'a' ? 3 : 7) * 9973 + (f === 'story' ? 17 : 0);
  const r = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  let defs = '', body = '', mask = '';
  const blur = (id, sd) => { defs += `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`; };
  [['b4', 4], ['b8', 8], ['b14', 14], ['b30', 30], ['b60', 60], ['b90', 90]].forEach(([i, d]) => blur(i, d));
  defs += `
    <filter id="smoke" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${v === 'a' ? '0.0034 0.006' : '0.005 0.0032'}" numOctaves="5" seed="${v === 'a' ? 11 : 23}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.84  0 0 0 0 0.7  2.9 0 0 0 -1.28"/>
    </filter>
    <filter id="glow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="vignette" cx=".5" cy=".45" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".95"/></radialGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>`;

  // faisceau : cône du projecteur (x0,y0) vers (x1,y1), demi-largeur w1 à l'arrivée
  const beam = (x0, y0, x1, y1, w1, o, id) => {
    const n = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
    const pts = `${x0 + nx * 10},${y0 + ny * 10} ${x0 - nx * 10},${y0 - ny * 10} ${x1 - nx * w1},${y1 - ny * w1} ${x1 + nx * w1},${y1 + ny * w1}`;
    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop offset="0" stop-color="#FFE2B8" stop-opacity="1"/><stop offset=".3" stop-color="#FFB466" stop-opacity=".55"/><stop offset="1" stop-color="#E8511E" stop-opacity="0"/></linearGradient>`;
    body += `<polygon points="${pts}" fill="url(#${id})" opacity="${o * 0.5}" filter="url(#b14)" style="mix-blend-mode:screen"/>`;
    mask += `<polygon points="${pts}" fill="url(#${id})" opacity="${Math.min(1, o * (v === 'a' ? 1.05 : 1.6))}" filter="url(#b30)"/>`;
    body += `<circle cx="${x0}" cy="${y0}" r="46" fill="#FFD9A6" opacity="${o * 0.8}" filter="url(#b30)" style="mix-blend-mode:screen"/><circle cx="${x0}" cy="${y0}" r="9" fill="#FFF3E2" opacity="${o}" filter="url(#b4)"/>`;
  };

  // cordes du ring : cylindres effilés (sombres, liseré orange de contre-jour)
  const rope = (x0, y0, x1, y1, sag, w, b, op, light = 1) => {
    const d = (o) => `M${x0} ${y0 + o}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2 + o} ${x1} ${y1 + o}`;
    return `<g opacity="${op}" filter="url(#b${b})" fill="none" stroke-linecap="round">
      <path d="${d(0)}" stroke="#121010" stroke-width="${w}"/>
      <path d="${d(-w * 0.16)}" stroke="#5f5853" stroke-width="${w * 0.56}" opacity="${light}"/>
      <path d="${d(-w * 0.28)}" stroke="#efe7de" stroke-width="${w * 0.16}" opacity="${light}"/>
      <path d="${d(w * 0.36)}" stroke="#E8511E" stroke-width="${w * 0.16}" opacity=".75"/>
    </g>`;
  };

  if (v === 'a') {
    // rampe de projecteurs au plafond, faisceaux croisés vers le centre
    const cy = { affiche: f === 'story' ? 720 : 470, std: f === 'story' ? 800 : 560, compte: f === 'story' ? 760 : 520 }[page];
    const lamps = [[120, 0.55], [330, 0.8], [540, 1], [750, 0.8], [960, 0.55]];
    lamps.forEach(([x, o], i) => {
      const tx = 540 + (540 - x) * 0.55, k = (H * 1.05) / cy;
      beam(x, -6, x + (tx - x) * k, H * 1.05, x === 540 ? 330 : 190, o, 'bA' + i);
    });
    // cordes du ring derrière le titre, floues
    const ys = {
      affiche: f === 'story' ? [1000, 1110, 1220] : [620, 715, 810],
      std: f === 'story' ? [1180, 1290, 1400] : [840, 935, 1030],
      compte: f === 'story' ? [880, 990, 1100] : [570, 660, 750],
    }[page];
    ys.forEach((y) => { body += rope(-60, y - 34, W + 60, y - 34, 34, 30, 4, 0.6, 0.8); });
  } else {
    // B : trois barres de lumière orange forment le III, vues à travers les cordes du ring
    const cfg = {
      affiche: f === 'story' ? [290, 820, [690, 815, 940], 40] : [100, 560, [712, 822, 932], 36],
      compte: f === 'story' ? [290, 820, [690, 815, 940], 40] : [100, 560, [712, 822, 932], 36],
      std: f === 'story' ? [330, 1130, [380, 540, 700], 58] : [140, 800, [390, 540, 690], 54],
    }[page];
    const [top, bot, xs, bw] = cfg;
    defs += `<linearGradient id="core" x1="0" x2="1"><stop offset="0" stop-color="#FF6A2A"/><stop offset=".3" stop-color="#FFC08A"/><stop offset=".5" stop-color="#FFF6EC"/><stop offset=".7" stop-color="#FFC08A"/><stop offset="1" stop-color="#FF6A2A"/></linearGradient>`;
    xs.forEach((x) => {
      body += `<rect x="${x - 90}" y="${top - 70}" width="180" height="${bot - top + 140}" rx="90" fill="#E8511E" opacity=".55" filter="url(#b60)" style="mix-blend-mode:screen"/>`;
      body += `<rect x="${x - bw}" y="${top - 20}" width="${bw * 2}" height="${bot - top + 40}" rx="${bw}" fill="#FF8A3D" opacity=".8" filter="url(#b14)" style="mix-blend-mode:screen"/>`;
      body += `<rect x="${x - bw / 2}" y="${top}" width="${bw}" height="${bot - top}" rx="${bw / 2}" fill="url(#core)"/>`;
      mask += `<rect x="${x - 120}" y="${top - 160}" width="240" height="${bot - top + 320}" rx="120" fill="#fff" opacity=".85" filter="url(#b60)"/>`;
    });
    // halo au sol sous les barres
    body += `<ellipse cx="${xs[1]}" cy="${bot + 70}" rx="260" ry="46" fill="#E8511E" opacity=".35" filter="url(#b30)" style="mix-blend-mode:screen"/>`;
    // un projecteur latéral, en haut à gauche, qui balaie vers les barres
    beam(-20, -20, 1180, f === 'story' ? 1300 : 900, 260, 0.6, 'bB0');
    // cordes au premier plan, en diagonale devant les barres : silhouettes floues
    const ry = [0.2, 0.5, 0.8].map((k) => top + (bot - top) * k);
    ry.forEach((y, i) => { body += rope(-80, y + 90 + i * 20, W + 80, y - 80, 18, 44 - i * 4, 8, 0.95, 0.45); });
  }

  // fumée : visible dans la lumière, voile au sol
  defs += `<mask id="smokeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#0c0c0c"/>${mask}<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="url(#fog)" opacity=".45"/></mask>`;
  body = `<g mask="url(#smokeMask)"><rect width="${W}" height="${H}" filter="url(#smoke)"/></g>` + body;

  // braises
  for (let i = 0; i < (f === 'story' ? 70 : 55); i++) {
    const x = r() * W, y = H * (0.12 + r() * 0.86), rr = 0.8 + Math.pow(r(), 3) * 3.4;
    body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${r() < 0.5 ? '#FFB066' : '#FF6A2A'}" opacity="${(0.25 + r() * 0.65).toFixed(2)}" filter="url(#glow)"/>`;
  }
  body += `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  document.getElementById('scene').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;

  // logos des fédérations : fichiers fournis, jamais redessinés ; même « taille visuelle » (surface égale)
  window.GALA.logos = Promise.all([...document.querySelectorAll('.fede')].map((el) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      // les marges vides du fichier ne comptent pas dans la taille (lecture des pixels si autorisée)
      let w = img.naturalWidth, h = img.naturalHeight;
      try {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, w, h).data;
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const k = (y * w + x) * 4;
          if (!(d[k + 3] < 16 || (d[k] > 245 && d[k + 1] > 245 && d[k + 2] > 245))) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 > x0 && y1 > y0) { w = x1 - x0 + 1; h = y1 - y0 + 1; }
      } catch (e) { /* lecture interdite : on garde la taille du fichier */ }
      const cs = getComputedStyle(el);
      const area = parseFloat(cs.getPropertyValue('--aire')) || 9000;
      const maxH = parseFloat(cs.getPropertyValue('--hmax')) || 90;
      const maxW = el.clientWidth - 24;
      let hh = Math.min(Math.sqrt(area * (h / w)), maxH);
      if (hh * (w / h) > maxW) hh = maxW * (h / w);
      img.style.height = (hh * (img.naturalHeight / h)).toFixed(1) + 'px';
      el.innerHTML = ''; el.appendChild(img); el.classList.add('ok');
      done();
    };
    img.onerror = () => { el.classList.add('manque'); done(); };
    img.alt = el.dataset.nom;
    img.src = el.dataset.src;
  })));
})();
