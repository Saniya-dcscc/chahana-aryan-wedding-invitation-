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

/* ================= LANDING VIDEO (phone/portrait file vs desktop/landscape file) ================= */
const hv = $('heroVideo'), portrait = matchMedia('(max-aspect-ratio: 1/1)');
let vidKind = '';
function pickVideo() {
  const kind = portrait.matches ? 'mobile' : 'desktop';
  if (kind === vidKind) return; vidKind = kind;
  hv.src = `assets/video/landing-${kind}.mp4`; hv.load();
  const go = hv.play(); if (go && go.catch) go.catch(() => {});
}
pickVideo(); portrait.addEventListener ? portrait.addEventListener('change', pickVideo) : portrait.addListener(pickVideo);
if (rm.matches) hv.removeAttribute('autoplay');                       // reduced motion: poster only
['touchstart','pointerdown','click'].forEach(ev => addEventListener(ev, () => { if (hv.paused && !hv.ended && !rm.matches && !document.body.classList.contains('land-hidden')) hv.play().catch(() => {}); }, { passive:true, once:false }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && !hv.ended && !rm.matches) hv.play().catch(() => {}); });

/* ================= PAGE NAVIGATION (plain scrolling) ================= */
const up = $('upBtn'), land = $('landing'), pages = [$('celebrations'), $('invite')];
/* Each page slides over the previous one while you scroll. K = how many screens of scrolling one slide takes
   (the CSS gives every page a matching gap). Bigger K = slower, calmer scroll. Keep in sync with --k in css/pages.css */
const K = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 2.4;
const vh = () => land.offsetHeight || innerHeight;
/* --- calm scrolling (mouse wheel / trackpad on desktop, and the arrow buttons) ---
   The wheel is eased and slowed down; buttons glide for a fixed, slow time instead of the browser's quick jump. Touch stays native. */
const root = document.documentElement, maxY = () => Math.max(0, root.scrollHeight - innerHeight);
const to = y => scrollTo({ top: y, behavior: 'instant' });
let cur = scrollY, target = scrollY, raf = 0, anim = null;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function run() {
  if (anim) {                                           // button glide
    const t = Math.min(1, (performance.now() - anim.t0) / anim.d); cur = target = anim.a + (anim.b - anim.a) * ease(t); to(cur);
    if (t < 1) { raf = requestAnimationFrame(run); return; } anim = null; raf = 0; return;
  }
  cur += (target - cur) * .085; if (Math.abs(target - cur) < .4) cur = target; to(cur);
  raf = cur === target ? 0 : requestAnimationFrame(run);
}
const glide = y => {
  y = Math.max(0, Math.min(maxY(), y));
  if (rm.matches) { cur = target = y; to(y); return; }
  anim = { a: scrollY, b: y, t0: performance.now(), d: Math.min(3200, 1100 + Math.abs(y - scrollY) / vh() * 520) };
  if (!raf) raf = requestAnimationFrame(run);
};
if (!rm.matches && matchMedia('(pointer:fine)').matches) {
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || !$('v').hidden) return;
    e.preventDefault(); anim = null;
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    target = Math.max(0, Math.min(maxY(), (raf ? target : scrollY) + Math.max(-110, Math.min(110, dy)) * .7));
    if (!raf) { cur = scrollY; raf = requestAnimationFrame(run); }
  }, { passive: false });
}
addEventListener('scroll', () => { if (!raf) cur = target = scrollY; }, { passive: true });   // keyboard / scrollbar / touch keep us in sync
const scrollToPage = n => glide(n * K * vh());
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
  const hid = y >= K * h * .98; document.body.classList.toggle('land-hidden', hid);
  if (hid) { if (!hv.paused) hv.pause(); } else if (hv.paused && !hv.ended && !rm.matches && !document.hidden) hv.play().catch(() => {});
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
