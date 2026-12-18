// site.js: header state, drawer, scroll reveals, films, parallax, the sideways lotería row, card tilt, today's special.
(() => {
  const d = document;
  const w = window;
  const html = d.documentElement;
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wide = w.matchMedia('(min-width: 1024px)');
  const hasIO = 'IntersectionObserver' in w;

  // Header: frosted once the page moves.
  const hdr = d.querySelector('[data-hdr]');
  const setHdr = () => { if (hdr) hdr.classList.toggle('is-scrolled', w.scrollY > 12); };

  // Drawer (below 1024px).
  const burger = d.querySelector('.burger');
  const drawer = d.getElementById('drawer');
  let lastFocus = null;
  const isOpen = () => drawer && drawer.classList.contains('is-open');
  function openDrawer() {
    lastFocus = d.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-open')));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close the menu');
    html.style.overflow = 'hidden';
    const x = drawer.querySelector('.drawer__x');
    if (x) x.focus();
  }
  function closeDrawer(restore = true) {
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open the menu');
    html.style.overflow = '';
    setTimeout(() => { if (!isOpen()) drawer.hidden = true; }, 600);
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (burger && drawer) {
    burger.addEventListener('click', () => (isOpen() ? closeDrawer() : openDrawer()));
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) closeDrawer();
      else if (e.target.closest('a')) closeDrawer(false);
    });
    d.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { closeDrawer(); return; }
      if (e.key === 'Tab') {
        const f = [...drawer.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    wide.addEventListener('change', (e) => { if (e.matches && isOpen()) closeDrawer(false); });
  }

  // Scroll reveal. Threshold 0, no margin. After the entrance the attribute goes, so hover transforms are free.
  // The fail-safe fires only if the observer never delivered (a hidden tab, for example).
  const reveals = [...d.querySelectorAll('[data-reveal]')];
  const settle = (el) => {
    el.classList.add('is-in');
    const delay = (parseFloat(el.style.getPropertyValue('--d')) || 0) * 80;
    setTimeout(() => { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); }, 1150 + delay);
  };
  if (hasIO && !reduce) {
    let delivered = false;
    const io = new IntersectionObserver((entries) => {
      delivered = true;
      for (const en of entries) if (en.isIntersecting) { io.unobserve(en.target); settle(en.target); }
    }, { threshold: 0, rootMargin: '0px' });
    reveals.forEach((el) => io.observe(el));
    setTimeout(() => { if (!delivered) reveals.forEach(settle); }, 3000);
  } else {
    reveals.forEach((el) => el.removeAttribute('data-reveal'));
  }

  // Neon sign switches on when it comes into view.
  const neons = [...d.querySelectorAll('[data-neon]')];
  if (hasIO && !reduce) {
    const nio = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-lit'); nio.unobserve(en.target); }
    }, { threshold: 0 });
    neons.forEach((n) => nio.observe(n));
  } else neons.forEach((n) => n.classList.add('is-lit'));

  // Films: load when near the viewport, pause when away. Never under reduced motion or Save-Data.
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (!reduce && !saveData && hasIO) {
    // AV1 only where the browser decodes it smoothly (and, on phones, in hardware); H.264 everywhere else.
    const av1 = (k, wd, ht, phone) => {
      if (!navigator.mediaCapabilities || !navigator.mediaCapabilities.decodingInfo) return Promise.resolve(false);
      const level = wd * ht > 2228224 ? '12' : '08';
      return navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.' + level + 'M.08"', width: wd, height: ht, bitrate: 4000000, framerate: 24 } })
        .then((r) => !!(r && r.supported && r.smooth && (r.powerEfficient || !phone)))
        .catch(() => false);
    };
    d.querySelectorAll('video[data-desk]').forEach((v) => {
      // The hero reel picks its portrait cut for any portrait screen; other films go by width.
      const phone = w.matchMedia(v.dataset.pick === 'aspect' ? '(max-aspect-ratio: 1/1)' : '(max-width: 767px)').matches;
      // The 2160-wide file only on a desktop-sized window with more than 2000 physical pixels across.
      const big = !phone && !!v.dataset.wide && w.innerWidth >= 1024 && w.innerWidth * (w.devicePixelRatio || 1) > 2000;
      const k = phone ? 'phone' : big ? 'wide' : 'desk';
      const dims = phone ? [1080, 1920] : big ? [2160, 1216] : [1920, 1080];
      let src = v.dataset[k];
      const pick = v.dataset[k + 'Av1'] ? av1(k, dims[0], dims[1], phone).then((ok) => { if (ok) src = v.dataset[k + 'Av1']; }) : Promise.resolve();
      if (phone && v.dataset.posterPhone) v.poster = v.dataset.posterPhone;
      let loaded = false, seen = false;
      const go = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
      v.addEventListener('playing', () => {
        v.classList.add('is-playing');
        const h = v.closest('[data-hero]');
        if (h) h.classList.add('is-playing');
      }, { once: true });
      const vio = new IntersectionObserver(([en]) => {
        seen = en.isIntersecting;
        if (seen) {
          if (!loaded) { loaded = true; pick.then(() => { v.src = src; if (seen) go(); }); return; }
          go();
        } else if (loaded) v.pause();
      }, { rootMargin: '200px 0px' });
      vio.observe(v.closest('section') || v);
    });
  }

  // Parallax on band backdrops, desktop only, clamped to the image's spare height.
  const px = reduce ? [] : [...d.querySelectorAll('[data-parallax]')];
  function parallax() {
    if (!px.length) return;
    const vh = w.innerHeight;
    for (const el of px) {
      if (!wide.matches) { el.style.translate = ''; continue; }
      const host = el.closest('section');
      if (!host) continue;
      const r = host.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const f = parseFloat(el.dataset.parallax) || 0.1;
      const lim = r.height * 0.075;
      const t = Math.max(-lim, Math.min(lim, -(r.top + r.height / 2 - vh / 2) * f));
      el.style.translate = `0 ${t.toFixed(1)}px`;
    }
  }

  // The lotería row scrolls sideways while the page scrolls down (desktop, motion allowed).
  const vib = d.querySelector('[data-hscroll]');
  function setupH() {
    if (!vib) return;
    const on = wide.matches && !reduce;
    vib.classList.toggle('is-h', on);
    if (!on) { vib.style.height = ''; vib.style.removeProperty('--hx'); return; }
    const row = vib.querySelector('.vibes__row');
    const dist = Math.max(0, row.scrollWidth - html.clientWidth);
    vib.dataset.dist = String(dist);
    vib.style.height = `${w.innerHeight + dist}px`;
    hscroll();
  }
  function hscroll() {
    if (!vib || !vib.classList.contains('is-h')) return;
    const dist = Number(vib.dataset.dist) || 0;
    const r = vib.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - w.innerHeight)));
    vib.style.setProperty('--hx', `${(-p * dist).toFixed(1)}px`);
  }

  // One scroll handler, throttled to the frame.
  let ticking = false;
  const frame = () => { ticking = false; setHdr(); parallax(); hscroll(); };
  w.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  let rz = 0;
  w.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { setupH(); parallax(); }, 120); });
  setHdr();
  setupH();
  parallax();
  w.addEventListener('load', () => { setupH(); parallax(); });

  // Card tilt toward the pointer (fine pointers only).
  if (fine && !reduce) {
    d.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // Today, in Scarsdale's time zone: mark the special and the hours row.
  let today = '';
  try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/New_York' }).format(new Date()); }
  catch (e) { today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()]; }
  d.querySelectorAll('.sp[data-day]').forEach((t) => t.classList.toggle('is-today', t.dataset.day === today));
  d.querySelectorAll('.hours li[data-days]').forEach((li) => li.classList.toggle('is-today', li.dataset.days.split(',').includes(today)));
  const chip = d.querySelector('[data-today]');
  if (chip) {
    try {
      const days = JSON.parse(chip.dataset.days || '[]');
      const t = days.find((x) => x.day === today);
      if (t) {
        chip.querySelector('.hero__today-k').textContent = `Today · ${t.day}`;
        chip.querySelector('.hero__today-v').textContent = t.allDay ? `${t.name}: ${t.allDay}` : `Happy hour ${t.bar}`;
      }
    } catch (e) { /* keep the static text */ }
  }

  // Menu pages: the section chip follows the reader.
  const chips = [...d.querySelectorAll('.chipnav a')];
  if (chips.length && hasIO) {
    const list = chips[0].closest('ul');
    const byId = new Map(chips.map((a) => [decodeURIComponent(a.getAttribute('href').slice(1)), a]));
    const spy = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const a = byId.get(en.target.id);
        if (!a) continue;
        chips.forEach((c) => c.classList.toggle('is-on', c === a));
        list.scrollTo({ left: a.offsetLeft - list.clientWidth / 2 + a.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
    }, { rootMargin: '-30% 0px -62% 0px', threshold: 0 });
    byId.forEach((a, id) => { const s = d.getElementById(id); if (s) spy.observe(s); });
  }

  // Footer wordmark: the light runs only while the wordmark is on screen.
  const word = d.querySelector('.ftr__word');
  if (word && hasIO) new IntersectionObserver(([en]) => word.classList.toggle('is-on', en.isIntersecting)).observe(word);
})();
