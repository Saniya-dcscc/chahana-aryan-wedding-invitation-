/* Chahana & Aryan — last page (#invite): small red rose petals falling continuously, with tiny gold sparkles.
   Pure 2D canvas, no libraries. Runs only while the page is on screen; "reduce motion" turns it off. */
(() => {
'use strict';
const sec = document.getElementById('invite'), cv = document.getElementById('petals');
if (!sec || !cv) return;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.hidden = true; return; }

/* ---------- things you may want to tweak ---------- */
const OPT = {
  petalSize: [9, 17],        // px, min – max
  petalSpeed: [26, 58],      // px per second falling
  petalsPer: 28,             // one petal per this many px of width (smaller number = more petals)
  sparkSize: [1, 2.6],       // px radius
  sparkSpeed: [8, 30],
  sparksPer: 14,             // one sparkle per this many px of width
  gold: ['#F6DD8A', '#E8C060', '#FFF1B8'],
  reds: [['#D8283F', '#8E0B22'], ['#C21F38', '#7A081C'], ['#E23A4E', '#9C1028'], ['#B3122B', '#6E0618']]
};

const ctx = cv.getContext('2d');
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
let W = 0, H = 0, dpr = 1, petals = [], sparks = [], raf = 0, last = 0, visible = false;

/* ---------- pre-drawn sprites (cheap to stamp thousands of times) ---------- */
function petalSprite([c1, c2]) {
  const c = document.createElement('canvas'); c.width = 48; c.height = 64;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 2, 0, 62); g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.beginPath(); x.moveTo(24, 62);
  x.bezierCurveTo(6, 50, -2, 26, 10, 10); x.bezierCurveTo(16, 2, 21, 4, 24, 9);
  x.bezierCurveTo(27, 4, 32, 2, 38, 10); x.bezierCurveTo(50, 26, 42, 50, 24, 62);
  x.fillStyle = g; x.fill();
  x.strokeStyle = 'rgba(255,200,205,.28)'; x.lineWidth = 1.2;                    // soft vein + sheen
  x.beginPath(); x.moveTo(24, 58); x.quadraticCurveTo(25, 34, 24, 14); x.stroke();
  const h = x.createRadialGradient(17, 20, 1, 17, 20, 18); h.addColorStop(0, 'rgba(255,190,195,.35)'); h.addColorStop(1, 'rgba(255,190,195,0)');
  x.fillStyle = h; x.fill();
  return c;
}
function glowSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff'); g.addColorStop(.25, color); g.addColorStop(.6, color.replace('#', '#') + '55'); g.addColorStop(1, color + '00');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
}
const petalImgs = OPT.reds.map(petalSprite);
const glowImgs = OPT.gold.map(glowSprite);

/* ---------- particles ---------- */
function newPetal(fromTop) {
  const size = rnd(...OPT.petalSize);
  return {
    img: pick(petalImgs), w: size * .75, h: size,
    x: rnd(-20, W + 20), y: fromTop ? rnd(-60, -10) : rnd(-20, H),
    vy: rnd(...OPT.petalSpeed), vx: rnd(-6, 16),
    swayA: rnd(10, 26), swayF: rnd(.6, 1.4), ph: rnd(0, 6.28),
    rot: rnd(0, 6.28), rv: rnd(-1.4, 1.4),
    flip: rnd(0, 6.28), fv: rnd(1.2, 3.2),
    a: rnd(.8, 1)
  };
}
function newSpark(fromTop) {
  return {
    img: pick(glowImgs), r: rnd(...OPT.sparkSize),
    x: rnd(0, W), y: fromTop ? rnd(-30, -5) : rnd(-10, H),
    vy: rnd(...OPT.sparkSpeed), vx: rnd(-5, 5),
    swayA: rnd(4, 12), swayF: rnd(.4, 1), ph: rnd(0, 6.28),
    tw: rnd(1.5, 4), star: Math.random() < .28
  };
}
function fit() {
  const r = sec.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (w === W && h === H) return;
  W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  const np = Math.max(16, Math.min(46, Math.round(W / OPT.petalsPer)));
  const ns = Math.max(28, Math.min(90, Math.round(W / OPT.sparksPer)));
  while (petals.length < np) petals.push(newPetal(false));
  petals.length = np;
  while (sparks.length < ns) sparks.push(newSpark(false));
  sparks.length = ns;
}

function drawStar(x, y, r, a) {                       // four-point glint
  ctx.globalAlpha = a; ctx.fillStyle = '#FFF4C6';
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 2.4); ctx.quadraticCurveTo(x, y, x - r * 2.4, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 2.4); ctx.fill();
}

function frame(now) {
  raf = 0; if (!visible || document.hidden) return;
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)), t = now / 1000; last = now;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  for (const p of petals) {
    p.y += p.vy * dt;
    p.x += (p.vx + Math.sin(t * p.swayF + p.ph) * p.swayA) * dt;
    p.rot += p.rv * dt; p.flip += p.fv * dt;
    if (p.y > H + 24) Object.assign(p, newPetal(true));
    else if (p.x < -40) p.x = W + 30; else if (p.x > W + 40) p.x = -30;
    const f = Math.max(.18, Math.abs(Math.cos(p.flip)));        // tumbling: the petal turns edge-on and back
    ctx.globalAlpha = p.a * (.7 + .3 * f);
    ctx.setTransform(dpr * Math.cos(p.rot), dpr * Math.sin(p.rot), -dpr * Math.sin(p.rot) * f, dpr * Math.cos(p.rot) * f, dpr * p.x, dpr * p.y);
    ctx.drawImage(p.img, -p.w / 2, -p.h / 2, p.w, p.h);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const s of sparks) {
    s.y += s.vy * dt;
    s.x += (s.vx + Math.sin(t * s.swayF + s.ph) * s.swayA) * dt;
    if (s.y > H + 10) Object.assign(s, newSpark(true));
    const a = .3 + .7 * Math.abs(Math.sin(t * s.tw + s.ph));      // twinkle
    ctx.globalAlpha = a;
    ctx.drawImage(s.img, s.x - s.r * 2.2, s.y - s.r * 2.2, s.r * 4.4, s.r * 4.4);
    if (s.star && a > .75) drawStar(s.x, s.y, s.r, a);
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
fit();
new ResizeObserver(() => { fit(); }).observe(sec);
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) run(); }, { threshold: 0 }).observe(sec);
document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) run(); });
})();
