/* Рупор у Nativno Lab: модель сделана в Blender, рендер на three.js (MIT). Его можно крутить и подбрасывать. */
import { Scene, PerspectiveCamera, WebGLRenderer, PMREMGenerator, MeshPhysicalMaterial, MeshBasicMaterial, Mesh, Group, PlaneGeometry, SphereGeometry, BackSide, DoubleSide, CustomBlending, OneFactor, ZeroFactor, Box3, NeutralToneMapping, DirectionalLight, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder as Plain } from './node_modules/meshoptimizer/meshopt_decoder_reference.js'; // распаковка на чистом JS: без WebAssembly работает и там, где он запрещён
const NAMES = ['horn'];
// поворот покоя, наклон и размер, чтобы каждый предмет смотрел самым узнаваемым боком
const POSE = { horn: [-.62, .1, 1.12] };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
window.startShow = (box, base) => {
  const cv = box.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let gl;
  try { gl = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return { go() {}, stop() {} }; }
  gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.05;
  const css = (n) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(n); c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return new Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, SRGBColorSpace); };
  const red = css('--color-red'), milk = css('--color-milk'), ice = css('--color-ice'), night = css('--color-night');
  // студия: красная комната и три софтбокса, их и видно в бликах
  const room = new Scene(), lamp = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: c.clone().multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new Mesh(new SphereGeometry(12, 24, 16), new MeshBasicMaterial({ color: red.clone().multiplyScalar(.34), side: BackSide })));
  lamp(5, 7, -6, 4, 4, milk, 5.2); lamp(2.2, 8, 7, 1, 2.5, milk, 3.4); lamp(9, 3, 0, 8, -1, milk, 3.6); lamp(1.1, 6, 3.6, -1, 7, ice, 2.2); lamp(8, 2, 0, -7, 3, red, 1.4); lamp(3, 3, -2.5, -1, 8.5, milk, .55);
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 50), pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(room, .015).texture; pm.dispose();
  const sun = new DirectionalLight(0xffffff, 1.5); sun.position.set(-3, 5, 5); scene.add(sun); cam.position.set(0, .12, 6.1);
  const mat = (o) => new MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1, clearcoatRoughness: .06, roughness: .38, metalness: 0, ...o });
  const M = { milk: mat({ color: milk, roughness: .42, clearcoat: .7, clearcoatRoughness: .18 }), black: mat({ color: night.clone().multiplyScalar(.8), roughness: .22 }), red: mat({ color: red.clone().multiplyScalar(1.05), roughness: .3 }), ice: mat({ color: ice, roughness: .22 }), chrome: mat({ color: new Color(.92, .93, .95), metalness: 1, roughness: .1, clearcoat: 0 }), screen: mat({ color: night.clone().lerp(ice, .05), roughness: .12 }), glass: new MeshPhysicalMaterial({ color: ice, transparent: true, opacity: .13, roughness: .02, depthWrite: false }) };
  const shine = new MeshPhysicalMaterial({ color: 0x000000, roughness: .03, clearcoat: 1, envMapIntensity: 1.5, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, depthWrite: false });
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const g2 = c2.getContext('2d'), gr = g2.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(20,4,2,.62)'); gr.addColorStop(.5, 'rgba(20,4,2,.26)'); gr.addColorStop(1, 'rgba(20,4,2,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  const shade = new Mesh(new PlaneGeometry(2.5, .5), new MeshBasicMaterial({ map: new CanvasTexture(c2), transparent: true, depthWrite: false, toneMapped: false })); shade.position.set(0, -1.02, -.35); scene.add(shade);
  const items = []; let want = 0, was = 0, prog = 0, W = 0, H = 0, raf = 0, last = 0, t = 0, spin = 0, turn = 0, hold = null, mx = 0, my = 0, px = 0, py = 0, ready = false, vis = false, dead = false, hop = 0, hopV = 0;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(Plain);
  Promise.all(['horn.glb'].map((n) => (window.oneFile ? loader.parseAsync(window.oneFile.bytes('assets/models/' + n), '') : loader.loadAsync(base + 'assets/models/' + n)))).then((files) => {
    if (dead) return; const all = {}; files.forEach((f) => f.scene.traverse((o) => { if (NAMES.includes(o.name)) all[o.name] = o; }));
    NAMES.forEach((n, i) => {
      const o = all[n], g = new Group(), inner = new Group(); if (!o) return; const extra = [];
      o.traverse((m) => { if (m.isMesh) { const k = m.material.name; m.material = M[k] || M.milk; if (k === 'glass') { m.renderOrder = 2; extra.push(m); } } });
      extra.forEach((m) => { const s = new Mesh(m.geometry, shine); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); s.renderOrder = 3; m.parent.add(s); });
      inner.add(o); g.add(inner); scene.add(g); const [ry, rx, sc] = POSE[n]; if (n === 'earth') inner.rotation.y = -.55; g.rotation.set(rx, ry, 0); g.scale.setScalar(sc); g.updateMatrixWorld(true); const bb = new Box3().setFromObject(g, true);
      items[i] = { g, inner, pose: POSE[n], name: n, rest: -1 - bb.min.y, wide: (bb.max.x - bb.min.x) / 2.1, on: false, y: 0, vy: 0, r: 0, hit: 0, age: 0, out: 1, dir: 1 }; g.visible = false;
    });
    ready = true; box.classList.add('ready'); if (still) draw(0); else wake();
  }).catch(() => {});
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; const need = 2.62; cam.fov = 2 * Math.atan(need / 2 / 6.1 / Math.min(1, cam.aspect * .98)) * 57.3; cam.updateProjectionMatrix(); };
  const draw = (dt) => {
    size(); t += dt; mx += (px - mx) * .07; my += (py - my) * .07;
    if (!hold) { spin *= Math.exp(-dt * 1.7); turn += spin * dt; turn += (Math.round(turn / 6.2832) * 6.2832 - turn) * (1 - Math.exp(-dt * (Math.abs(spin) > .6 ? 0 : 2.4))); }
    hopV -= 15 * dt; hop += hopV * dt; if (hop < 0) { hop = 0; hopV = hopV < -1.4 ? hopV * -.35 : 0; }
    items.forEach((it, i) => {
      const [ry, rx, sc] = it.pose, live = i === want;
      if (live && !it.on) { it.on = true; it.out = 0; it.dir = i >= was ? 1 : -1; it.y = still ? 0 : 3.1; it.vy = -1.5; it.r = still ? 0 : it.dir * 1.5; it.hit = 0; it.age = 0; }
      if (!live && it.on) { it.on = false; it.out = still ? 1 : 1e-3; it.dir = want >= i ? -1 : 1; }
      if (live) {   // предмет падает, стукается об пол и успокаивается
        it.age += dt; it.vy -= 17 * dt; it.y += it.vy * dt; if (it.y < 0) { it.y = 0; if (it.vy < -1.1) { it.hit = Math.min(1, -it.vy * .13); it.vy *= -.36; } else it.vy = 0; }
        it.hit *= Math.exp(-dt * 11); it.r *= Math.exp(-dt * 3.4);
      } else if (it.out < 1) it.out = Math.min(1, it.out + dt * 2.6);   // прошлый улетает вбок
      const q = it.out * it.out; it.g.visible = live || it.out < 1; if (!it.g.visible) return;
      it.g.scale.set(sc * (1 + it.hit * .09), sc * (1 - it.hit * .13), sc * (1 + it.hit * .09));
      it.g.position.set(q * it.dir * 5.4, it.rest + it.y + hop - it.hit * .1 + q * .7, 0);
      it.g.rotation.set(rx + my * .16, ry + mx * .42 + turn + (prog - .5) * 1.15 + it.r - q * it.dir * 2, -q * it.dir * 1.3);
      if (it.name === 'earth') it.inner.rotation.y = -.55 + .5 * Math.sin(it.age * .35);
    });
    was = want; const a = items[want]; if (a) { const h = clamp01((a.y + Math.max(0, hop)) / 2.4); shade.material.opacity = 1 - h; shade.scale.set(a.wide * (1 - h * .45), 1 - h * .45, 1); }
    gl.render(scene, cam);
  };
  const loop = (ms) => { raf = requestAnimationFrame(loop); const dt = Math.min(.033, (ms - last) / 1000 || .016); last = ms; draw(dt); };
  const wake = () => { if (vis && ready && !raf && !still && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } }, rest = () => { cancelAnimationFrame(raf); raf = 0; };
  const eye = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) wake(); else rest(); }); eye.observe(box);
  const ac = new AbortController(), o = { signal: ac.signal, passive: true };
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (hold) { const d = (e.clientX - hold.x) * .011; turn += d; spin = d * 40; hold.m += Math.abs(e.clientX - hold.x); hold.x = e.clientX; } }, o);
  cv.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, m: 0 }; cv.setPointerCapture(e.pointerId); }, o);
  const up = () => { if (hold && hold.m < 6) { spin = 9; hopV = 4.2; } hold = null; }; cv.addEventListener('pointerup', up, o); cv.addEventListener('pointercancel', () => { hold = null; }, o);
  addEventListener('resize', () => { if (still && ready) draw(0); }, o);
  return { go: (i, p, v) => { prog = p; if (i !== want) want = i; if (v) spin += Math.max(-2, Math.min(2, v * .0012)); if (still && ready) draw(0); }, stop: () => { dead = true; rest(); eye.disconnect(); ac.abort(); gl.dispose(); } };
};
window.dispatchEvent(new Event('show-ready'));
