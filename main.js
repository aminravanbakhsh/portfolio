(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero: drifting Bézier curves ---------- */
  const svg = document.getElementById('heroCurves');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const W = 1440, H = 900, N = 16;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = `<linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#8b7cff" stop-opacity="0"/><stop offset=".5" stop-color="#8b7cff"/><stop offset="1" stop-color="#38d0e6" stop-opacity=".2"/></linearGradient>`;
    svg.appendChild(defs);
    const paths = [];
    for (let i = 0; i < N; i++) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('stroke', 'url(#cg)');
      p.style.opacity = (0.15 + 0.5 * (i / N)).toFixed(2);
      svg.appendChild(p);
      paths.push({ el: p, k: i / N, ph: Math.random() * Math.PI * 2 });
    }
    const draw = (t) => {
      for (const { el, k, ph } of paths) {
        const y0 = H * (0.25 + 0.6 * k);
        const a = 140 * Math.sin(t * 0.00025 + ph);
        const b = 160 * Math.cos(t * 0.0002 + ph * 1.3);
        el.setAttribute('d',
          `M -50 ${y0} C ${W * 0.3} ${y0 - 260 + a}, ${W * 0.55} ${y0 + 220 + b}, ${W + 50} ${y0 - 120 + a * 0.6}`);
      }
    };
    if (reduce) draw(0);
    else {
      let visible = true;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(svg);
      const loop = (t) => { if (visible) draw(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  /* ---------- Top bar, progress bar, active nav ---------- */
  const topbar = document.getElementById('topbar');
  const progress = document.getElementById('progress');
  const navLinks = [...document.querySelectorAll('#nav a[href^="#"]')];
  const onScroll = () => {
    const y = window.scrollY;
    topbar.classList.toggle('scrolled', y > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${(y / max) * 100}%`;
    let current = null;
    for (const a of navLinks) {
      const s = document.querySelector(a.getAttribute('href'));
      if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = a;
    }
    navLinks.forEach(a => a.classList.toggle('active', a === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = (el) => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      e.target.querySelectorAll('.tok').forEach((t, i) => { t.style.transitionDelay = `${i * 70}ms`; });
      io.unobserve(e.target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Slinky illustration: 9 keyframes, interpolated ---------- */
  const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const lerp = (a, b, t) => a + (b - a) * t;
  // keyframes: day → golden hour → sunset → dusk
  const K = [
    { top: '#5fb0ff', bot: '#cfe9ff', sun: '#fff3b0', sx: 90,  sy: 60,  mtn: '#5d7fa3', hill: '#5aa469', win: '#cfd8e3', stars: 0 },
    { top: '#6aa8f0', bot: '#e6eccf', sun: '#ffe68a', sx: 110, sy: 78,  mtn: '#607ca0', hill: '#5c9e63', win: '#cfd8e3', stars: 0 },
    { top: '#7a9fde', bot: '#f6deb0', sun: '#ffd36b', sx: 130, sy: 98,  mtn: '#64789a', hill: '#5f955c', win: '#d6d6cf', stars: 0 },
    { top: '#8b8fcb', bot: '#ffc98a', sun: '#ffb44f', sx: 150, sy: 118, mtn: '#6a7090', hill: '#638a55', win: '#e8d7a8', stars: 0 },
    { top: '#9b7fb8', bot: '#ffab6b', sun: '#ff9440', sx: 170, sy: 138, mtn: '#6c6584', hill: '#617b4f', win: '#ffd98a', stars: 0 },
    { top: '#7d5f9e', bot: '#ff8a55', sun: '#ff7438', sx: 190, sy: 156, mtn: '#635976', hill: '#596b48', win: '#ffd070', stars: 0.15 },
    { top: '#5a4683', bot: '#f06d4f', sun: '#ff5b33', sx: 206, sy: 172, mtn: '#564d68', hill: '#4c5b40', win: '#ffc65a', stars: 0.35 },
    { top: '#3a3266', bot: '#c9584f', sun: '#f04a30', sx: 220, sy: 188, mtn: '#463f59', hill: '#3e4a37', win: '#ffbd45', stars: 0.6 },
    { top: '#1f1b45', bot: '#8e3f52', sun: '#d93b2b', sx: 232, sy: 204, mtn: '#36324a', hill: '#30392d', win: '#ffb32e', stars: 0.9 },
  ];
  const slider = document.getElementById('sceneSlider');
  if (slider) {
    const $ = (id) => document.getElementById(id);
    const stars = $('stars');
    const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    for (let i = 0; i < 26; i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', (rng() * 400).toFixed(1));
      c.setAttribute('cy', (rng() * 110).toFixed(1));
      c.setAttribute('r', (0.6 + rng() * 1.1).toFixed(2));
      c.setAttribute('fill', '#fff');
      stars.appendChild(c);
    }
    const render = () => {
      const v = +slider.value, i = Math.min(7, Math.floor(v)), t = v - i;
      const a = K[i], b = K[i + 1];
      $('skyTop').setAttribute('stop-color', mix(a.top, b.top, t));
      $('skyBot').setAttribute('stop-color', mix(a.bot, b.bot, t));
      const sun = mix(a.sun, b.sun, t);
      const sx = lerp(a.sx, b.sx, t), sy = lerp(a.sy, b.sy, t);
      $('sun').setAttribute('fill', sun); $('sun').setAttribute('cx', sx); $('sun').setAttribute('cy', sy);
      $('glow').setAttribute('cx', sx); $('glow').setAttribute('cy', sy);
      $('glowStop').setAttribute('stop-color', sun); $('glowStop2').setAttribute('stop-color', sun);
      $('mtnBack').setAttribute('fill', mix(a.mtn, b.mtn, t));
      $('hill').setAttribute('fill', mix(a.hill, b.hill, t));
      const w = mix(a.win, b.win, t);
      $('win1').setAttribute('fill', w); $('win2').setAttribute('fill', w);
      stars.setAttribute('opacity', lerp(a.stars, b.stars, t));
      $('tVal').textContent = `t = ${(v / 8).toFixed(2)}`;
    };
    slider.addEventListener('input', () => { slider.dataset.touched = 1; render(); });
    render();
    // gentle auto-play until the user touches it
    if (!reduce) {
      let dir = 1, started = false;
      new IntersectionObserver(([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        const tick = () => {
          if (slider.dataset.touched) return;
          let v = +slider.value + dir * 0.03;
          if (v >= 8 || v <= 0) { dir *= -1; v = Math.max(0, Math.min(8, v)); }
          slider.value = v; render();
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.5 }).observe(slider);
    }
  }

  /* ---------- Palette demo ---------- */
  const wallpapers = [
    ['#0f2027', '#2c5364', '#f2994a', ['#2c5364', '#3f7287', '#f2994a', '#f5b57a', '#203a43', '#6f95a6', '#d98a46', '#c7d6dc']],
    ['#ff9a9e', '#fad0c4', '#a18cd1', ['#e8798a', '#f4a6a0', '#a18cd1', '#c3b1e8', '#f7c5b8', '#8f74c4', '#fbe0d8', '#d995b4']],
    ['#134e5e', '#71b280', '#f6d365', ['#134e5e', '#2f7a6c', '#71b280', '#a3d39c', '#f6d365', '#e0b94a', '#4f9675', '#cfe8c4']],
    ['#1a1a2e', '#7f00ff', '#00d2ff', ['#3b1d8f', '#7f00ff', '#a24dff', '#00d2ff', '#5be1ff', '#2a2a5a', '#c08bff', '#0090c0']],
  ];
  const wp = document.getElementById('wallpaper'), icons = [...document.querySelectorAll('#icons i')], btn = document.getElementById('palBtn');
  if (wp) {
    let w = 0;
    const apply = () => {
      const [a, b, c, pal] = wallpapers[w];
      wp.style.background = `radial-gradient(circle at 80% 20%, ${c}, transparent 45%), linear-gradient(135deg, ${a}, ${b})`;
      icons.forEach((el, i) => {
        el.style.background = `linear-gradient(145deg, ${pal[i]}, ${pal[(i + 3) % pal.length]})`;
        el.style.transitionDelay = `${i * 60}ms`;
      });
    };
    apply();
    btn.addEventListener('click', () => { w = (w + 1) % wallpapers.length; apply(); });
  }

  /* ---------- Project card hover glow ---------- */
  document.querySelectorAll('.proj').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg');
  const close = () => lb.classList.remove('open');
  document.querySelectorAll('.zoomable img').forEach(img => {
    img.addEventListener('click', () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add('open'); });
  });
  lb.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
