// Страница запускается функцией, чтобы однофайловая версия могла менять язык без перезагрузки
window.startPage = () => {
  const ac = new AbortController(), on = (n, f, o) => window.addEventListener(n, f, { ...o, signal: ac.signal }), eyes = [];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Герой: буквы имени пляшут по наведению, тапу и один раз сами
  const hero = $('.hero'), photo = $('.photo');
  let locked = false;
  const mood = (m) => { hero.dataset.mood = m; photo.setAttribute('aria-pressed', m === 'loud'); };
  photo.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { locked = true; mood('loud'); } });
  photo.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') mood('calm'); });
  photo.addEventListener('click', (e) => { locked = true; if (e.pointerType !== 'mouse') mood(hero.dataset.mood === 'loud' ? 'calm' : 'loud'); });
  if (!still) setTimeout(() => { if (!locked && scrollY < 80) { mood('loud'); setTimeout(() => locked || mood('calm'), 900); } }, 2200);

  // Плашка с описанием на телефоне разной высоты: заголовок садится ровно на неё
  const seat = () => $$('.card').forEach((c) => c.style.setProperty('--drop', $('.note', c).offsetHeight + 'px'));

  // Скролл: въезд в очки коровы и стопка кейсов
  const cow = $('.cow'), herd = $('.herd'), dark = $('.void'), figs = $$('.fig'), huge = $('.huge'), cap = $('.cap'), cards = $$('.card');
  if (!still) root.classList.add('zoom');
  let base, vh, vw;
  const measure = () => {
    vh = innerHeight; vw = root.clientWidth;
    if (still) return;
    const w = herd.offsetWidth, h = herd.offsetHeight, x = herd.offsetLeft + w * 0.5075, y = herd.offsetTop + h * 0.38;
    base = { dx: vw / 2 - x, dy: vh / 2 - y, s: Math.max(vw / (w * 0.27), vh / (h * 0.2)) };
  };
  const frame = () => {
    ticking = false; here(); walk();
    if (!still) {
      const r = cow.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh));
      if (r.top < vh && r.bottom > -vh) {
        const z = clamp((p - 0.12) / 0.46), k = z * z * (3 - 2 * z), s = Math.exp(Math.log(base.s) * Math.pow(z, 1.35));
        herd.style.transform = `translate(${base.dx * k}px, ${base.dy * k}px) scale(${s})`;
        huge.style.transform = `scale(${1 + k * 0.5}) translateY(${-k * 14}%)`;
        cap.style.opacity = 1 - clamp(z * 3);
        const o = clamp((p - 0.49) / 0.08);
        dark.style.opacity = o; dark.style.visibility = o > 0 ? 'visible' : 'hidden';
        figs.forEach((f, i) => { const a = clamp((p - 0.56 - i * 0.07) / 0.14), q = 1 - Math.pow(1 - a, 3); f.style.opacity = q; f.style.transform = `translateY(${(1 - q) * 60}px)`; });
      }
      cards.forEach((c, i) => {
        const n = cards[i + 1]; if (!n) return;
        const top = c.offsetTop - 0, a = clamp(1 - (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / (c.offsetHeight + 40));
        c.style.transform = a > 0.001 ? `scale(${1 - a * 0.05}) rotate(${[-1.7, 1.2, -0.8, 2.1, -1.3, 0][i] * a}deg)` : '';
      });
    }
  };
  let ticking = false;
  const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  on('scroll', tick, { passive: true });
  on('resize', () => { fit(); measure(); tick(); });
  on('load', () => { measure(); tick(); });

  // Строки, набранные во всю ширину
  const fits = $$('.fit');
  const fit = () => { seat(); fits.forEach((x) => {
    x.style.setProperty('--fs', '100px'); x.style.width = ''; const full = x.clientWidth; x.style.flex = 'none'; x.style.width = 'max-content'; const w = x.offsetWidth; x.style.width = x.style.flex = '';
    if (w) x.style.setProperty('--fs', Math.min(full / w * 99.4, x.dataset.max ? innerHeight * x.dataset.max / 0.72 : 1e4).toFixed(1) + 'px');
  }); };

  // Заголовки складываются из букв, как из кирпичей
  if (!still) $$('main h2').forEach((h) => {
    const words = h.textContent.trim().split(/( )/); let n = 0; h.setAttribute('aria-label', h.textContent.trim()); h.textContent = '';
    words.forEach((w) => { if (w === ' ') { h.append(w); return; } const box = document.createElement('span'); box.className = 'nw'; box.setAttribute('aria-hidden', 'true'); [...w].forEach((c) => { const b = document.createElement('span'); b.className = 'brick'; b.textContent = c; b.style.setProperty('--b', n); b.style.setProperty('--tilt', ((n * 47) % 34) - 17 + 'deg'); n++; box.append(b); }); h.append(box); });
    h.classList.add('fall');
  });
  const seenEye = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); seenEye.unobserve(x.target); } }), { threshold: 0.3, rootMargin: '0px 0px -8% 0px' });
  $$('.fall, .chip, .give, .ring, .cat').forEach((x) => seenEye.observe(x)); eyes.push(seenEye);

  // Там, где нет мыши, роль наведения играет центр экрана
  const touch = matchMedia('(hover: none)').matches;
  if (touch) {
    const mid = new IntersectionObserver((es) => es.forEach((x) => x.target.classList.toggle('near', x.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    $$('.card, .give, .chip, .jobs li').forEach((x) => mid.observe(x)); eyes.push(mid);
    const midX = new IntersectionObserver((es) => es.forEach((x) => x.target.classList.toggle('near', x.isIntersecting)), { root: $('.rail'), rootMargin: '0px -46% 0px -46%' });
    $$('.tile').forEach((x) => midX.observe(x)); eyes.push(midX);
  }

  // Меню подсвечивает текущий раздел
  const links = $$('.links a'), rooms = links.map((a) => $(a.getAttribute('href')));
  const here = () => { let k = -1; rooms.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) k = i; }); links.forEach((a, i) => { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };

  // Рупор у Nativno Lab: 3D подгружается, когда до него остаётся пара экранов
  const show = $('.show'); let stage = null, lastY = scrollY;
  const walk = () => { const dy = scrollY - lastY; lastY = scrollY; if (!stage) return; const q = show.getBoundingClientRect(); stage.go(0, clamp((innerHeight - q.top) / (innerHeight + q.height)), dy); };
  const lazy = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; lazy.disconnect(); const go = () => { if (!ac.signal.aborted) { stage = window.startShow(show, document.body.dataset.base || ''); walk(); } }; if (window.startShow) go(); else { const x = document.createElement('script'); x.src = (document.body.dataset.base || '') + 'assets/show.js?v=' + document.body.dataset.ver; x.onload = go; document.head.append(x); } }, { rootMargin: '1200px 0px' });
  lazy.observe(show); eyes.push(lazy);

  // Видео в кейсах играют, только когда видны
  const videos = $$('video[data-auto]');
  const setBtn = (v) => { const b = v.nextElementSibling, on = !v.paused; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? b.dataset.pause : b.dataset.play); };
  videos.forEach((v) => {
    v.addEventListener('play', () => setBtn(v)); v.addEventListener('pause', () => setBtn(v));
    v.nextElementSibling.addEventListener('click', () => { if (v.paused) { v.dataset.hold = ''; v.play(); } else { v.dataset.hold = '1'; v.pause(); } });
  });
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: vis }) => { if (vis && !v.dataset.hold) v.play().catch(() => {}); else if (!vis) v.pause(); }), { threshold: 0.4 });
    videos.forEach((v) => io.observe(v)); eyes.push(io);
  }

  fit(); measure(); frame();
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) { fit(); measure(); tick(); } });

  // Лента остальных кейсов
  const rail = $('.rail');
  $$('.arrows button').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: b.dataset.dir * $('.tile').offsetWidth, behavior: still ? 'auto' : 'smooth' })));

  // Хаос: предметы из кейсов падают, сталкиваются, их можно кидать
  const pit = $('.pit'), toys = $$('.toy');
  let W, H, bodies = [], running = false, seen = false, grab = null, quiet = 0;
  const build = () => {
    W = pit.clientWidth; H = pit.clientHeight - parseFloat(getComputedStyle($('.reach')).borderTopLeftRadius);
    const u = clamp(W * 0.145, 92, 205);
    bodies = toys.map((el, i) => {
      const old = bodies[i], ar = el.naturalWidth && el.naturalHeight ? el.naturalWidth / el.naturalHeight : (el.width / el.height) || 1;
      const d = u * el.dataset.s, w = ar >= 1 ? d : d * ar, h = ar >= 1 ? d / ar : d, r = (w + h) / 4 * 0.93;
      el.style.width = w + 'px'; el.style.height = h + 'px';
      return { el, w, h, r, m: r * r, x: old ? clamp(old.x, r, W - r) : W * ((i * 0.37 + 0.12) % 0.86) + r * 0.5, y: old ? Math.min(old.y, H - r) : -r - i * u * 0.95, vx: old ? 0 : ((i * 53) % 7) - 3, vy: 0, a: old ? old.a : ((i * 71) % 60) - 30, va: 0 };
    });
  };
  const draw = () => bodies.forEach((b) => { b.el.style.transform = `translate(${b.x - b.w / 2}px, ${b.y - b.h / 2}px) rotate(${b.a}deg)`; });
  const step = () => {
    let e = 0;
    for (const b of bodies) {
      if (b === grab?.b) { b.vx = (grab.x - b.x) * 0.35; b.vy = (grab.y - b.y) * 0.35; } else b.vy += 0.62;
      b.vx *= 0.992; b.vy *= 0.996; b.x += b.vx; b.y += b.vy; b.a += b.va; b.va *= 0.97;
      if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy *= -0.34; b.vx *= 0.94; b.va += (b.vx / b.r * 57.3 - b.va) * 0.2; }
      if (b.x < b.w * 0.46) { b.x = b.w * 0.46; b.vx = Math.abs(b.vx) * 0.5; } if (b.x > W - b.w * 0.46) { b.x = W - b.w * 0.46; b.vx = -Math.abs(b.vx) * 0.5; }
    }
    for (let k = 0; k < 3; k++) for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i], q = bodies[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, o = p.r + q.r - d;
      if (o <= 0) continue;
      const nx = dx / d, ny = dy / d, t = p.m + q.m, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      p.x -= nx * o * q.m / t; p.y -= ny * o * q.m / t; q.x += nx * o * p.m / t; q.y += ny * o * p.m / t;
      if (v < 0) { const f = -1.3 * v / t; p.vx -= f * q.m * nx; p.vy -= f * q.m * ny; q.vx += f * p.m * nx; q.vy += f * p.m * ny; p.va -= nx * 0.6; q.va += nx * 0.6; }
    }
    for (const b of bodies) { b.y = Math.min(b.y, H - b.r); e += Math.abs(b.vx) + Math.abs(b.vy); }
    return e / bodies.length;
  };
  const loop = () => { if (!running) return; const e = step(); draw(); quiet = e < 0.75 && !grab ? quiet + 1 : 0; if (quiet > 50) { running = false; return; } requestAnimationFrame(loop); };
  const wake = () => { quiet = 0; if (!running && seen) { running = true; requestAnimationFrame(loop); } };
  const start = () => { build(); if (still) { for (let i = 0; i < 900; i++) step(); bodies.forEach((b) => { b.a = clamp(b.a % 360, -30, 30); }); draw(); } else { draw(); wake(); } };
  const at = (e) => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  toys.forEach((el, i) => el.addEventListener('pointerdown', (e) => { if (!bodies[i]) return; e.preventDefault(); el.setPointerCapture(e.pointerId); grab = { b: bodies[i], ...at(e) }; seen = true; wake(); }));
  on('pointermove', (e) => { if (grab) Object.assign(grab, at(e)); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((n) => on(n, () => { grab = null; wake(); }));
  const pitEye = new IntersectionObserver((es) => { const vis = es[0].isIntersecting; if (vis && !seen) { seen = true; Promise.all(toys.map((t) => { t.loading = 'eager'; return t.decode().catch(() => {}); })).then(start); } else if (vis) wake(); else running = false; }, { threshold: 0.35 }); pitEye.observe(pit); eyes.push(pitEye);
  let rw = innerWidth; on('resize', () => { if (seen && innerWidth !== rw) { rw = innerWidth; build(); if (still) start(); else wake(); } });
  draw(); toys.forEach((t) => { if (!bodies.length) t.style.transform = 'translateY(-200vh)'; });
  return () => { ac.abort(); stage?.stop(); eyes.forEach((o) => o.disconnect()); running = false; locked = true; };
};
if (!window.oneFile) window.startPage();
