/* Chahana & Aryan — landing page names grown as blossom + leaves.
   Plain-JS port of the "Flower Type" component (Originkit / Codrops typing-effects tutorial, MIT).
   The names are drawn once into an offscreen canvas; every lit pixel becomes a tiny bloom or leaf (WebGL instancing),
   which open as a wave from left to right. Hovering / touching near the names makes the flowers swell.
   If WebGL or the three.js download fails, the normal HTML names stay visible (see css/effects.css). */
(() => {
'use strict';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* ---------- things you may want to tweak ---------- */
const CFG = {
  text: 'Chahana & Aryan',
  family: 'Suite, "Crimson Text", Garamond, Georgia, serif',   // same font as the rest of the site
  weight: 600,
  bloom: '#D4527D',        // petal colour (soft rose)
  leaf: '#3F8A58',         // leaf colour
  hueSpread: 4,            // 0–20  how far each bloom's hue wanders from the colour above
  opacity: 20,             // 1–20  how solid the flowers are
  bloomSize: 10,           // 1–20
  leafSize: 10,            // 1–20
  leafMix: 5,              // 0–20  share of leaves (5 = about 25%)
  spread: 0,               // 0–20  scatter around the letter edges (low = crisp letters)
  stride: 3,               // 1–6   flower every N pixels of the letters: bigger = fewer, airier flowers
  hover: false,            // true = flowers swell near the pointer
  startDelay: 0.6,         // seconds before the first flower opens
  wave: 1.6,               // seconds the opening takes to travel left -> right
  duration: 1.3,           // seconds one flower takes to open
  hoverRadius: 9,          // 1–20  reach of the pointer
  hoverBoost: 12,          // 1–20  how much flowers swell near the pointer
  padX: 30, padY: 40       // must match the negative inset of .names-fx in css/effects.css
};

const html = document.documentElement;
const box = document.getElementById('namesFx');
const fail = () => html.classList.remove('fx');
if (!box) { fail(); return; }

const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCALE = 0.085, CAM = 35, MAX_PARTICLES = 30000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const S = {
  bloomAlpha: 0.05 + clamp(CFG.opacity, 1, 20) * 0.045,
  leafAlpha: 0.08 + clamp(CFG.opacity, 1, 20) * 0.045,
  hue: clamp(CFG.hueSpread, 0, 20) * 0.01,
  bloomSize: clamp(CFG.bloomSize, 1, 20) / 10,
  leafSize: clamp(CFG.leafSize, 1, 20) / 10,
  leafMix: clamp(CFG.leafMix, 0, 20) * 0.05,
  spread: clamp(CFG.spread, 0, 20) * 0.05,
  hoverRadius: clamp(CFG.hoverRadius, 1, 20) * 0.9,
  hoverBoost: clamp(CFG.hoverBoost, 1, 20) * 0.25
};

(async () => {
  let THREE;
  const safety = setTimeout(fail, 8000);            // never leave the names invisible if something hangs
  try {
    THREE = await import(THREE_URL);
    try { await document.fonts.load(CFG.weight + ' 100px Suite', CFG.text); } catch (e) {}
    start(THREE);
    clearTimeout(safety);
  } catch (err) {
    clearTimeout(safety); fail(); console.warn('Flower names disabled:', err);
  }
})();

function start(THREE) {
  /* ---------- renderer / sprites ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  box.appendChild(cv);

  const scene = new THREE.Scene(), group = new THREE.Group(); scene.add(group);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

  const sprite = draw => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); x.translate(64, 64); draw(x);
    return new THREE.CanvasTexture(c);
  };
  const flowerTex = sprite(x => {                      // five petals, punched centre
    x.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 5; i++) {
      x.save(); x.rotate(i / 5 * Math.PI * 2); x.beginPath();
      x.ellipse(0, -128 * .24, 128 * .15, 128 * .24, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, 128 * .07, 0, Math.PI * 2);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fill();
  });
  const leafTex = sprite(x => {                        // one pointed leaf, tip up
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(0, -128 * .42);
    x.quadraticCurveTo(128 * .3, -128 * .05, 0, 128 * .42); x.quadraticCurveTo(-128 * .3, -128 * .05, 0, -128 * .42); x.fill();
  });
  const geo = new THREE.PlaneGeometry(1.2, 1.2);
  const mats = [
    new THREE.MeshBasicMaterial({ alphaMap: flowerTex, opacity: S.bloomAlpha, depthTest: false, transparent: true }),
    new THREE.MeshBasicMaterial({ alphaMap: leafTex, opacity: S.leafAlpha, depthTest: false, transparent: true })
  ];

  /* ---------- text mask -> particles ---------- */
  const mask = document.createElement('canvas');
  const mctx = mask.getContext('2d', { willReadFrequently: true });
  let W = 0, H = 0, P = [], meshes = [], revealed = rm;

  function build() {
    const r = box.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w < 40 || h < 40 || (Math.abs(w - W) < 3 && Math.abs(h - H) < 3)) return;
    W = w; H = h;
    renderer.setSize(W, H, false);

    // fit the string into the box (minus the padding that leaves room for blooms to spill out)
    mctx.font = CFG.weight + ' 100px ' + CFG.family;
    const measured = mctx.measureText(CFG.text).width || 1;
    const fs = Math.min(100 * (W - 2 * CFG.padX) * 0.97 / measured, (H - 2 * CFG.padY) * 0.78);

    mask.width = W; mask.height = H;
    mctx.font = CFG.weight + ' ' + fs + 'px ' + CFG.family;
    mctx.textAlign = 'center'; mctx.textBaseline = 'middle'; mctx.fillStyle = '#fff';
    mctx.clearRect(0, 0, W, H);
    mctx.fillText(CFG.text, W / 2, H / 2 + fs * 0.04);
    const data = mctx.getImageData(0, 0, W, H).data;

    let lit = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 90) lit++;
    const step = Math.max(CFG.stride, Math.ceil(Math.sqrt(lit / MAX_PARTICLES)));  // thin the grid on very big type

    P = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] <= 90 || P.length >= MAX_PARTICLES) continue;
      const leaf = Math.random() < S.leafMix ? 1 : 0;
      const rot = leaf ? 0.6 * (Math.random() - 0.5) * Math.PI : 0.5 * Math.random() * Math.PI;
      P.push({
        type: leaf, i: 0,
        x: (x - W / 2) * SCALE + (leaf ? 0 : S.spread * (Math.random() - 0.5)),
        y: (H / 2 - y) * SCALE + (leaf ? 0 : S.spread * (Math.random() - 0.5)),
        c: Math.cos(rot), s: Math.sin(rot),
        hue: Math.random() - 0.5,
        // every flower has a visible minimum size so the letters stay solid; only a few open bigger
        max: leaf ? (0.2 + 0.3 * Math.pow(Math.random(), 5)) * S.leafSize : (0.26 + 0.32 * Math.pow(Math.random(), 6)) * S.bloomSize,
        t: revealed ? 1 : 0,
        wait: revealed ? 0 : CFG.startDelay + (x / W) * CFG.wave + Math.random() * 0.4,   // left -> right wave
        j: 0.6 + 0.8 * Math.random(),
        h: 0
      });
    }

    // instanced meshes (0 = blooms, 1 = leaves) + per-instance colour
    meshes.forEach(m => { group.remove(m); m.dispose(); });
    const counts = [0, 0]; P.forEach(p => { p.i = counts[p.type]++; });
    meshes = mats.map((mat, type) => {
      const m = new THREE.InstancedMesh(geo, mat, Math.max(1, counts[type]));
      m.count = counts[type]; m.frustumCulled = false; group.add(m); return m;
    });
    const hsl = [{}, {}]; new THREE.Color(CFG.bloom).getHSL(hsl[0]); new THREE.Color(CFG.leaf).getHSL(hsl[1]);
    const col = new THREE.Color();
    P.forEach(p => {
      const b = hsl[p.type];
      col.setHSL((b.h + p.hue * S.hue + 1) % 1, b.s, b.l);
      meshes[p.type].setColorAt(p.i, col);
    });
    meshes.forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });

    // the frustum IS the box: one CSS pixel = SCALE world units, so type size is never cancelled out
    camera.aspect = W / H;
    camera.position.set(0, 0, CAM); camera.lookAt(0, 0, 0);
    camera.fov = 2 * Math.atan(H * SCALE / 2 / CAM) * 180 / Math.PI;
    camera.far = CAM + 100; camera.updateProjectionMatrix();
    active = true;
    if (rm) { step(0); }
  }

  /* ---------- pointer ---------- */
  let px = 0, py = 0, over = false, active = true;
  const onMove = e => {
    const r = box.getBoundingClientRect();
    over = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20;
    px = (e.clientX - r.left - r.width / 2) * SCALE;
    py = -(e.clientY - r.top - r.height / 2) * SCALE;
    if (over) active = true;
  };
  const onLeave = () => { over = false; };
  if (!rm && CFG.hover) {
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    addEventListener('blur', onLeave);
  }

  /* ---------- animation ---------- */
  const ease = t => Math.sqrt(1 - (1 - t) * (1 - t));    // circOut
  function step(dt) {
    if (!meshes.length || (!active && !over)) return;
    let busy = false;
    const k = 1 - Math.exp(-dt * 7), rad = Math.max(0.001, S.hoverRadius);
    for (let n = 0; n < P.length; n++) {
      const p = P[n];
      if (p.wait > 0) { p.wait -= dt; busy = true; }
      else if (p.t < 1) { p.t += dt / (CFG.duration * p.j); if (p.t > 1) p.t = 1; else busy = true; }

      let target = 0;
      if (over) {
        const dx = p.x - px, dy = p.y - py;
        if (dx < rad && dx > -rad && dy < rad && dy > -rad) {
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / rad);
          target = near * near;                        // squared falloff: no visible edge at the rim
        }
      }
      p.h += (target - p.h) * k;
      if (Math.abs(target - p.h) > 0.002) busy = true; else if (target === 0) p.h = 0;

      const sc = Math.max(0, p.max * ease(p.t) * (1 + S.hoverBoost * p.h));
      const a = meshes[p.type].instanceMatrix.array, o = p.i * 16, c = p.c * sc, s = p.s * sc;
      a[o] = c; a[o + 1] = s; a[o + 2] = 0; a[o + 3] = 0;
      a[o + 4] = -s; a[o + 5] = c; a[o + 6] = 0; a[o + 7] = 0;
      a[o + 8] = 0; a[o + 9] = 0; a[o + 10] = 1; a[o + 11] = 0;
      a[o + 12] = p.x; a[o + 13] = p.y + (p.type ? 0.5 * sc : 0); a[o + 14] = 0; a[o + 15] = 1;   // leaves sprout from their base
    }
    meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    renderer.render(scene, camera);
    active = busy;
    if (!busy) revealed = true;
  }

  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (!visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    step(dt);
  }
  const run = () => { if (!rm && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  build();
  new ResizeObserver(() => { build(); run(); }).observe(box);
  // only animate while the landing page is on screen
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { active = true; run(); } }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  run();
}
})();
