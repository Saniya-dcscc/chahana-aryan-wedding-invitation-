/* Chahana & Aryan — landing page names written as ROSE LETTERING (dark stems + crimson roses, buds and leaves).
   Replaces the old blossom-particle names. Plain 2D canvas: no three.js, no downloads.
   The names are drawn once into an offscreen mask; roses are packed along the letters (big roses on thick strokes,
   small ones on thin strokes), leaves and buds sprout from the edges. They open as a wave from left to right.
   Hovering / touching near the names makes the roses zoom a little.
   At sunset the glow comes from css/effects.css (section 3) which reads the scroll-driven --pc value.
   If canvas fails, the normal HTML names stay visible (see css/effects.css). */
(() => {
'use strict';

/* ---------- things you may want to tweak ---------- */
const CFG = {
  text: 'Chahana & Aryan',
  family: 'Suite, "Crimson Text", Garamond, Georgia, serif',   // same font as the rest of the site
  weight: 600,
  thicken: 0.032,      // extra stroke around the letters (em) so thin strokes can carry roses
  stem: '#14301f',     // dark stem colour of the letters
  rose: 1.0,           // overall rose size multiplier
  density: 0.86,       // 0.6–1  spacing between roses (lower = more overlap, higher = dark stems show between)
  leaves: 1.0,         // leaf amount multiplier (0 = none)
  buds: 1.0,           // bud amount multiplier (0 = none)
  animate: false,      // false = names are simply there (no opening wave); true = roses open left -> right
  size: 1,             // overall size of the names (1 = default, 0.8 = smaller, 1.2 = bigger)
  hover: true,         // roses zoom a little near the pointer
  hoverZoom: 0.2,      // 0.2 = up to +20 % bigger right under the pointer
  hoverRadius: 70,     // px reach of the pointer
  startDelay: 0.5,     // seconds before the first rose opens
  wave: 1.9,           // seconds the opening takes to travel left -> right
  duration: 0.9,       // seconds one rose takes to open
  padX: 30, padY: 40   // must match the negative inset of .names-fx in css/effects.css
};

const html = document.documentElement;
const box = document.getElementById('namesFx');
const fail = () => html.classList.remove('fx');
if (!box) { fail(); return; }

const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const safety = setTimeout(fail, 8000);         // never leave the names invisible if something hangs

/* small seeded random so the lettering looks the same on every visit */
let seed = 20270221;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ================= sprites (drawn once) ================= */
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* a rose seen from above: ragged outer petals, rings of rolled petals, a tight spiral heart */
function roseSprite(v) {
  const S = 192, c = mk(S, S), x = c.getContext('2d'), m = S / 2;
  const hue = [348, 345, 351, 342, 355, 338][v % 6];           // crimson -> raspberry
  const lit = [46, 40, 50, 36, 44, 42][v % 6];
  const col = (l, s = 78, a = 1) => `hsla(${hue},${s}%,${clamp(l, 8, 80)}%,${a})`;
  x.translate(m, m);
  // soft contact shadow so every rose reads as a separate object
  x.fillStyle = 'rgba(20,0,8,.55)'; x.beginPath(); x.arc(0, 3, m * .93, 0, 7); x.fill();
  const rings = [
    { n: 7, r: m * .66, w: m * .44, h: m * .40, d: -14 },
    { n: 6, r: m * .50, w: m * .38, h: m * .34, d: -6 },
    { n: 5, r: m * .34, w: m * .31, h: m * .28, d: 0 },
    { n: 4, r: m * .19, w: m * .24, h: m * .22, d: 6 }
  ];
  rings.forEach((R, ri) => {
    const off = rnd() * 6.28;
    for (let k = 0; k < R.n; k++) {
      const a = off + k / R.n * 6.2832 + (rnd() - .5) * .3;
      x.save(); x.rotate(a); x.translate(R.r, 0);
      const g = x.createRadialGradient(-R.w * .45, 0, R.w * .1, 0, 0, R.w * 1.15);
      g.addColorStop(0, col(lit - 18 + R.d - ri * 2, 80));
      g.addColorStop(.55, col(lit + R.d, 76));
      g.addColorStop(1, col(lit + 24 + R.d, 70));
      x.fillStyle = g; x.strokeStyle = col(lit - 30, 85, .85); x.lineWidth = 1.6;
      x.beginPath(); x.ellipse(0, 0, R.w, R.h, 0, 0, 7); x.fill(); x.stroke();
      // silky rim light on the outer edge of the petal
      x.strokeStyle = col(lit + 36, 72, .55); x.lineWidth = 2.2; x.beginPath(); x.arc(0, 0, R.h * .9, -.7, .7); x.stroke();
      x.restore();
    }
  });
  // spiral heart
  x.lineCap = 'round';
  for (let t = 0, i = 0; t < 11; t += .35, i++) {
    const r = 3 + t * 4.2, a = t * 1.15;
    x.strokeStyle = i % 2 ? col(lit + 22, 74, .75) : col(lit - 26, 85, .9); x.lineWidth = 2.4;
    x.beginPath(); x.arc(0, 0, r, a, a + .62); x.stroke();
  }
  x.fillStyle = col(lit - 30, 85, .9); x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill();
  // overall gloss from the top-left
  const gl = x.createRadialGradient(-m * .35, -m * .4, 2, -m * .35, -m * .4, m * .9);
  gl.addColorStop(0, 'rgba(255,200,210,.28)'); gl.addColorStop(1, 'rgba(255,200,210,0)');
  x.fillStyle = gl; x.beginPath(); x.arc(0, 0, m * .95, 0, 7); x.fill();
  return c;
}

/* dark glossy leaf, tip pointing up (-y), base at the sprite's lower centre */
function leafSprite(v) {
  const W = 96, H = 160, c = mk(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, v ? '#2c6b48' : '#357a52'); g.addColorStop(.5, '#17402b'); g.addColorStop(1, '#0a2016');
  x.translate(W / 2, H - 8);
  x.fillStyle = g; x.strokeStyle = 'rgba(4,16,10,.9)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 0);
  x.bezierCurveTo(W * .62, -H * .22, W * .46, -H * .72, 0, -H + 14);
  x.bezierCurveTo(-W * .46, -H * .72, -W * .62, -H * .22, 0, 0); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(150,215,170,.55)'; x.lineWidth = 2;               // midrib + side veins
  x.beginPath(); x.moveTo(0, -2); x.lineTo(0, -H + 22); x.stroke();
  x.lineWidth = 1.2; x.strokeStyle = 'rgba(150,215,170,.32)';
  for (let i = 1; i < 6; i++) { const y = -i * (H - 40) / 6; x.beginPath(); x.moveTo(0, y); x.lineTo(W * .3, y - 16); x.moveTo(0, y); x.lineTo(-W * .3, y - 16); x.stroke(); }
  const hi = x.createLinearGradient(-W * .4, -H * .6, W * .1, -H * .2);
  hi.addColorStop(0, 'rgba(190,255,215,.26)'); hi.addColorStop(1, 'rgba(190,255,215,0)');
  x.fillStyle = hi; x.beginPath(); x.moveTo(0, -4); x.bezierCurveTo(-W * .4, -H * .22, -W * .3, -H * .6, 0, -H + 20); x.fill();
  return c;
}

/* a closed rose bud on a short green cup, pointing up */
function budSprite() {
  const W = 80, H = 112, c = mk(W, H), x = c.getContext('2d');
  x.translate(W / 2, H - 14);
  x.fillStyle = '#1d4d33'; x.strokeStyle = '#0a2016'; x.lineWidth = 1.4;
  [-1, 0, 1].forEach(s => { x.save(); x.rotate(s * .75); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10, -26, 0, -46); x.quadraticCurveTo(-10, -26, 0, 0); x.fill(); x.stroke(); x.restore(); });
  const g = x.createLinearGradient(-20, -70, 20, 0);
  g.addColorStop(0, '#e8527a'); g.addColorStop(.5, '#b8183f'); g.addColorStop(1, '#6d0c26');
  x.fillStyle = g; x.strokeStyle = '#4a0618'; x.lineWidth = 1.8;
  x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(30, -10, 24, -56, 0, -84); x.bezierCurveTo(-24, -56, -30, -10, 0, 0); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(255,170,190,.6)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(-4, -6); x.bezierCurveTo(14, -24, 8, -50, 0, -74); x.stroke();
  x.strokeStyle = 'rgba(70,4,20,.6)'; x.beginPath(); x.moveTo(8, -10); x.bezierCurveTo(-8, -30, -2, -56, 2, -70); x.stroke();
  return c;
}

const ROSES = [0, 1, 2, 3, 4, 5].map(roseSprite);
const LEAVES = [leafSprite(0), leafSprite(1)];
const BUD = budSprite();

/* ================= layout ================= */
const cv = document.createElement('canvas');
cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
const ctx = cv.getContext('2d');
if (!ctx) { clearTimeout(safety); fail(); return; }
box.appendChild(cv);

const mask = mk(2, 2), mctx = mask.getContext('2d', { willReadFrequently: true });
const base = mk(2, 2), bctx = base.getContext('2d');
const instant = rm || !CFG.animate;
let W = 0, H = 0, dpr = 1, items = [], revealed = instant, active = true, pxs = 0, pys = 0, over = false;

function drawText(c, lines, fs, lh, color) {
  c.font = CFG.weight + ' ' + fs + 'px ' + CFG.family;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = fs * CFG.thicken; c.fillStyle = color; c.strokeStyle = color;
  lines.forEach((t, i) => {
    const y = H / 2 + (i - (lines.length - 1) / 2) * lh + fs * 0.04;
    c.strokeText(t, W / 2, y); c.fillText(t, W / 2, y);
  });
}

function build() {
  const r = box.getBoundingClientRect();
  const w = Math.round(r.width), h = Math.round(r.height);
  if (w < 40 || h < 40 || (Math.abs(w - W) < 3 && Math.abs(h - H) < 3)) return;
  W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  mask.width = base.width = W; mask.height = base.height = H;

  // one line on wide screens; "Chahana" over "& Aryan" on narrow portrait screens so the roses stay big enough to see
  const two = W < 620 && H > W * .3;
  const lines = two ? ['Chahana', '& Aryan'] : [CFG.text];
  mctx.font = CFG.weight + ' 100px ' + CFG.family;
  const widest = Math.max(...lines.map(t => mctx.measureText(t).width)) || 1;
  const innerH = H - 2 * CFG.padY;
  let innerW = W - 2 * CFG.padX;
  innerW = (two ? innerW * .74 : innerW < 900 ? innerW * .72 : Math.min(innerW * .5, 700)) * CFG.size;   // names are kept modest in size
  const fs = Math.min(100 * innerW * .98 / (widest + 100 * CFG.thicken), innerH / (lines.length * 1.08) * .86 * (two ? 1.12 : 1.5));
  const lh = fs * 1.02;

  mctx.clearRect(0, 0, W, H); drawText(mctx, lines, fs, lh, '#fff');
  bctx.clearRect(0, 0, W, H); drawText(bctx, lines, fs, lh, CFG.stem);
  const data = mctx.getImageData(0, 0, W, H).data;
  const lit = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) lit[i] = data[i * 4 + 3] > 110 ? 1 : 0;

  // distance to the nearest empty pixel (two-pass chamfer): tells how thick the letter is at every point
  const D = new Float32Array(W * H), INF = 1e5, a = 1, b = 1.4142;
  for (let i = 0; i < W * H; i++) D[i] = lit[i] ? INF : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!D[i]) continue; let d = D[i];
    if (x > 0) d = Math.min(d, D[i - 1] + a);
    if (y > 0) { d = Math.min(d, D[i - W] + a); if (x > 0) d = Math.min(d, D[i - W - 1] + b); if (x < W - 1) d = Math.min(d, D[i - W + 1] + b); }
    D[i] = d;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!D[i]) continue; let d = D[i];
    if (x < W - 1) d = Math.min(d, D[i + 1] + a);
    if (y < H - 1) { d = Math.min(d, D[i + W] + a); if (x < W - 1) d = Math.min(d, D[i + W + 1] + b); if (x > 0) d = Math.min(d, D[i + W - 1] + b); }
    D[i] = d;
  }
  const dt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : D[(y | 0) * W + (x | 0)];

  seed = 20270221; items = [];
  const maxR = fs * .105 * CFG.rose, minR = Math.max(3.2, fs * .026);

  // 1) ROSES — greedy packing, thickest parts first
  const cand = [];
  const stepC = Math.max(1, Math.round(fs / 70));
  for (let y = 0; y < H; y += stepC) for (let x = 0; x < W; x += stepC) { const d = D[y * W + x]; if (d >= 1.6) cand.push([x, y, d]); }
  cand.sort((p, q) => q[2] - p[2]);
  const roses = [];
  const gridS = maxR * 2.2, gw = Math.ceil(W / gridS) + 1, gh = Math.ceil(H / gridS) + 1, grid = Array.from({ length: gw * gh }, () => []);
  const near = (x, y, R) => {
    const gx = (x / gridS) | 0, gy = (y / gridS) | 0;
    for (let j = Math.max(0, gy - 1); j <= Math.min(gh - 1, gy + 1); j++) for (let i = Math.max(0, gx - 1); i <= Math.min(gw - 1, gx + 1); i++)
      for (const o of grid[j * gw + i]) { const dx = o.x - x, dy = o.y - y; if (Math.sqrt(dx * dx + dy * dy) < (o.r + R) * CFG.density) return true; }
    return false;
  };
  for (const [x, y, d] of cand) {
    const R = clamp(d * 1.02 + 1.2, minR, maxR) * (.9 + rnd() * .22);
    if (near(x, y, R)) continue;
    const o = { kind: 0, x, y, r: R, v: (rnd() * 6) | 0, rot: rnd() * 6.283, h: 0, t: revealed ? 1 : 0, wait: 0 };
    roses.push(o); grid[((y / gridS) | 0) * gw + ((x / gridS) | 0)].push(o);
  }

  // 2) LEAVES + BUDS — sprout from the outline, pointing away from the letters
  const leaves = [], buds = [];
  const edge = [];
  for (let y = 1; y < H - 1; y += 2) for (let x = 1; x < W - 1; x += 2) {
    const i = y * W + x; if (!lit[i] || D[i] > 2.4) continue;
    if (lit[i - 1] && lit[i + 1] && lit[i - W] && lit[i + W]) continue;
    edge.push([x, y]);
  }
  const outward = (x, y) => {                                    // direction of falling thickness, i.e. away from the letter
    const gx = dt(x + 3, y) - dt(x - 3, y), gy = dt(x, y + 3) - dt(x, y - 3);
    return Math.atan2(-gy, -gx);
  };
  const lgap = fs * .105 / Math.max(.3, CFG.leaves), bgap = fs * .17 / Math.max(.3, CFG.buds);
  const placed = (arr, x, y, gap) => arr.some(o => Math.abs(o.x - x) < gap && Math.abs(o.y - y) < gap && (o.x - x) ** 2 + (o.y - y) ** 2 < gap * gap);
  const shuffled = edge.slice().sort(() => rnd() - .5);
  if (CFG.leaves > 0) for (const [x, y] of shuffled) {
    if (placed(leaves, x, y, lgap)) continue;
    const ang = outward(x, y) + (rnd() - .5) * 1.1, L = fs * (.085 + rnd() * .07);
    leaves.push({ kind: 1, x, y, ang, len: L, v: rnd() < .5 ? 1 : 0, h: 0, t: revealed ? 1 : 0, wait: 0 });
  }
  if (CFG.buds > 0) for (const [x, y] of shuffled) {
    if (placed(buds, x, y, bgap)) continue;
    const ang = outward(x, y) + (rnd() - .5) * .9, L = fs * (.07 + rnd() * .05);
    buds.push({ kind: 2, x, y, ang, len: L, h: 0, t: revealed ? 1 : 0, wait: 0 });
  }

  // opening wave, left -> right
  [roses, leaves, buds].forEach((arr, k) => arr.forEach(o => {
    o.wait = revealed ? 0 : CFG.startDelay + (o.x / W) * CFG.wave + rnd() * .35 + (k === 1 ? -.15 : k === 2 ? .25 : 0);
    o.j = .75 + rnd() * .5;
  }));
  // draw order: leaves behind, roses sorted top->bottom, buds in front
  roses.sort((p, q) => p.y - q.y);
  items = leaves.concat(roses, buds);
  active = true;
  if (instant) frame(performance.now(), true);
}

/* ================= pointer ================= */
const onMove = e => {
  const r = box.getBoundingClientRect();
  over = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20;
  pxs = e.clientX - r.left; pys = e.clientY - r.top;
  if (over) { active = true; run(); }
};
const onLeave = () => { over = false; active = true; run(); };
if (!rm && CFG.hover) {
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  addEventListener('blur', onLeave);
}

/* ================= animation ================= */
const easeOut = t => { const c = 1.35, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };   // easeOutBack: a gentle bloom overshoot
let raf = 0, last = 0, visible = true, clock = 0;

function frame(now, still) {
  raf = 0; if (!still && (!visible || document.hidden)) return;
  const dt = still ? 0 : Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
  const k = 1 - Math.exp(-dt * 9), rad = CFG.hoverRadius;
  let busy = false;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // dark stems of the letters, uncovered left -> right just ahead of the roses
  if (revealed || still) ctx.drawImage(base, 0, 0, W, H);
  else {
    const rx = (clock - CFG.startDelay + .25) / CFG.wave * W;
    if (rx < W + 40) busy = true;
    if (rx > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.min(W, rx), H); ctx.clip(); ctx.drawImage(base, 0, 0, W, H); ctx.restore(); }
  }

  for (let n = 0; n < items.length; n++) {
    const p = items[n];
    if (p.wait > 0) { p.wait -= dt; busy = true; continue; }
    if (p.t < 1) { p.t = still ? 1 : Math.min(1, p.t + dt / (CFG.duration * p.j)); busy = true; }
    // hover: a little zoom close to the pointer (squared falloff = no visible edge)
    let target = 0;
    if (over) { const dx = p.x - pxs, dy = p.y - pys, d2 = dx * dx + dy * dy; if (d2 < rad * rad) { const q = 1 - Math.sqrt(d2) / rad; target = q * q; } }
    p.h += (target - p.h) * k;
    if (Math.abs(target - p.h) > .003) busy = true; else if (!target) p.h = 0;
    const s = easeOut(p.t) * (1 + CFG.hoverZoom * p.h);
    if (s <= 0.001) continue;
    if (p.kind === 0) {
      const d = p.r * 2 * s * 1.06;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + (1 - Math.min(1, p.t)) * 1.2);
      ctx.drawImage(ROSES[p.v], -d / 2, -d / 2, d, d); ctx.restore();
    } else {
      const spr = p.kind === 1 ? LEAVES[p.v] : BUD, hh = p.len * s, ww = hh * spr.width / spr.height;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang + Math.PI / 2);
      ctx.drawImage(spr, -ww / 2, -hh + hh * .06, ww, hh); ctx.restore();
    }
  }
  active = busy;
  if (!busy) revealed = true;
  if (!still && (busy || over)) raf = requestAnimationFrame(frame);
}
function run() { if (!rm && !raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }

(async () => {
  try {
    try { await document.fonts.load(CFG.weight + ' 100px Suite', CFG.text); } catch (e) {}
    build();
    clearTimeout(safety);
    new ResizeObserver(() => { build(); run(); }).observe(box);
    // only animate while the landing page is on screen
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { active = true; run(); } }).observe(box);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
    run();
  } catch (err) { clearTimeout(safety); fail(); console.warn('Rose names disabled:', err); }
})();
})();
