/* Page 2 — lotus climbers on the left and right edges. Painted in code (no image files).
   The vine grows from the bottom when the page opens, then leaves and lotuses unfold along it.
   Each climber is as wide as the free space beside the cards (minus a small gap). */
(() => {
'use strict';
const sec = document.getElementById('celebrations'), grid = document.getElementById('grid'), V = document.getElementById('v');
if (!sec || !grid) return;
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROW = 2200, BLOOM = 700;            // ms: vine growth, one flower opening

let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- painted sprites (400 x 400) ---------- */
function petal(x, bx, by, ang, len, wid, tone, bend = 0) {
  x.save(); x.translate(bx, by); x.rotate(ang);                 // petal points up (-y)
  const shape = () => {
    x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(-wid * .55, -len * .08, -wid * 1.05 + bend, -len * .55, -wid * .22 + bend, -len * .86);
    x.quadraticCurveTo(-wid * .04 + bend, -len * .93, bend * 1.15, -len);
    x.quadraticCurveTo(wid * .04 + bend, -len * .93, wid * .22 + bend, -len * .86);
    x.bezierCurveTo(wid * 1.05 + bend, -len * .55, wid * .55, -len * .08, 0, 0);
  };
  const g = x.createLinearGradient(0, 0, bend, -len);
  g.addColorStop(0, '#fff6dc'); g.addColorStop(.22, '#fff4f4');
  g.addColorStop(.58, tone ? '#f7bccd' : '#fbd3dd'); g.addColorStop(.84, tone ? '#e9789c' : '#f09ab5'); g.addColorStop(1, '#c73d6d');
  x.shadowColor = 'rgba(120,20,60,.28)'; x.shadowBlur = 9; x.shadowOffsetY = 2;
  shape(); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent';
  x.save(); shape(); x.clip();
  const s = x.createLinearGradient(-wid, 0, wid, 0);              // cupped shading across the petal
  s.addColorStop(0, 'rgba(150,30,80,.30)'); s.addColorStop(.42, 'rgba(255,255,255,.30)'); s.addColorStop(.62, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(150,30,80,.22)');
  x.fillStyle = s; x.fillRect(-wid * 2, -len, wid * 4, len);
  x.lineWidth = .8; x.strokeStyle = 'rgba(182,48,100,.34)';       // veins
  for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(k * 1.2, -4); x.quadraticCurveTo(k * wid * .2 + bend * .4, -len * .55, bend + k * 1.1, -len * .97); x.stroke(); }
  x.restore();
  shape(); x.lineWidth = 1; x.strokeStyle = 'rgba(176,52,98,.45)'; x.stroke();
  x.restore();
}
function lotus() {
  const c = mk(400, 400), x = c.getContext('2d'), bx = 200, by = 292;
  [-1.38, 1.38, -.98, .98].forEach(a => petal(x, bx, by, a, 178, 52, 1, -a * 9));
  [-.58, .58, 0].forEach(a => petal(x, bx, by - 8, a, 214, 54, 1));
  [-.34, .34].forEach(a => petal(x, bx, by - 6, a, 188, 46, 0));
  // seed pod and stamens
  const g = x.createLinearGradient(0, 200, 0, 270); g.addColorStop(0, '#ffe36b'); g.addColorStop(1, '#c68c16');
  x.fillStyle = g; x.beginPath(); x.ellipse(bx, 232, 38, 24, 0, 0, 7); x.fill();
  for (let i = 0; i < 46; i++) {
    const px = bx + rnd(-58, 58), py = rnd(196, 244);
    x.strokeStyle = '#e8a81c'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + (px - bx) * .3, 270); x.quadraticCurveTo(px, 250, px, py); x.stroke();
    x.fillStyle = rnd() > .5 ? '#ffd23f' : '#f2a516'; x.beginPath(); x.ellipse(px, py, 2.4, 4.6, (px - bx) / 90, 0, 7); x.fill();
  }
  [-1.2, 1.2].forEach(a => petal(x, bx, by + 6, a, 146, 50, 0, -a * 14));
  [-.66, .66].forEach(a => petal(x, bx, by + 8, a, 128, 50, 0, a * 8));
  petal(x, bx, by + 12, 0, 104, 54, 0);
  return c;
}
function bud() {
  const c = mk(400, 400), x = c.getContext('2d');
  [-.3, .3].forEach(a => petal(x, 200, 340, a, 236, 66, 1, -a * 80));
  petal(x, 200, 340, 0, 264, 70, 1);
  [-.2, .24].forEach(a => petal(x, 200, 346, a, 168, 54, 0, -a * 60));
  x.fillStyle = '#5d8a45';
  [-.7, 0, .7].forEach(a => { x.save(); x.translate(200, 348); x.rotate(a); x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(-12, -50, 0, -82); x.quadraticCurveTo(12, -50, 17, 0); x.fill(); x.restore(); });
  return c;
}
function pad(dark) {                                   // round lotus leaf, seen at a slant
  const c = mk(400, 400), x = c.getContext('2d');
  x.translate(200, 200); x.scale(1, .76);
  const R = a => 180 * (1 + .035 * Math.sin(a * 9) + .018 * Math.sin(a * 17 + 1));
  const path = () => { x.beginPath(); for (let a = 0; a <= 6.29; a += .04) x.lineTo(Math.cos(a) * R(a), Math.sin(a) * R(a)); x.closePath(); };
  const g = x.createRadialGradient(-30, -40, 10, 0, 0, 190);
  g.addColorStop(0, dark ? '#8fb36a' : '#b4d083'); g.addColorStop(.6, dark ? '#4e7f45' : '#6f9d52'); g.addColorStop(1, dark ? '#2c5634' : '#42713d');
  path(); x.fillStyle = g; x.fill(); x.save(); path(); x.clip();
  x.lineCap = 'round';
  for (let i = 0; i < 17; i++) {
    const a = i / 17 * 6.283 + .15, ex = Math.cos(a) * 185, ey = Math.sin(a) * 185;
    x.strokeStyle = 'rgba(232,245,190,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(ex * .5 + ey * .07, ey * .5 - ex * .07, ex, ey); x.stroke();
    x.lineWidth = 1.2; [-.22, .22].forEach(d => { x.beginPath(); x.moveTo(ex * .52, ey * .52); x.lineTo(Math.cos(a + d) * 180, Math.sin(a + d) * 180); x.stroke(); });
  }
  x.restore(); path(); x.lineWidth = 3; x.strokeStyle = 'rgba(38,76,40,.7)'; x.stroke();
  x.fillStyle = '#cfe09a'; x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill();
  return c;
}
const IMG = { lotus: lotus(), bud: bud(), pad: pad(false), pad2: pad(true) };

/* ---------- layout of one climber (x measured from its screen edge) ---------- */
let dpr = 1;
const phoneMQ = matchMedia('(max-aspect-ratio:1/1)');
function layoutV(cv, i, host, content, o) {
  seed = i ? 9113 : 4271;
  const c = content.getBoundingClientRect(), s = host.getBoundingClientRect();
  const free = i ? s.right - c.right : c.left - s.left;
  // stop a little before the content; on narrow phones let it just tuck behind its edge
  const W = Math.round(Math.max(o.minW, Math.min(free > 90 ? free - 16 : free * .8, o.maxW)));
  const H = host.clientHeight;
  cv.style.width = W + 'px'; cv.width = W * dpr; cv.height = H * dpr;
  const vx = t => W * (.2 + .12 * Math.sin(t * 9.4 + i * 2) + .05 * Math.sin(t * 23 + i));
  const vy = t => H * (1.02 - t * (i ? .9 : .94));
  const size = Math.max(34, Math.min(W * .7, H * .2));
  const items = [];
  const add = (kind, t, off, k, rot) => {
    const w = size * k, ax = vx(t), x = Math.max(w * .3, Math.min(W - w * .5, ax + W * off));
    items.push({ kind, t, ax, ay: vy(t), x, y: vy(t) - size * rnd(0, .2), w, rot, ph: rnd(0, 6.28) });
  };
  const n = Math.max(5, Math.round(H / (size * .95)));
  for (let k = 0; k < n; k++) {
    const t = .04 + .9 * k / (n - 1);
    add(k % 2 ? 'pad' : 'pad2', t, k % 2 ? .22 : -.06, rnd(.7, .98), rnd(-.5, .5));
    if (k % 2 === 0) add('lotus', Math.min(.98, t + .025), rnd(.22, .46), k === 0 ? 1.25 : rnd(.86, 1.08), rnd(-.06, .3));
    else add('bud', Math.min(.98, t + .02), rnd(.28, .5), rnd(.55, .72), rnd(.15, .6));
  }
  add('bud', 1, .04, .6, .12);
  items.sort((a, b) => (a.kind.startsWith('pad') ? 0 : 1) - (b.kind.startsWith('pad') ? 0 : 1));
  return { kind: 'v', cv, x: cv.getContext('2d'), W, vx, vy, items, mirror: i === 1 };
}
/* phones: a border along the top edge too - a vine that carries on from the top of the right edge and hangs its lotuses downwards */
function layoutT(cv, host, o) {
  seed = 5531;
  const L = host.clientWidth, T = o.topH;
  cv.style.width = L + 'px'; cv.style.height = T + 'px'; cv.width = L * dpr; cv.height = T * dpr;
  const vx = t => L * (1 - t);
  const vy = t => T * (.3 + .07 * Math.sin(t * L / 34 + 1));
  const size = Math.max(30, Math.min(T * .92, 58));
  const items = [];
  const add = (kind, t, dx, dy, w, rot) => {
    const ax = vx(t), ay = vy(t);
    items.push({ kind, t, ax, ay, x: Math.max(w * .3, Math.min(L - w * .3, ax + dx)), y: ay + dy, w, rot, ph: rnd(0, 6.28) });
  };
  const n = Math.max(5, Math.round(L / (size * .95)));
  for (let k = 0; k < n; k++) {
    const t = .03 + .94 * k / (n - 1);
    add(k % 2 ? 'pad' : 'pad2', t, rnd(-6, 6), size * rnd(.28, .4), size * rnd(.7, .92), rnd(-.4, .4));
    if (k % 2 === 0) add('lotus', Math.min(.98, t + .03), size * rnd(.2, .5), size * .12, size * rnd(.95, 1.1), Math.PI + rnd(-.18, .18));
    else add('bud', Math.min(.98, t + .03), size * rnd(.2, .5), size * .1, size * rnd(.55, .68), Math.PI + rnd(-.3, .3));
  }
  items.sort((a, b) => (a.kind.startsWith('pad') ? 0 : 1) - (b.kind.startsWith('pad') ? 0 : 1));
  return { kind: 't', cv, x: cv.getContext('2d'), L, T, vx, vy, items };
}

const back = t => { const c = 1.7; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; };
function drawItems(x, items, time, now, line, delay, span) {
  for (const it of items) {
    const u = Math.min(1, (time - delay - it.t * span) / BLOOM);
    if (u <= 0) continue;
    const k = back(u), sway = rm ? 0 : Math.sin(now / 1400 + it.ph) * .035, leaf = it.kind.startsWith('pad');
    const baseY = it.kind === 'lotus' || it.kind === 'bud' ? it.y + (it.w * .3) * (it.rot > 2 ? 0 : 1) * (leaf ? 0 : 1) : it.y;
    x.strokeStyle = '#628b43'; x.lineWidth = line * .5;
    x.beginPath(); x.moveTo(it.ax, it.ay); x.quadraticCurveTo((it.ax + it.x) / 2, it.ay + it.w * .22, it.ax + (it.x - it.ax) * Math.min(1, u * 1.4), it.ay + (baseY - it.ay) * Math.min(1, u * 1.4)); x.stroke();
    x.save(); x.translate(it.x, baseY); x.rotate(it.rot + sway); x.scale(k, k);
    x.globalAlpha = Math.min(1, u * 2);
    x.drawImage(IMG[it.kind], -it.w / 2, -it.w * (leaf ? .5 : it.kind === 'bud' ? .86 : .74), it.w, it.w);
    x.restore();
  }
}
function drawV(S, time, now) {
  const { x, W, vx, vy, items } = S;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S.cv.width, S.cv.height);
  x.setTransform(S.mirror ? -dpr : dpr, 0, 0, dpr, S.mirror ? W * dpr : 0, 0);
  const grown = Math.min(1, time / GROW), line = Math.max(2.2, Math.min(6, W * .03));
  x.lineCap = 'round';
  // two twisting stems + curling tendrils
  [[0, line, '#4f7a3c'], [1, line * .55, '#7fa352']].forEach(([k, lw, col]) => {
    x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
    for (let t = 0; t <= grown + .001; t += .006) x.lineTo(vx(t) + k * Math.sin(t * 46) * line * 1.6, vy(t));
    x.stroke();
  });
  x.strokeStyle = '#7d9f4e'; x.lineWidth = Math.max(1, line * .3);
  for (let t = .09, k = 0; t < grown; t += .11, k++) {
    const dir = k % 2 ? 1 : -.6, r = Math.min(26, W * .13);
    x.beginPath(); x.moveTo(vx(t), vy(t));
    x.bezierCurveTo(vx(t) + dir * r * 2, vy(t) + r * .2, vx(t) + dir * r * 2.3, vy(t) - r * 1.5, vx(t) + dir * r * 1.4, vy(t) - r * 1.2);
    x.bezierCurveTo(vx(t) + dir * r * .9, vy(t) - r, vx(t) + dir * r * 1.3, vy(t) - r * .5, vx(t) + dir * r * 1.55, vy(t) - r * .8); x.stroke();
  }
  drawItems(x, items, time, now, line, 0, GROW);
}
function drawT(S, time, now) {
  const { x, L, T, vx, vy, items } = S;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S.cv.width, S.cv.height);
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const delay = GROW * .85, span = GROW * .8, grown = Math.min(1, Math.max(0, time - delay) / span), line = Math.max(2.2, Math.min(4.5, T * .07));
  x.lineCap = 'round';
  [[0, line, '#4f7a3c'], [1, line * .55, '#7fa352']].forEach(([k, lw, col]) => {
    x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
    for (let t = 0; t <= grown + .001; t += .004) x.lineTo(vx(t), vy(t) + k * Math.sin(t * 46) * line * 1.2);
    x.stroke();
  });
  drawItems(x, items, time, now, line, delay, span);
}

/* ---------- one set of climbers per host (page 2 and the big card viewer) ----------
   desktop / tablet landscape: left + right edges (unchanged). Phones (upright): right edge + top edge only. */
function mount(host, getContent, o, watch) {
  const cv = { l: host.querySelector('canvas.lotus.l'), r: host.querySelector('canvas.lotus.r'), t: host.querySelector('canvas.lotus.t') };
  let sides = [], raf = 0, start = 0, shown = false;
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const phone = phoneMQ.matches, c = getContent(); sides = [];
    if (cv.l) { cv.l.style.display = phone ? 'none' : ''; if (!phone) sides.push(layoutV(cv.l, 0, host, c, o)); }
    if (cv.r) sides.push(layoutV(cv.r, 1, host, c, o));
    if (cv.t) { cv.t.style.display = phone ? 'block' : ''; if (phone) sides.push(layoutT(cv.t, host, o)); }
  }
  function frame(now) {
    raf = 0; if (!shown) return;
    const time = rm ? 1e6 : Math.max(0, now - start);
    sides.forEach(s => (s.kind === 't' ? drawT : drawV)(s, time, now));
    if (!rm && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function check() {
    const on = watch();
    if (on && !shown) { shown = true; build(); start = performance.now(); run(); }
    else if (on && shown) { build(); run(); }                    // size of the content changed
    else if (!on && shown) { shown = false; cancelAnimationFrame(raf); raf = 0; }   // leaving: keep the picture while the page slides away
  }
  new MutationObserver(check).observe(host, { attributes: true, attributeFilter: ['class', 'hidden'] });
  addEventListener('resize', () => { if (shown) { build(); run(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && shown) run(); });
  check();
}
mount(sec, () => grid, { minW: 30, maxW: 340, topH: 56 }, () => sec.classList.contains('open') && sec.classList.contains('show'));
if (V) mount(V, () => V.querySelector('.pair'), { minW: 34, maxW: 260, topH: 40 }, () => !V.hidden);
})();
