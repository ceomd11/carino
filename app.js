(() => {
  const PHONE = '+61466637229';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = window.gsap, ST = window.ScrollTrigger;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- papel picado: die-cut flags hanging from a sagging string ---------------- */
  const FLAGS = ['#b73d7a', '#eace47', '#24538d', '#e54c54', '#93c975', '#ea9453', '#ed70a8', '#6bc0dd', '#ef7b1b', '#c42647', '#eace47', '#24538d', '#ed70a8'];
  function buildPicado() {
    const host = $('#picado'); if (!host) return;
    // enough flags to run edge to edge at the banner's height
    const hostH = host.clientHeight || 100, hostW = host.clientWidth || innerWidth;
    let n = Math.max(6, Math.round(hostW / (hostH * 110 / 150)));
    const W = n * 110, sag = n * 2.2, H = 128 + sag + 6;
    const frame = Array.from({ length: 9 }, (_, k) => `<circle cx="${10 + k * 10}" cy="9" r="2.2"/>`).join('')
      + [10, 30, 50, 70, 90].map(x => `<circle cx="${x}" cy="113" r="2.4"/>`).join('')
      + [[15, 27], [85, 27], [15, 92], [85, 92]].map(([x, y]) => `<path d="M${x} ${y - 5}L${x + 4} ${y}L${x} ${y + 5}L${x - 4} ${y}Z"/>`).join('')
      + '<path d="M8 18H92" stroke="#000" stroke-width="1.1" stroke-dasharray="2.5 3"/><path d="M8 101H92" stroke="#000" stroke-width="1.1" stroke-dasharray="2.5 3"/>';
    const designs = [
      // flower
      [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="50" cy="44" rx="5" ry="11.5" transform="rotate(${a} 50 58)"/>`).join('') + '<circle cx="50" cy="58" r="5.5"/>' + [30, 90, 150, 210, 270, 330].map(a => `<circle cx="50" cy="33" r="1.8" transform="rotate(${a} 50 58)"/>`).join(''),
      // heart with radiating dots
      '<path d="M50 77C31 64 27 50 35 44.5C41 40.5 47 43 50 48.5C53 43 59 40.5 65 44.5C73 50 69 64 50 77Z"/>' + [-50, -25, 0, 25, 50].map(a => `<circle cx="50" cy="31" r="2" transform="rotate(${a} 50 58)"/>`).join(''),
      // sun
      Array.from({ length: 16 }, (_, k) => `<rect x="48.8" y="34" width="2.4" height="${k % 2 ? 7 : 11}" rx="1.2" transform="rotate(${k * 22.5} 50 58)"/>`).join('') + '<circle cx="50" cy="58" r="9"/>',
    ];
    const masks = designs.map((d, k) => `<mask id="ppm${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="126"><path fill="#fff" d="M0 0H100V110A10 10 0 0 1 80 110A10 10 0 0 1 60 110A10 10 0 0 1 40 110A10 10 0 0 1 20 110A10 10 0 0 1 0 110Z"/><g fill="#000">${frame}${d}</g></mask>`).join('');
    let flags = '';
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = i * 110 + 5, y = sag * (1 - (2 * t - 1) ** 2) + 1;
      flags += `<g transform="translate(${x} ${y.toFixed(1)})"><g class="gust"><g class="flag" style="--d:${(-i * 0.37).toFixed(2)}s;--a:${(1.6 + (i % 3) * .7).toFixed(1)}deg"><rect width="100" height="124" fill="${FLAGS[i % FLAGS.length]}" mask="url(#ppm${i % 3})"/></g></g></g>`;
    }
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice"><defs>${masks}</defs>
      <path d="M0 0Q${W / 2} ${sag * 2} ${W} 0" fill="none" stroke="#23232b" stroke-opacity=".5" stroke-width="1.3"/>${flags}</svg>`;
  }
  buildPicado();
  // footer: a papel picado in the colours of the Mexican flag (reuses the hero's die-cut masks)
  function buildFlagPicado() {
    const host = $('#foot-picado'); if (!host) return;
    const n = Math.max(6, Math.round((host.clientWidth || innerWidth) / ((host.clientHeight || 80) * 110 / 150)));
    const W = n * 110, sag = n * 2.2, H = 128 + sag + 6, C = ['#1aa260', '#ffffff', '#e4262f'];
    let flags = '';
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = i * 110 + 5, y = sag * (1 - (2 * t - 1) ** 2) + 1;
      flags += `<g transform="translate(${x} ${y.toFixed(1)})"><g class="flag" style="--d:${(-i * 0.41).toFixed(2)}s;--a:${(1.8 + (i % 3) * .6).toFixed(1)}deg"><rect width="100" height="124" fill="${C[i % 3]}" mask="url(#ppm${(i + 1) % 3})"/></g></g>`;
    }
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice"><path d="M0 0Q${W / 2} ${sag * 2} ${W} 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3"/>${flags}</svg>`;
  }
  buildFlagPicado();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { buildPicado(); buildFlagPicado(); }, 200); });

  /* ---------------- nav + menu ---------------- */
  const nav = $('#nav');
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  const onScroll = () => {
    nav.classList.toggle('solid', scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', open); menu.hidden = !open; nav.classList.toggle('menu-on', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && G && !reduce) G.from('#menu nav a', { y: 30, opacity: 0, stagger: .05, duration: .7, ease: 'expo.out' });
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const scrollToY = y => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  const lockScroll = on => { document.body.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); };

  /* ---------------- mosaic tilt ---------------- */
  const mosaic = $('#mosaic'), wrap = $('.mosaic-wrap');
  if (fine && !reduce && mosaic) {
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      mosaic.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      mosaic.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    wrap.addEventListener('pointerleave', () => { mosaic.style.setProperty('--ry', '0deg'); mosaic.style.setProperty('--rx', '0deg'); });
  }

  /* ---------------- manifesto: split into words ---------------- */
  const statement = $('#statement');
  if (statement) {
    [...statement.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
        });
        node.replaceWith(frag);
      } else if (node.classList && node.classList.contains('hl')) node.classList.add('w');
    });
  }

  /* ---------------- data ---------------- */
  const DATA = window.CARINO || { rows: [], services: [] };
  const SV = Object.fromEntries(DATA.services.map(s => [s.id, s]));
  const img = id => `img/${id}.webp`;
  const picks = new Set();

  /* ---------------- experience rows: flyer tiles (colour + folk motif + name) ---------------- */
  const ink = id => ['heart'].includes(id) ? '' : '';
  const art = (s, cls) => `<svg class="${cls}" aria-hidden="true"><use href="sprite.svg#${s.motif === 'heart' ? 'heart' : s.motif}"/></svg>`;
  const rowsHost = $('#rows');
  if (rowsHost) rowsHost.innerHTML = DATA.rows.filter(r => r.id === 'schools').map(r => `
    <div class="xrow" data-reveal>
      <div class="xrow-head"><div></div>
        <div class="xrow-nav"><button type="button" class="icon-btn arrow" data-dir="-1" aria-label="Scroll ${esc(r.title)} left"><svg aria-hidden="true"><use href="sprite.svg#i-caret-left"/></svg></button><button type="button" class="icon-btn arrow" data-dir="1" aria-label="Scroll ${esc(r.title)} right"><svg aria-hidden="true"><use href="sprite.svg#i-caret-right"/></svg></button></div></div>
      <div class="xtrack">${DATA.services.filter(s => s.row === r.id).map(s => `
        <article class="xtile" data-id="${s.id}" style="--bg:${s.color};--fg:${s.ink};--c:${s.color};--ci:${s.ink}">
          ${s.photos.length ? `<img class="xtile-photo" src="${img(s.photos[0])}" alt="" loading="lazy" decoding="async">` : art(s, 'xtile-art')}
          <button type="button" class="xtile-open" data-detail="${s.id}" aria-label="See ${esc(s.name)}">
            <b>${esc(s.name)}</b><span class="xtile-short">${esc(s.short)}</span>${s.meta ? `<span class="xtile-meta">${esc(s.meta)}</span>` : ''}
          </button>
          <button type="button" class="icon-btn xadd" data-toggle="${s.id}" aria-pressed="false" aria-label="Add ${esc(s.name)} to my Cariño"><svg aria-hidden="true"><use href="sprite.svg#i-plus"/></svg></button>
        </article>`).join('')}</div>
    </div>`).join('');
  document.addEventListener('click', e => {
    const a = e.target.closest('.arrow'); if (!a) return;
    const t = $('.xtrack', a.closest('.xrow')); t.scrollBy({ left: Number(a.dataset.dir) * t.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------------- picks: one shared selection everywhere ---------------- */
  const MOTIFS = ['m1', 'm2', 'm4', 'm6', 'm7', 'm9', 'm10', 'fanO', 'sw'];
  function pop(x, y) {
    if (reduce) return;
    for (let i = 0; i < 5; i++) {
      const el = document.createElement('div'); el.className = 'pop';
      el.innerHTML = `<svg><use href="sprite.svg#${MOTIFS[(Math.random() * MOTIFS.length) | 0]}"/></svg>`;
      el.style.left = x - 17 + 'px'; el.style.top = y - 17 + 'px';
      document.body.appendChild(el);
      const a = -Math.PI / 2 + (i - 2) * 0.5, d = 60 + Math.random() * 40;
      el.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1) rotate(${(i - 2) * 30}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d * 1.2 + 20}px) scale(.7)`, opacity: 0 }],
        { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => el.remove();
    }
  }
  const basket = $('#basket');
  function syncPicks(bump) {
    $$('[data-toggle]').forEach(b => { const on = picks.has(b.dataset.toggle); b.setAttribute('aria-pressed', on); b.closest('.xtile, .btile')?.classList.toggle('on', on); });
    basket.hidden = picks.size === 0; $('#basket-n').textContent = picks.size;
    if (bump) { basket.classList.remove('bump'); void basket.offsetWidth; basket.classList.add('bump'); }
    const c = $('#b-count'); if (c) c.textContent = picks.size ? `${picks.size} picked` : 'Tap to add';
    const th = $('#b-thumbs'); if (th) th.innerHTML = [...picks].slice(-4).map(id => `<i style="--bg:${SV[id].color}"></i>`).join('');
    if (!$('#detail').hidden) paintDetailBtn();
  }
  function toggle(id, el) {
    if (picks.has(id)) picks.delete(id);
    else { picks.add(id); if (el) { const r = el.getBoundingClientRect(); pop(r.left + r.width / 2, r.top + r.height / 2); const card = el.closest('.btile, .xtile'); if (card) { card.classList.remove('boing'); void card.offsetWidth; card.classList.add('boing'); } } if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {} }
    syncPicks(true);
  }
  document.addEventListener('click', e => { const t = e.target.closest('[data-toggle]'); if (t) toggle(t.dataset.toggle, t); });

  /* ---------------- modals ---------------- */
  const open = [];
  function showModal(m) {
    if (!m.hidden) return; m.hidden = false; void m.offsetWidth; m.classList.add('in');
    open.push({ m, focus: document.activeElement }); lockScroll(true);
    setTimeout(() => ($('.modal-x', m) || m).focus({ preventScroll: true }), 60);
  }
  function hideModal(m) {
    const i = open.findIndex(o => o.m === m); if (i < 0) return;
    const { focus } = open.splice(i, 1)[0];
    m.classList.remove('in'); if (!open.length) lockScroll(false);
    setTimeout(() => { m.hidden = true; focus && focus.focus && focus.focus({ preventScroll: true }); }, reduce ? 0 : 420);
  }
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hideModal(m); }));

  /* phone sheets: grabber + swipe down to dismiss (Apple HIG: Sheets) */
  if (matchMedia('(max-width: 767px)').matches) $$('.modal').forEach(m => {
    const card = $('.modal-card', m), grab = document.createElement('div');
    grab.className = 'grab'; grab.setAttribute('aria-hidden', 'true'); grab.innerHTML = '<i></i>'; card.prepend(grab);
    let y0 = 0, dy = 0, t0 = 0, drag = false;
    grab.addEventListener('pointerdown', e => { drag = true; y0 = e.clientY; t0 = performance.now(); dy = 0; card.style.transition = 'none'; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', e => { if (!drag) return; dy = Math.max(0, e.clientY - y0); card.style.transform = `translateY(${dy}px)`; });
    const end = () => {
      if (!drag) return; drag = false;
      const fast = dy / Math.max(1, performance.now() - t0) > 0.6;
      card.style.transition = ''; card.style.transform = '';
      if (dy > 110 || (fast && dy > 30)) hideModal(m);
    };
    grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (open.length) hideModal(open[open.length - 1].m); else if (!menu.hidden) setMenu(false);
  });

  /* ---------------- detail pop-up ---------------- */
  const detail = $('#detail'); let current = null;
  function paintDetailBtn() {
    const on = picks.has(current);
    $('#d-add').innerHTML = on ? '<svg aria-hidden="true"><use href="sprite.svg#i-check"/></svg><span>Added to your Cariño</span>' : '<svg aria-hidden="true"><use href="sprite.svg#i-plus"/></svg><span>Add to my Cariño</span>';
    $('#d-add').classList.toggle('added', on);
  }
  function openDetail(id, from) {
    const s = SV[id]; if (!s) return; current = id;
    detail.style.setProperty('--c', s.color); detail.style.setProperty('--ci', s.ink);
    $('#d-meta').textContent = s.meta || '';
    $('#d-gallery').innerHTML = s.photos.map((p, i) => `<img src="${img(p)}" alt="${esc(s.name)}, photo ${i + 1}" ${i ? 'loading="lazy"' : ''} decoding="async">`).join('');
    $('#d-dots').innerHTML = s.photos.length > 1 ? s.photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : '';
    $$('.d-arrow', detail).forEach(a => a.hidden = s.photos.length < 2);
    $('#d-gallery').scrollLeft = 0;
    $('#d-title').textContent = s.name; $('#d-desc').textContent = s.desc;
    $('#d-list').innerHTML = s.includes.map(x => `<li>${esc(x)}</li>`).join('');
    $('#d-note').textContent = s.align || '';
    $('.d-media', detail).hidden = !s.photos.length;
    detail.classList.toggle('no-photo', !s.photos.length);
    paintDetailBtn();
    const card = $('.modal-card', detail), canFlip = from && !reduce && card.animate && detail.hidden;
    if (canFlip) card.style.transition = 'none';
    showModal(detail);
    card.scrollTop = 0;
    if (canFlip) { // swoosh: the card springs open out of the tile you tapped
      const a = from.getBoundingClientRect(), b = card.getBoundingClientRect();
      if (b.width) {
        const sc = Math.min(1, a.width / b.width), dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
        const an = card.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: .2, borderRadius: '20px' }, { transform: 'none', opacity: 1, borderRadius: getComputedStyle(card).borderRadius }], { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' });
        an.onfinish = an.oncancel = () => (card.style.transition = '');
      } else card.style.transition = '';
    }
  }
  $('#d-gallery').addEventListener('scroll', e => {
    const g = e.currentTarget, i = Math.round(g.scrollLeft / g.clientWidth);
    $$('#d-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });
  $$('.d-arrow', detail).forEach(a => a.addEventListener('click', () => { const g = $('#d-gallery'); g.scrollBy({ left: Number(a.dataset.dir) * g.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }));
  $('#d-add').addEventListener('click', e => toggle(current, e.currentTarget));
  $('#d-build').addEventListener('click', () => { hideModal(detail); openBuilder(); });
  document.addEventListener('click', e => { const d = e.target.closest('[data-detail]'); if (d) openDetail(d.dataset.detail, d.closest('.xtile') || d.closest('.btile') || d); });

  /* ---------------- builder ---------------- */
  const builder = $('#builder');
  const state = { step: 2, occasion: 'school', filter: 'All' };
  const OCC = { celebration: 'A celebration', home: 'At home', school: 'A school or centre' };
  function go(step) {
    state.step = step; builder.dataset.step = step;
    $$('.b-step', builder).forEach(s => s.hidden = Number(s.dataset.step) !== step);
    const n = Math.min(step, 3) - 1; $('#b-steplabel').textContent = `Step ${n} of 2`; $('#b-bar').style.width = (n / 2 * 100) + '%';
    $('#b-back').style.visibility = step === 3 ? 'visible' : 'hidden';
    builder.querySelector('.b-progress').style.visibility = step < 4 ? 'visible' : 'hidden';
    if (step === 2) renderGrid();
    if (step === 3) renderSummary();
    $('.modal-card', builder).scrollTop = 0;
    const s = $(`.b-step[data-step="${step}"]`, builder);
    if (G && !reduce) G.from(s.children, { y: 18, opacity: 0, stagger: .05, duration: .6, ease: 'expo.out' });
  }
  function renderGrid() {
    const shown = DATA.services.filter(s => s.row === 'schools');
    $('#b-grid').innerHTML = shown.map(s => `
      <div class="btile${picks.has(s.id) ? ' on' : ''}" style="--bg:${s.color};--fg:${s.ink};--c:${s.color};--ci:${s.ink}">
        <button type="button" class="btile-main" data-toggle="${s.id}" aria-pressed="${picks.has(s.id)}" aria-label="${esc(s.name)}">
          ${art(s, 'm' + (s.motif === 'heart' ? ' ink' : ''))}
          <b>${esc(s.name)}</b>
          <i class="bcheck" aria-hidden="true"><svg class="pl"><use href="sprite.svg#i-plus"/></svg><svg class="ck"><use href="sprite.svg#i-check"/></svg></i>
        </button>
        <button type="button" class="btile-info" data-detail="${s.id}" aria-label="Photos and details for ${esc(s.name)}">i</button>
      </div>`).join('');
  }
      $('#b-back').addEventListener('click', () => go(2));
  $('#b-next').addEventListener('click', () => go(3));

  function chosen() { return [...picks].map(id => SV[id]).filter(Boolean); }
  function renderSummary() {
    const items = chosen();
    $('#b-summary').textContent = items.length ? items.map(s => s.name).join(', ') : 'Gabriela can suggest the perfect mix';
    const school = state.occasion === 'school';
    $('#org-field').hidden = !school;
    $('#guests-label').textContent = school ? 'Students' : 'Guests';
    $('#f-location').placeholder = school ? 'School suburb' : 'e.g. Bondi';
  }
  const dateIn = $('#f-date'); dateIn.min = new Date().toISOString().slice(0, 10);
  $$('[data-guests]', builder).forEach(b => b.addEventListener('click', () => {
    const inp = $('#f-guests'), step = Number(b.dataset.guests) * (Number(inp.value) >= 20 ? 5 : 1);
    inp.value = Math.max(1, Math.min(2000, (Number(inp.value) || 0) + step));
    inp.classList.remove('tick'); void inp.offsetWidth; inp.classList.add('tick');
  }));

  function openBuilder() {
    showModal(builder); go(2);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-build]'); if (!b) return;
    e.preventDefault(); if (!menu.hidden) setMenu(false);
    openBuilder();
  });
  basket.addEventListener('click', () => openBuilder());

  function rain() {
    if (reduce) return;
    const ids = ['m1', 'm2', 'm4', 'm6', 'm7', 'm9', 'm10', 'fanO', 'sw', 'heart'];
    for (let i = 0; i < 46; i++) {
      const el = document.createElement('div'); el.className = 'pop rain';
      const id = ids[i % ids.length];
      el.innerHTML = `<svg${id === 'heart' ? ' style="color:#ed70a8;fill:currentColor"' : ''}><use href="sprite.svg#${id}"/></svg>`;
      const s = 22 + Math.random() * 30; el.style.cssText = `left:${Math.random() * innerWidth}px;top:-60px;width:${s}px;height:${s}px`;
      document.body.appendChild(el);
      el.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${(Math.random() - .5) * 160}px,${innerHeight + 120}px) rotate(${(Math.random() - .5) * 900}deg)` }],
        { duration: 2200 + Math.random() * 1800, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => el.remove();
    }
  }

  /* ---------------- send the inquiry ---------------- */
  function smsBody(d) {
    const lines = [`Hi Gabriela! I'd love to book a Cariño experience.`, '', `Occasion: ${OCC[d.occasion] || '-'}`];
    if (d.items.length) lines.push(`Experiences: ${d.items.join(', ')}`);
    if (d.date) lines.push(`Date: ${d.date}`);
    if (d.guests) lines.push(`${d.occasion === 'school' ? 'Students' : 'Guests'}: ${d.guests}`);
    if (d.location) lines.push(`Suburb: ${d.location}`);
    if (d.org) lines.push(`School/centre: ${d.org}`);
    if (d.message) lines.push('', d.message);
    lines.push('', `${d.name} · ${d.phone}${d.email ? ' · ' + d.email : ''}`);
    return lines.join('\n');
  }
  $('#b-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.currentTarget, err = $('#b-error'), btn = $('#b-submit');
    const v = n => (f.elements[n].value || '').trim();
    const d = { name: v('name'), phone: v('phone'), email: v('email'), org: v('org'), date: v('date'), guests: v('guests'), location: v('location'), message: v('message'), website: v('website'),
      occasion: state.occasion || 'celebration', items: chosen().map(s => s.name) };
    const problems = [];
    if (!d.name) problems.push(['name', 'your name']);
    if (d.phone.replace(/\D/g, '').length < 8) problems.push(['phone', 'a phone number Gabriela can call']);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) problems.push(['email', 'a valid email (or leave it empty)']);
    $$('.field', f).forEach(x => x.classList.remove('bad')); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    if (problems.length) {
      problems.forEach(([n]) => f.elements[n].closest('.field').classList.add('bad'));
      err.textContent = 'Please add ' + problems.map(p => p[1]).join(' and ') + '.'; err.hidden = false;
      problems.forEach(([n]) => f.elements[n].setAttribute('aria-invalid', 'true'));
      f.elements[problems[0][0]].focus(); return;
    }
    err.hidden = true; btn.disabled = true; btn.querySelector('span').textContent = 'Sending…';
    let delivered = false;
    try {
      const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok && r.status === 400) { err.textContent = j.error || 'Please check your details.'; err.hidden = false; btn.disabled = false; btn.querySelector('span').textContent = 'Send'; return; }
      delivered = !!j.delivered;
    } catch (_) { delivered = false; }
    btn.disabled = false; btn.querySelector('span').textContent = 'Send';
    $('#done-title').textContent = `¡Gracias, ${d.name.split(' ')[0]}!`;
    const sms = $('#done-sms');
    sms.href = `sms:${PHONE}?&body=${encodeURIComponent(smsBody(d))}`;
    if (delivered) { $('#done-text').textContent = 'Your Cariño request is with Gabriela. She will be in touch soon to plan every detail with you.'; sms.hidden = true; }
    else { $('#done-text').textContent = 'One last tap: send your request to Gabriela by text so she has everything she needs.'; sms.hidden = false; }
    go(4); rain();
    if (!reduce) { const r = $('.done-heart').getBoundingClientRect(); setTimeout(() => { pop(r.left + r.width / 2, r.top + r.height / 2); pop(r.left + r.width / 2, r.top + r.height / 2); }, 250); }
  });

  /* ---------------- motion (GSAP) ---------------- */
  if (G && ST && !reduce) {
    G.registerPlugin(ST);
    // hero intro is pure CSS (see style.css) so it can never leave the page half-drawn
    root.classList.add('ready');

    if (statement) {
      const words = $$('#statement .w');
      G.fromTo(words, { opacity: .32 }, { opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 50%', scrub: .6 } });
      G.fromTo('#statement .hl', { '--hl': 0 }, { '--hl': 1, stagger: .25, ease: 'none',
        scrollTrigger: { trigger: statement, start: 'top 60%', end: 'bottom 45%', scrub: .6 } });
    }
    document.fonts && document.fonts.ready.then(() => ST.refresh());
  } else { root.classList.add('ready', 'alive'); }

  /* ---------------- word band ---------------- */
  const bw = $('#bw');
  if (bw && !reduce) {
    bw.innerHTML += bw.innerHTML;
    // one steady speed, always moving, independent of scrolling
    if (G) G.to(bw, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
  }

  /* ---------------- quiet reveals ---------------- */
  const reveal = $$('.manifesto .sig, .exps-head > *, .xrow-head, .schools-head > *, .facts li, .soon h2, .soon-tile, .soon .text-link, .closing > *, .ab-intro > *, .ab-card, .why-head > *, .why-img, .why-tiles, .why-close, .og__column, .contact-card, .contact-info h3, .ci-row, .foot-tiles, .foot-hero > *, .foot-col');
  $$('.about-hearts svg, .closing-tiles svg, .foot-tiles svg, .ci-tiles svg, .why-tiles svg').forEach(el => el.style.setProperty('--i', [...el.parentElement.children].indexOf(el)));
  reveal.forEach(el => el.setAttribute('data-reveal', ''));
  if ('IntersectionObserver' in window && !reduce) {
    // stagger only what enters together; anything already scrolled past shows at once
    const io = new IntersectionObserver(es => {
      let n = 0;
      es.forEach(e => {
        const past = e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !past) return;
        e.target.style.transitionDelay = past ? '0ms' : Math.min(n++, 6) * 90 + 'ms';
        e.target.classList.add('in'); io.unobserve(e.target);
        setTimeout(() => { e.target.style.transitionDelay = ''; }, 1600);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
  } else $$('[data-reveal]').forEach(el => el.classList.add('in'));

  /* ---------------- in-page links ---------------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.hasAttribute('data-build')) return;
    const id = a.getAttribute('href').slice(1); const el = id && document.getElementById(id);
    if (!el && id !== 'top') return;
    e.preventDefault(); if (!menu.hidden) setMenu(false);
    scrollToY(el && id !== 'top' ? Math.max(0, el.getBoundingClientRect().top + scrollY - nav.offsetHeight) : 0);
  });
  $('#up') && $('#up').addEventListener('click', e => { e.stopImmediatePropagation(); scrollToY(0); });

  syncPicks();
})();



/* ---------------- contact form: same inbox as the builder ---------------- */
(() => {
  const f = document.getElementById('c-form'); if (!f) return;
  if (new URLSearchParams(location.search).get('buy') === 'book') f.elements.message.value = 'Hi Gabriela! I’d like to buy a copy of Kibou & Mikou.';
  const err = document.getElementById('c-error'), ok = document.getElementById('c-ok'), btn = document.getElementById('c-submit');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const v = n => (f.elements[n].value || '').trim();
    const d = { name: v('name'), phone: v('phone'), email: v('email'), org: v('org'), message: v('message'), website: v('website'), occasion: 'school', items: [] };
    const bad = [];
    if (!d.name) bad.push('your name');
    if (d.phone.replace(/\D/g, '').length < 8) bad.push('a phone number');
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad.push('a valid email (or leave it empty)');
    ok.hidden = true;
    if (bad.length) { err.textContent = 'Please add ' + bad.join(' and ') + '.'; err.hidden = false; return; }
    err.hidden = true; btn.disabled = true; btn.querySelector('span').textContent = 'Sending…';
    let delivered = false;
    try {
      const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok && r.status === 400) { err.textContent = j.error || 'Please check your details.'; err.hidden = false; btn.disabled = false; btn.querySelector('span').textContent = 'Send message'; return; }
      delivered = !!j.delivered;
    } catch (_) {}
    btn.disabled = false; btn.querySelector('span').textContent = 'Send message';
    if (delivered) { ok.textContent = `¡Gracias, ${d.name.split(' ')[0]}! Your message is with Gabriela.`; ok.hidden = false; f.reset(); }
    else {
      // no mail delivery: hand over the message as a ready-written text
      const body = [d.message || 'Hi Gabriela!', '', [d.name, d.org, d.phone, d.email].filter(Boolean).join(' · ')].join('\n');
      ok.innerHTML = 'One last tap: <a>send your message to Gabriela by text</a>, or call <a href="tel:+61466637229">0466 637 229</a>.';
      ok.querySelector('a').href = `sms:+61466637229?&body=${encodeURIComponent(body)}`; ok.hidden = false;
    }
  });
})();
