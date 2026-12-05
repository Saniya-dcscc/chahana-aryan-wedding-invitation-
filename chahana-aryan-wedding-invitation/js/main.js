/* Chahana & Aryan — sound, page navigation, scratch card */
(() => {
'use strict';
const $ = i => document.getElementById(i);
const rm = matchMedia('(prefers-reduced-motion: reduce)');
let S = { s:false };
/* the scratch card is NOT remembered: every visit starts with the maroon box to scratch (an old saved state is cleared) */
try { localStorage.removeItem('ca'); } catch (e) {}
const save = () => {};

/* ================= AMBIENT SOUND ================= */
const btn = $('soundBtn');
const audio = new Audio('assets/audio/ambience.m4a'); audio.loop = true; audio.preload = 'auto'; audio.volume = .85;
let userChoseMute = false, wasOn = false;
const reflect = () => { const on = !audio.paused; btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
const setSound = on => { if (on) { const p = audio.play(); if (p && p.then) p.then(reflect, reflect); } else audio.pause(); reflect(); };
reflect(); audio.play().then(reflect, () => {});   // starts at once if the browser allows, otherwise on the first tap/click/key
btn.addEventListener('click', e => { e.stopPropagation(); const on = audio.paused; userChoseMute = !on; setSound(on); });
['pointerdown','mousedown','click','keydown','touchend'].forEach(ev => addEventListener(ev, e => {
  if (btn.contains(e.target)) return;
  if (!userChoseMute && audio.paused) setSound(true);
}, { passive:true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { wasOn = !audio.paused; audio.pause(); } else if (wasOn) { wasOn = false; setSound(true); } reflect(); });

/* ================= LANDING SCENE: fit the artwork to any screen =================
   Wide screens show the whole lake; on tall phone screens the view zooms out so the whole mandap stays in frame. */
const sceneEl = $('scene'), layers = sceneEl.querySelectorAll('svg');
let fitW = 0, fitH = 0;
function fitScene() {
  const r = sceneEl.getBoundingClientRect(), a = r.width / Math.max(1, r.height);
  /* phones: the URL bar sliding in/out changes the height a little - ignore that, so the scene never jumps */
  if (fitW && Math.abs(r.width - fitW) < 2 && Math.abs(r.height - fitH) < 160) return;
  fitW = r.width; fitH = r.height;
  let vb = '0 0 1440 860';
  if (a < 1) { const w = a < .7 ? 600 : 780, h = w / a; vb = `${720 - w / 2} ${860 - h} ${w} ${h}`; }
  layers.forEach(s => s.setAttribute('viewBox', vb));
}
fitScene(); addEventListener('resize', fitScene);

/* ================= PAGE NAVIGATION: one swipe / wheel turn / key press = one step =================
   0 landing (day) -> 1 landing (night) -> 2 celebrations -> 3 invitation. Going back runs in reverse.
   Input is ignored while a step is playing, so one long swipe can never skip a page. */
const SUNSET_MS = 1800;      // day -> night
const SUNRISE_MS = 1200;     // night -> day
const SLIDE_MS = 800;        // page change (keep in sync with css/pages.css)
const CELE_MIN_MS = 3000;    // curtain + cards on page 2 must finish before page 3 can open
const up = $('upBtn'), land = $('landing'), cele = $('celebrations'), inv = $('invite'), scroller = $('inviteScroll');
let step = 0, p = 0, busyUntil = 0, tween = 0, hideTimer = 0;

function sun(to, ms) {
  cancelAnimationFrame(tween);
  const from = p, t0 = performance.now(), d = rm.matches ? 0 : ms * Math.abs(to - from);
  if (d) land.classList.add('tweening');
  (function f(now) {
    const t = d ? Math.min(1, Math.max(0, (now - t0) / d)) : 1;
    p = from + (to - from) * (t * t * (3 - 2 * t));
    land.style.setProperty('--p', p.toFixed(4));
    if (t < 1) tween = requestAnimationFrame(f); else land.classList.remove('tweening');
  })(t0);
}
function go(n) {
  n = Math.max(0, Math.min(3, n));
  if (n === step) return;
  const prev = step; step = n;
  const night = n > 0 ? 1 : 0;
  land.classList.toggle('night', !!night);
  let ms = SLIDE_MS;
  if (n < 2 && prev < 2) { ms = night ? SUNSET_MS : SUNRISE_MS; sun(night, ms); }
  else sun(night, 0);
  busyUntil = performance.now() + (rm.matches ? 250 : ms);
  cele.classList.toggle('open', n >= 2);
  inv.classList.toggle('open', n >= 3);
  if (n === 3 && prev < 3) scroller.scrollTop = 0;
  document.body.classList.toggle('on-pink', n === 2);
  up.hidden = n === 0;
  clearTimeout(hideTimer); land.classList.remove('gone');
  if (n >= 2) hideTimer = setTimeout(() => land.classList.add('gone'), SLIDE_MS + 50);
  if (n === 2 && prev < 2) busyUntil = performance.now() + (cele.classList.contains('done') || rm.matches ? SLIDE_MS : CELE_MIN_MS);
}
const ready = dir => performance.now() >= busyUntil && (dir < 0 || step !== 2 || cele.classList.contains('done'));
const turn = dir => { if (ready(dir)) go(step + dir); };
const blocked = el => !$('v').hidden || (el.closest && el.closest('#scratch'));

/* touch: one finger movement = at most one step */
let t0 = null;
addEventListener('touchstart', e => {
  t0 = e.touches.length === 1 && !blocked(e.target)
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY, top: scroller.scrollTop, ok: ready(1), back: ready(-1) } : null;
}, { passive: true });
addEventListener('touchmove', e => {
  if (!t0 || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - t0.x, dy = e.touches[0].clientY - t0.y;
  if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(dx)) return;
  const dir = dy < 0 ? 1 : -1, s = t0; t0 = null;
  if (step === 3 && (dir > 0 || s.top > 1)) return;          // reading page 3, not leaving it
  if (dir > 0 ? s.ok : s.back) turn(dir);                    // a swipe begun during an animation does not count
}, { passive: true });
addEventListener('touchend', () => { t0 = null; }, { passive: true });

/* wheel / trackpad: a new step needs a short pause first, so inertia is not counted twice */
let lastWheel = 0, used = false;
addEventListener('wheel', e => {
  if (e.ctrlKey || blocked(e.target)) return;
  const now = performance.now(); if (now - lastWheel > 220) used = false; lastWheel = now;
  const dir = e.deltaY > 0 ? 1 : -1;
  if (step === 3 && (dir > 0 || scroller.scrollTop > 1)) { used = true; return; }
  e.preventDefault();
  if (used || Math.abs(e.deltaY) < 4) return;
  used = true; turn(dir);
}, { passive: false });

addEventListener('keydown', e => {
  if (!$('v').hidden || e.repeat) return;
  if (e.target.closest && e.target.closest('button,a') && (e.key === ' ' || e.key === 'Enter')) return;
  const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
  if (!dir || (step === 3 && (dir > 0 || scroller.scrollTop > 1))) return;
  e.preventDefault(); turn(dir);
});
$('nextBtn').addEventListener('click', e => { e.preventDefault(); turn(1); });
up.addEventListener('click', () => go(0));
const fromHash = { '#celebrations': 2, '#invite': 3 }[location.hash];
if (fromHash) go(fromHash);

/* ================= SCRATCH CARD (optional — the page scrolls whether or not it is scratched) ================= */
const cv = $('scratch'), cx = cv.getContext('2d'); let down = null, moves = 0;
function paint() {
  if (S.s) return;
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  cv.width = r.width * d; cv.height = r.height * d; cx.setTransform(d,0,0,d,0,0);
  const w = r.width, h = r.height;
  cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#741e21'; cx.fillRect(0,0,w,h);
  cx.strokeStyle = '#c79a55'; cx.lineWidth = .7;
  for (let x = -h; x < w + h; x += 16) { cx.beginPath(); cx.moveTo(x,0); cx.lineTo(x+h,h); cx.moveTo(x,0); cx.lineTo(x-h,h); cx.stroke(); }
  cx.lineWidth = 1.5; cx.strokeRect(5,5,w-10,h-10); cx.strokeRect(9,9,w-18,h-18);
}
function rub(e) {
  const r = cv.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top];
  cx.globalCompositeOperation = 'destination-out'; cx.lineCap = 'round'; cx.lineWidth = Math.max(28, r.width * .2);
  cx.beginPath(); cx.moveTo(...(down || p)); cx.lineTo(p[0] + .1, p[1]); cx.stroke(); down = p;
  if (++moves % 6 === 0) check();
}
function check() {
  const d = cx.getImageData(0,0,cv.width,cv.height).data; let c = 0, t = 0;
  for (let i = 3; i < d.length; i += 64) { t++; if (d[i] < 50) c++; }
  if (c / t > .5) reveal(true);
}
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); down = null; rub(e); };
cv.onpointermove = e => { if (cv.hasPointerCapture(e.pointerId)) rub(e); };
cv.onpointerup = cv.onpointercancel = () => { down = null; if (!S.s) check(); };
function reveal(live) {
  S.s = true; save(); cv.classList.add('done'); $('hint').textContent = 'With love, Chahana & Aryan';
  if (live) { navigator.vibrate && navigator.vibrate(30); }
}


let W = innerWidth;
addEventListener('resize', () => { if (innerWidth !== W) { W = innerWidth; paint(); } });
if (S.s) { cv.classList.add('done'); $('hint').textContent = 'With love, Chahana & Aryan'; } else { paint(); addEventListener('load', paint); }
})();
