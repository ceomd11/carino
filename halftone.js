// Halftone CARIÑO: the word is printed as black dots sized by letter coverage.
// Swipe across it and the dots part around your finger and flash the colours of the Mexican flag
// (green on the left, sand in the middle, red on the right), then cool back to black.
// Sparkles twinkle across the letters, and a tap sends a ripple (and a burst of sparkles) through the word. Vanilla port of the halftone-wordmark idea.
(() => {
  const root = document.getElementById('hword');
  const canvas = document.getElementById('ht');
  const ctx = canvas && canvas.getContext('2d');
  if (!root || !ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const PAL = ['#0f9d58', '#c9bfa8', '#e4262f'].map(hex); // verde, arena, rojo
  const INK = [74, 82, 112];
  const FACE = '800 100px Montserrat, system-ui, sans-serif';
  const S = 9; // x y vx vy hx hy r flagIndex heat

  let w = 0, h = 0, dpr = 1, px = -1e5, py = -1e5, raf = 0, visible = true, awake = true;
  let ring = { x: 0, y: 0, t: -1 };
  let dots = new Float32Array(0), count = 0;

  // sparkles: four-point stars that twinkle on and off over the letters
  const SPARK = ['#eace47', '#ed70a8', '#6bc0dd', '#ffffff', '#ef7b1b'];
  let sparks = [];
  function spawn(sp, now, at) {
    const k = count ? ((Math.random() * count) | 0) * S : 0;
    sp.x = at ? at.x + (Math.random() - .5) * 40 : (count ? dots[k + 4] : 0);
    sp.y = at ? at.y + (Math.random() - .5) * 40 : (count ? dots[k + 5] : 0);
    sp.t0 = now + (at ? 0 : Math.random() * 900); sp.life = 900 + Math.random() * 1300;
    sp.size = (w < 600 ? 10 : 9) + Math.random() * (w < 600 ? 12 : 11); sp.c = SPARK[(Math.random() * SPARK.length) | 0]; sp.rot = Math.random() * 0.8;
    return sp;
  }
  function star(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4, d = i % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.closePath(); ctx.fill();
  }

  function layout() {
    const r = root.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);

    // two stacked lines on phones so the word is tall; one line on wide screens
    const lines = ['CARIÑO']; // always one line
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h;
    const m = mask.getContext('2d', { willReadFrequently: true });
    m.fillStyle = '#000'; m.textBaseline = 'alphabetic';
    const L = lines.map(t => {
      m.font = FACE;
      const fit = (w * 0.98) / m.measureText(t).width * 100;
      m.font = `800 ${fit}px Montserrat, system-ui, sans-serif`;
      return { t, fit, cap: m.measureText('H').actualBoundingBoxAscent || fit * 0.72, tw: m.measureText(t).width };
    });
    const gap = L.reduce((a, l) => Math.max(a, l.fit * 0.3), 0);
    const total = L.reduce((a, l) => a + l.cap, 0) + gap * (L.length - 1) + L[0].cap * 0.28; // room for the tilde
    let base = (h + total) / 2; // baseline of the bottom line, so the whole word sits vertically centred
    for (let i = L.length - 1; i >= 0; i--) {
      const l = L[i];
      m.font = `800 ${l.fit}px Montserrat, system-ui, sans-serif`;
      m.fillText(l.t, (w - l.tw) / 2, base);
      base -= l.cap + gap;
    }
    const img = m.getImageData(0, 0, w, h).data;

    const step = Math.max(3, Math.min(6, L[0].cap / 13)), cols = Math.ceil(w / step), rows = Math.ceil(h / step), tmp = [];
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      let sum = 0;
      for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
        const x = Math.min(w - 1, Math.floor(gx * step + ((sx + 0.5) * step) / 3));
        const y = Math.min(h - 1, Math.floor(gy * step + ((sy + 0.5) * step) / 3));
        sum += img[(y * w + x) * 4 + 3];
      }
      const cov = sum / (9 * 255);
      if (cov < 0.06) continue;
      const hx = gx * step + step / 2, hy = gy * step + step / 2;
      tmp.push(hx, hy, 0, 0, hx, hy, Math.sqrt(cov) * step * 0.56, hx < w / 3 ? 0 : hx < (2 * w) / 3 ? 1 : 2, 0);
    }
    dots = new Float32Array(tmp); count = tmp.length / S; awake = true;
    sparks = Array.from({ length: w < 600 ? 9 : 12 }, () => spawn({}, performance.now()));
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const R = reduced ? 0 : 90, age = ring.t < 0 ? 1e9 : now - ring.t, ringR = age * 0.9;
    let moving = false;
    for (let i = 0; i < count; i++) {
      const j = i * S;
      let x = dots[j], y = dots[j + 1], vx = dots[j + 2], vy = dots[j + 3];
      const hx = dots[j + 4], hy = dots[j + 5];
      if (!reduced) {
        if (age < 900) {
          const dx = hx - ring.x, dy = hy - ring.y, d = Math.hypot(dx, dy) + 0.001;
          const band = 1 - Math.min(1, Math.abs(d - ringR) / 26);
          if (band > 0) { const f = band * 3.2 * (1 - age / 900); vx += (dx / d) * f; vy += (dy / d) * f; }
        }
        const ddx = x - px, ddy = y - py, d2 = ddx * ddx + ddy * ddy;
        if (d2 < R * R) { const d = Math.sqrt(d2) + 0.001, f = (1 - d / R) * 2.6; vx += (ddx / d) * f; vy += (ddy / d) * f; }
        vx = (vx + (hx - x) * 0.05) * 0.84; vy = (vy + (hy - y) * 0.05) * 0.84;
        x += vx; y += vy;
        if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true;
        else { x = hx; y = hy; vx = vy = 0; }
        dots[j] = x; dots[j + 1] = y; dots[j + 2] = vx; dots[j + 3] = vy;
      }
      // pushed dots light up in the flag colour and cool back to black, leaving a trail
      const k = Math.min(1, Math.hypot(x - hx, y - hy) / 16);
      const heat = dots[j + 8] = Math.max(dots[j + 8] * 0.988, k);
      if (heat > 0.02) moving = true;
      const c = PAL[dots[j + 7]];
      ctx.fillStyle = heat > 0.02
        ? `rgb(${Math.round(INK[0] + (c[0] - INK[0]) * heat)},${Math.round(INK[1] + (c[1] - INK[1]) * heat)},${Math.round(INK[2] + (c[2] - INK[2]) * heat)})`
        : `rgb(${INK[0]},${INK[1]},${INK[2]})`;
      ctx.beginPath(); ctx.arc(x, y, dots[j + 6] * (1 + heat * 0.28), 0, 6.2832); ctx.fill();
    }
    // sparkles on top of the dots
    if (!reduced) for (const sp of sparks) {
      let p = (now - sp.t0) / sp.life;
      if (p >= 1) { spawn(sp, now); continue; }
      if (p < 0) continue;
      const a = Math.sin(Math.PI * p), r = sp.size * (0.35 + 0.65 * a);
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.fillStyle = sp.c; ctx.shadowColor = sp.c; ctx.shadowBlur = 10;
      star(sp.x, sp.y, r, sp.rot + p * 0.6); ctx.restore();
    }
    awake = !reduced || moving || age < 900 || px > -1e4; // sparkles keep it animating
  }

  const loop = now => { raf = 0; if (!visible) return; draw(now); if (awake) raf = requestAnimationFrame(loop); };
  const wake = () => { awake = true; if (!raf && visible) raf = requestAnimationFrame(loop); };
  const local = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

  root.addEventListener('pointermove', e => { [px, py] = local(e); wake(); });
  root.addEventListener('pointerleave', () => { px = py = -1e5; wake(); });
  root.addEventListener('pointercancel', () => { px = py = -1e5; wake(); });
  root.addEventListener('pointerdown', e => {
    if (reduced) return;
    const p = local(e); ring = { x: p[0], y: p[1], t: performance.now() };
    for (let i = 0; i < 6; i++) sparks.push(spawn({}, performance.now(), { x: p[0], y: p[1] }));
    if (sparks.length > 24) sparks.splice(0, sparks.length - 24);
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
    wake();
  });
  new ResizeObserver(() => { layout(); wake(); }).observe(root);
  new IntersectionObserver(es => { visible = es[0] ? es[0].isIntersecting : true; if (visible) wake(); }).observe(root);
  // a ripple every few seconds while nobody is touching it, so the colours are discoverable
  let lastTouch = 0;
  root.addEventListener('pointermove', () => { lastTouch = performance.now(); });
  if (!reduced) setInterval(() => {
    if (!visible || performance.now() - lastTouch < 4000) return;
    ring = { x: w * (0.15 + Math.random() * 0.7), y: h * 0.55, t: performance.now() }; wake();
  }, 5200);
  const up = document.getElementById('up');
  if (up) up.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // re-set the word once Montserrat 800 has actually loaded
  const start = () => { layout(); draw(performance.now()); wake(); };
  document.fonts && document.fonts.load('800 100px Montserrat').then(start, start);
  start();
})();
