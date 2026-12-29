// Orbit gallery: vanilla port of the "Orbit Gallery" component. Small photos circle a centred headline on three
// counter-rotating rings; drag to spin them, they coast back to cruising speed. Photos are stand-ins until Gabriela's own.
(() => {
  const root = document.getElementById('og');
  if (!root) return;
  const field = root.querySelector('.og__field');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2, f = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
  const hash = (i, salt) => { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s); };
  const RATIOS = [0.75, 1, 0.667, 0.75, 1.333, 1, 0.667, 0.75];
  const PHOTOS = ['t1', 'l1', 'a1', 'd6', 's1', 't4', 'p1', 'd4', 'l2', 'd3', 'p3', 'd2'];
  // radius and size are fractions of the shorter side; period is seconds per turn; direction 1 is clockwise
  const RINGS = [
    { count: 4, radius: 0.282, size: 0.112, period: 85, direction: 1 },
    { count: 8, radius: 0.462, size: 0.106, period: 140, direction: -1 },
    { count: 12, radius: 0.66, size: 0.13, period: 200, direction: 1 },
  ];
  // a short story behind each photo: [photo, title, story, occasion]
  const STORIES = {
    't1': ['Tortilla Fiesta', 'Hands in the masa, flour on the table and a fresh tortilla taking shape. Children discover how corn becomes masa and press their own from scratch.', 'school'],
    't4': ['From corn to comal', 'A tortilla press, fresh masa and corn of every colour. Everything you need to turn a cob into a warm tortilla.', 'school'],
    'l1': ['Lotería Language Fun', 'A long table, a colourful lotería board and players of every age. Playful Spanish words and group connection in one game.', 'school'],
    'l2': ['Lotería, together', 'The caller sings each card and the whole table leans in. Mexican bingo works across generations.', 'school'],
    'a1': ['Art con Cariño', 'Cardboard, colour and folk-art shapes. Little hands, big ideas, and plenty of colour at work.', 'school'],
    'p1': ['Piñata Party Time', 'Tissue-paper fringe, glue and a rainbow of colour. Children cut, fringe and build their own piñata to take home.', 'school'],
    'p3': ['A street of piñatas', 'Piñatas hang above the street in every colour imaginable. A glimpse of the craft behind one of México’s best-known traditions.', 'school'],
    's1': ['Story time', 'Books, imagination and a shared journey through story, drawing and colouring, in English, French or Spanish.', 'school'],
    'd1': ['Together', 'Every Cariño session is built around belonging: a space where children and adults of every background hold hands, share, and feel at home.', 'school'],
    'd2': ['Connection across generations', 'Young learners and older residents create side by side. Shared making is one of the warmest ways to bridge generations and communities.', 'school'],
    'd3': ['Tortilla Fiesta', 'Children explore how corn becomes ready for tortillas, make them from scratch and taste their own creations. Hands-on, sensory and full of flavour.', 'school'],
    'd4': ['Art con Cariño', 'Creativity is imagination having fun. Guests connect through arts and crafts, share a welcoming space and take their artwork home.', 'school'],
    'd5': ['Crafts & colour', 'Bright threads, folk-art shapes and busy hands. Making together nurtures identity, curiosity and genuine connection.', 'school'],
    'd6': ['Piñata Party Time', 'A real Mexican piñata, bursting with colour and tissue-paper fringe. Hands-on craft, shared joy and a celebration for the whole community.', 'school'],
    '01': ['Tortillas & salsa', 'Corn is sacred in México. For thousands of years people have soaked it in lime to make masa, the dough behind every tortilla. Pressing one yourself and watching it puff on the comal is the moment a table turns into a party.', 'celebration'],
    '06': ['Piñata', 'The piñata is the heart of a Mexican fiesta. A clay pot became a papier-mâché star, and breaking it open with a blindfold and a song means the sweets belong to everyone, not just the one with the stick.', 'celebration'],
    '08': ['Lotería', 'Mexico’s favourite game is bingo with pictures. A caller sings each card as a little rhyme, from El Gallo to La Dama, and the whole room shouts “¡Lotería!” when a board fills. It works for any age, in any language.', 'celebration'],
    '11': ['Antojitos', '“Antojitos” means little cravings: the small, shareable bites Mexico is famous for. They are made to be passed around, picked at and come back to, which is exactly how a good gathering feels.', 'celebration'],
    '13': ['Sweet delights', 'Every Mexican table ends with something sweet. Treats made with cariño are shared slowly, usually with a second round that nobody planned.', 'celebration'],
    '16': ['Tequila & mezcal', 'Tequila and mezcal both come from the agave plant. Each sip has a story: the field, the hands that harvest it and the smoke or sweetness it carries. For guests aged 18 and over.', 'celebration'],
    '19': ['Aguas frescas', 'Aguas frescas are Mexico’s fresh, colourful drinks, made from fruit, flowers and seeds and served ice cold. Alcohol-free and made for every guest, big or small.', 'celebration'],
    '21': ['Día de los Muertos', 'In México, remembering is a celebration. Families build altars with photos, favourite foods and bright marigolds, believed to guide loved ones home. UNESCO recognises it as Intangible Cultural Heritage, and in schools it becomes a gentle lesson in family and memory.', 'school'],
    '24': ['Little Chefs: Masa Magic', 'Children knead real corn masa, press it, and watch it turn into a warm tortilla. It is hands-on science, culture and snack time in one lesson, with all materials included.', 'school'],
    '26': ['Little Chefs', 'Nothing beats eating what you made yourself. Cooking together is one of the quickest ways for children to feel part of another culture.', 'school'],
    '27': ['Craft & Create: Piñata Pop', 'Students design, fringe and build their own piñata from paper, learning the craft behind one of México’s best-known traditions. Tailored to the class’s unit of inquiry.', 'school'],
    '29': ['Trilingual storytelling', 'Stories told in Spanish, French and English show children how fun it is to move between languages. By the end of the session they are saying hello in all three.', 'school'],
  };
  const LEAN = 30, SIZE_JITTER = 0.15, ANGLE_JITTER = 6;

  const seats = []; let k = 0;
  RINGS.forEach((ring, r) => {
    for (let j = 0; j < ring.count; j++, k++) {
      const seat = { ring: r, angle: (j / ring.count) * 360 + (hash(k, 1) - 0.5) * 2 * ANGLE_JITTER + r * 17 };
      const el = document.createElement('div'); el.className = 'og__seat';
      const size = ring.size * (1 + (hash(k, 3) - 0.5) * 2 * SIZE_JITTER);
      el.style.cssText = `width:calc(${f(size * 100)}cqmin*var(--og-size));aspect-ratio:${RATIOS[k % RATIOS.length]};z-index:${r + 1}`;
      el.innerHTML = `<div class="og__plate" data-photo="${PHOTOS[k % PHOTOS.length]}" role="button" tabindex="0" aria-label="Open the story: ${STORIES[PHOTOS[k % PHOTOS.length]][0]}" style="--og-lean:${Math.round((hash(k, 2) - 0.5) * 2 * LEAN)}deg"><img class="og__media" src="img/${PHOTOS[k % PHOTOS.length]}.webp" alt="" loading="lazy" decoding="async" draggable="false"></div>`;
      field.appendChild(el); seat.el = el; seats.push(seat);
    }
  });

  // story popup
  const dlg = document.createElement('div');
  dlg.className = 'story'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'story-title'); dlg.setAttribute('data-lenis-prevent', '');
  dlg.innerHTML = '<div class="story__card"><button type="button" class="story__x" aria-label="Close">&times;</button><img class="story__img" alt=""><div class="story__body"><p class="story__eyebrow">A Cariño moment</p><h3 id="story-title"></h3><p class="story__txt"></p></div></div>';
  document.body.appendChild(dlg);
  const $ = q => dlg.querySelector(q); let from = null;
  const card = $('.story__card'), EASE = 'cubic-bezier(.22,1,.36,1)'; let src = null;
  // the card swooshes out of the photo you tapped: it starts at the photo's size and place, then springs open
  const flip = (el, out) => {
    if (!el || reduce.matches || !card.animate) return null;
    const a = el.getBoundingClientRect(), b = card.getBoundingClientRect(); if (!b.width) return null;
    const s = a.width / b.width, dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const small = `translate(${dx}px, ${dy}px) scale(${s})`;
    const kf = out ? [{ transform: 'none', opacity: 1 }, { transform: small, opacity: 0 }] : [{ transform: small, opacity: .2, borderRadius: '10px' }, { transform: 'none', opacity: 1, borderRadius: '24px' }];
    return card.animate(kf, { duration: out ? 260 : 620, easing: EASE });
  };
  const open = (id, el) => {
    const [t, txt, occ] = STORIES[id]; from = document.activeElement; src = el || null;
    $('.story__img').src = `img/${id}.webp`; $('#story-title').textContent = t; $('.story__txt').textContent = txt;
    dlg.hidden = false; document.documentElement.style.overflow = 'hidden';
    if (!reduce.matches && dlg.animate) dlg.animate([{ backgroundColor: 'rgba(22,23,42,0)' }, { backgroundColor: 'rgba(22,23,42,.6)' }], { duration: 400, easing: 'ease-out' });
    flip(src, false); $('.story__x').focus({ preventScroll: true });
  };
  const close = () => {
    const done = () => { dlg.hidden = true; document.documentElement.style.overflow = ''; from && from.focus && from.focus({ preventScroll: true }); };
    const an = src && src.isConnected ? flip(src, true) : null;
    if (an) { an.onfinish = done; an.oncancel = done; } else done();
  };
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.story__x') || e.target.closest('[data-build]')) close(); });
  addEventListener('keydown', e => { if (!dlg.hidden && e.key === 'Escape') close(); });
  let wasDrag = false;
  root.addEventListener('click', e => { const p = e.target.closest('.og__plate'); if (p && !wasDrag) open(p.dataset.photo, p); wasDrag = false; });
  root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.photo) { e.preventDefault(); open(e.target.dataset.photo, e.target); } });

  const s = { angles: [], spin: 0, spinVel: 0, throttle: 1, visible: true };
  let drag = null;
  const centre = () => { const r = root.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  root.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const [cx, cy] = centre();
    drag = { id: e.pointerId, cx, cy, x: e.clientX, y: e.clientY, a: Math.atan2(e.clientY - cy, e.clientX - cx), moved: false, hist: [] };
  });
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return; drag.moved = true; root.setPointerCapture && root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); }
    const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx); let d = a - drag.a;
    if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
    drag.a = a; s.spin += d;
    const t = performance.now() / 1000; drag.hist.push([t, s.spin]);
    while (drag.hist.length > 2 && t - drag.hist[0][0] > 0.1) drag.hist.shift();
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return;
    root.classList.remove('is-dragging');
    if (drag.moved) { wasDrag = true; setTimeout(() => (wasDrag = false), 0); const h = drag.hist, dt = h.length > 1 ? h[h.length - 1][0] - h[0][0] : 0; s.spinVel = dt > 0.005 ? Math.max(-6, Math.min(6, (h[h.length - 1][1] - h[0][1]) / dt)) : 0; }
    drag = null;
  };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);

  new IntersectionObserver(es => { s.visible = es[0].isIntersecting; }).observe(root);
  let last = performance.now();
  (function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(1 / 30, (t - last) / 1000); last = t;
    if (!s.visible) return;
    const want = reduce.matches || drag ? 0 : 1;
    s.throttle += (want - s.throttle) * (1 - Math.exp(-dt * 4));
    if (!drag) { s.spin += s.spinVel * dt; s.spinVel *= Math.exp(-dt * 1.6); }
    RINGS.forEach((ring, r) => { const w = (TAU / ring.period) * (ring.direction < 0 ? -1 : 1); s.angles[r] = ((s.angles[r] || 0) + w * s.throttle * dt) % TAU; });
    for (const seat of seats) {
      const ring = RINGS[seat.ring], a = (seat.angle * Math.PI) / 180 + s.angles[seat.ring] + s.spin;
      seat.el.style.transform = `translate(-50%, -50%) translate(${f(Math.cos(a) * ring.radius * 100)}cqmin, ${f(Math.sin(a) * ring.radius * 100)}cqmin)`;
    }
  })(performance.now());
})();
