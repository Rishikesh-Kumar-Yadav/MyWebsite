// =====================================================
// Rishikesh Kumar Yadav | Portfolio - script.js
// =====================================================
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Theme (dark by default, remembers the visitor's choice) ---------- */
  const saved = (() => { try { return localStorage.getItem('theme'); } catch { return null; } 
})();
  root.dataset.theme = saved || 'dark';   // dark by default, like the design

  $('#themeToggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  });

  /* ---------- Active nav link (scroll-spy) + swipe menu follows it ---------- */
  const bar = $('.nav-links');
  const links = $$('.nav-links a');
  const targets = links.map(a => $(a.getAttribute('href')));

  const pill = $('.nav-pill');
  const movePill = (i, animate = true) => {
    const a = links[i];
    if (!a || !pill) return;
    if (!animate) pill.style.transition = 'none';
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    if (!animate) { pill.offsetWidth; pill.style.transition = ''; }
  };
  let activeIdx = 0;

  const setActive = (i) => {
    activeIdx = i;
    movePill(i);
    links.forEach((l, n) => {
      l.classList.toggle('active', n === i);
      if (n === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    // keep active tab centred inside the horizontally swipeable mobile menu
    if (bar.scrollWidth > bar.clientWidth) {
      const a = links[i];
      bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    }
  };

  links.forEach((l, i) => l.addEventListener('click', () => setActive(i)));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      let cur = 0;
      targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
      if (innerHeight + scrollY >= document.body.scrollHeight - 4) cur = links.length - 1; // bottom of page
      if (!links[cur].classList.contains('active')) setActive(cur);
      $('#toTop').classList.toggle('show', scrollY > 500);
      $('.nav').classList.toggle('scrolled', scrollY > 24);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { movePill(activeIdx, false); onScroll(); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => movePill(activeIdx, false));
  movePill(0, false);
  onScroll();

  /* ---------- Reveal on scroll + animated skill bars ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('show');
      $$('.bar i', e.target).forEach(b => (b.style.width = b.dataset.w + '%'));
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Profile photo fallback ---------- */
  const photo = $('.profile img');
  const useFallback = () => {
    photo.alt = '';
    photo.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2a5bff"/>' +
      '<circle cx="50" cy="38" r="16" fill="#fff" opacity=".85"/><path d="M18 90c4-22 20-30 32-30s28 8 32 30z" fill="#fff" opacity=".85"/></svg>');
  };
  photo.addEventListener('error', useFallback, { once: true });
  if (photo.complete && photo.naturalWidth === 0) useFallback();   // already failed before script ran

  /* ---------- Liquid touches: pointer spotlight, cursor glow, button ripple ---------- */
  const glow = $('.cursor-glow');
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    glow.style.setProperty('--cx', e.clientX + 'px');
    glow.style.setProperty('--cy', e.clientY + 'px');
    glow.classList.add('on');
    const g = e.target.closest('.glass');
    if (g) {
      const r = g.getBoundingClientRect();
      g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      g.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => glow.classList.remove('on'));

  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });

  /* ---------- Waving hand: click / tap / hover to shake ---------- */
  const hand = $('#hand');
  const shake = () => {
    hand.classList.remove('shake'); void hand.offsetWidth; hand.classList.add('shake');
  };
  hand.addEventListener('click', shake);
  hand.addEventListener('mouseenter', shake);
  hand.addEventListener('animationend', (e) => { if (e.animationName === 'shake') hand.classList.remove('shake'); });
  setTimeout(shake, 700);                       // greets the visitor on load
  setInterval(() => { if (!document.hidden) shake(); }, 9000);

  /* ---------- Rising bubbles ---------- */
  const bubbles = $('.bubbles');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let n = 0; n < 16; n++) {
      const b = document.createElement('span');
      const s = 14 + Math.random() * 44;
      b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;` +
        `animation-duration:${14 + Math.random() * 18}s;animation-delay:${-Math.random() * 30}s;--dx:${(Math.random() * 80 - 40).toFixed(0)}px`;
      bubbles.appendChild(b);
    }
  }

  /* ---------- Gooey cursor trail + water ripple on click ---------- */
  const lc = $('.liquid-cursor');
  const dots = $$('i', lc);
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const trail = dots.map(() => ({ x: pos.x, y: pos.y }));
  let raf = 0;
  const loop = () => {
    let moving = false;
    trail.forEach((t, k) => {
      const ease = [0.35, 0.2, 0.12][k];
      t.x += (pos.x - t.x) * ease; t.y += (pos.y - t.y) * ease;
      dots[k].style.left = t.x + 'px'; dots[k].style.top = t.y + 'px';
      if (Math.abs(pos.x - t.x) + Math.abs(pos.y - t.y) > .4) moving = true;
    });
    raf = moving ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pos.x = e.clientX; pos.y = e.clientY; lc.classList.add('on');
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('pointerleave', () => lc.classList.remove('on'));

  document.addEventListener('pointerdown', (e) => {
    const r = document.createElement('span');
    r.className = 'water-ring';
    r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  });

  /* ---------- 3D tilt on cards ---------- */
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('.card, .skill');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--ry', (px * 12).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (-py * 12).toFixed(2) + 'deg');
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const el = e.target.closest && e.target.closest('.card, .skill');
      if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }
    });
  }
})();
