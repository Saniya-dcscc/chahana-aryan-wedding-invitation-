/* Chahana & Aryan — sound, page navigation, scratch card */
(() => {
'use strict';
const $ = i => document.getElementById(i);
const rm = matchMedia('(prefers-reduced-motion: reduce)');
let S = { s:false };
try { Object.assign(S, JSON.parse(localStorage.ca || '{}')); } catch (e) {}
const save = () => { try { localStorage.ca = JSON.stringify(S); } catch (e) {} };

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

/* ================= PAGE NAVIGATION (plain scrolling) ================= */
const up = $('upBtn'), land = $('landing'), pages = [$('celebrations'), $('invite')];
/* Each page slides over the previous one while you scroll. K = how many screens of scrolling one slide takes
   (the CSS gives every page a matching gap). Bigger K = slower, calmer scroll. Keep in sync with --k in css/pages.css */
const K = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 2.4;
const vh = () => land.offsetHeight || innerHeight;
const scrollToPage = n => scrollTo({ top: n * K * vh(), behavior: rm.matches ? 'auto' : 'smooth' });
$('nextBtn').addEventListener('click', e => { e.preventDefault(); scrollToPage(1); });
up.addEventListener('click', () => scrollToPage(0));
let tick = false;
function slide() {
  tick = false; const h = vh(), y = scrollY;
  pages.forEach((el, i) => {
    const T = (i + 1) * K * h;                       // scroll position where this page is fully in place
    const dy = y < T ? ((K - 1) / K) * (y - T) : 0;  // lifts the page in gradually instead of at 1:1 speed
    el.style.transform = dy ? `translate3d(0,${dy.toFixed(1)}px,0)` : '';
  });
  const past = y > K * h * .6; document.body.classList.toggle('on-pink', past); up.hidden = !past;
  document.body.classList.toggle('land-hidden', y >= K * h * .98);
}
function onScroll() { if (!tick) { tick = true; requestAnimationFrame(slide); } }
addEventListener('scroll', onScroll, { passive:true }); addEventListener('resize', onScroll); slide();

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
