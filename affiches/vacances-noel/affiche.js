// Variante (?v=a|b) et format (?f=post|story), pictogrammes et décor de Noël (flocons, lumières).
// Tout est tiré d'un générateur à graine fixe : chaque export est identique au précédent.
(() => {
  const q = new URLSearchParams(location.search);
  const v = q.get('v') === 'b' ? 'b' : 'a';
  const f = q.get('f') === 'story' ? 'story' : 'post';
  const slide = document.getElementById('slide');
  slide.classList.add('v' + v, f);
  const H = f === 'story' ? 1920 : 1350;

  // Pictogrammes au trait (24×24), dessinés pour cette affiche.
  const ICO = {
    gant: '<path d="M7 12.2V9a5.6 5.6 0 0 1 5.6-5.6h.9A5.5 5.5 0 0 1 19 8.9v4.4a4.6 4.6 0 0 1-2.9 4.3V20.6H8.6v-3.1A4.3 4.3 0 0 1 5 13.3v-.4a1.7 1.7 0 0 1 1.7-1.7h3.1a2.1 2.1 0 0 0 2.1-2.1"/><path d="M8.6 17.5h7.5"/><path d="M11 20.6v-3.1M13.7 20.6v-3.1"/>',
    calendrier: '<rect x="3" y="4.8" width="18" height="16.4" rx="2.6"/><path d="M3 9.6h18M8 2.8v4M16 2.8v4"/><text x="12" y="18.6" text-anchor="middle" font-family="Inter" font-weight="800" font-size="7.6" fill="currentColor" stroke="none">22</text>',
    message: '<path d="M20.6 11.6a8.4 8.4 0 0 1-12.4 7.4L3.4 20.6l1.5-4.6a8.4 8.4 0 1 1 15.7-4.4z"/><circle cx="8.4" cy="11.6" r=".9" fill="currentColor"/><circle cx="12" cy="11.6" r=".9" fill="currentColor"/><circle cx="15.6" cy="11.6" r=".9" fill="currentColor"/>',
    reprise: '<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 3.5V8H16"/><path d="M10 8.8v6.4l5-3.2z" fill="currentColor"/>',
  };
  document.querySelectorAll('[data-ico]').forEach((el) => {
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICO[el.dataset.ico]}</svg>`;
  });

  let s = v === 'a' ? 12 : 29;
  const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // flocon fin à six branches
  const flocon = (size, color = '#fff', sw = 1.1) => {
    let d = '';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const p = (u, w) => [12 + Math.cos(a) * u - Math.sin(a) * w, 12 + Math.sin(a) * u + Math.cos(a) * w].map((n) => n.toFixed(2)).join(' ');
      d += `M12 12L${p(10, 0)}M${p(6, 0)}L${p(8.6, 2.2)}M${p(6, 0)}L${p(8.6, -2.2)}`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"><path d="${d}"/></svg>`;
  };

  const deco = document.getElementById('deco');
  let html = '';
  if (v === 'a') {
    // guirlande floue : bokeh doré en haut
    for (let i = 0; i < 22; i++) {
      const size = 30 + r() * 110;
      const x = r() * 1080 - size / 2;
      const y = (f === 'story' ? 60 : -40) + r() * (f === 'story' ? 380 : 300);
      const c = r() < 0.6 ? '255,196,110' : '255,120,50';
      html += `<i class="bokeh" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;opacity:${0.18 + r() * 0.4};background:radial-gradient(circle, rgba(${c},.95) 0%, rgba(${c},.55) 45%, rgba(${c},0) 70%);filter:blur(${2 + r() * 6}px)"></i>`;
    }
    for (let i = 0; i < 14; i++) {
      const size = 16 + r() * 34;
      const side = r() < 0.5 ? 6 + r() * 56 : 1018 + r() * 56;
      html += `<i class="flake" style="left:${side - size / 2}px;top:${r() * H}px;opacity:${0.12 + r() * 0.3};transform:rotate(${r() * 60}deg)">${flocon(size)}</i>`;
    }
  } else {
    // un grand flocon au trait, coupé par le bord droit, derrière le titre
    const big = f === 'story' ? 760 : 620;
    html += `<i class="flake big" style="left:${1080 - big * 0.42}px;top:${f === 'story' ? 150 : -60}px">${flocon(big, '#E8511E', 0.45)}</i>`;
    // neige en petits points qui tombent en biais, plus serrée en haut
    for (let i = 0; i < 90; i++) {
      const size = 2 + r() * 5;
      const y = Math.pow(r(), 1.6) * H;
      html += `<i class="dot" style="left:${r() * 1080}px;top:${y}px;width:${size}px;height:${size}px;opacity:${0.15 + r() * 0.5}"></i>`;
    }
    for (let i = 0; i < 6; i++) {
      const size = 22 + r() * 30;
      html += `<i class="flake" style="left:${r() < 0.5 ? 8 + r() * 50 : 1022 + r() * 50 - size / 2}px;top:${(0.45 + r() * 0.5) * H}px;opacity:${0.15 + r() * 0.25}">${flocon(size)}</i>`;
    }
  }
  deco.innerHTML = html;
})();
