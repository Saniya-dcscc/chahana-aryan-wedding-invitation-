/* Chahana & Aryan — background video + sound, scratch card, event cards, viewer, countdown */
(() => {
'use strict';
const $ = i => document.getElementById(i);

/* ================= BACKGROUND VIDEO + SOUND ================= */
const video = $('bgVideo'), btn = $('soundBtn');
let userChoseMute = false;
const rm = matchMedia('(prefers-reduced-motion: reduce)');
const play = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
const reflect = () => { const on = !video.muted && video.volume > 0; btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
const setSound = on => { video.muted = !on; video.volume = 1; reflect(); if (video.paused) play(); };
video.muted = true; video.defaultMuted = true;
/* pick the film that fits the screen (portrait crop for phones/tablets held upright, wide for the rest);
   both files share one timeline, so a rotate/resize swaps seamlessly */
const FILM = { land:'assets/video/bg-landscape.mp4', port:'assets/video/bg-portrait.mp4' };
const orient = matchMedia('(orientation: portrait)');
function pickFilm() {
  const want = orient.matches ? FILM.port : FILM.land;
  if (video.getAttribute('src') === want) return;
  const t = video.currentTime || 0;
  video.src = want;
  if (t) video.addEventListener('loadedmetadata', () => { try { video.currentTime = t % (video.duration || 1); } catch (e) {} }, { once:true });
  if (!rm.matches) play();
}
pickFilm();
orient.addEventListener ? orient.addEventListener('change', pickFilm) : orient.addListener(pickFilm);
if (rm.matches) { video.removeAttribute('autoplay'); video.pause(); } else play();
reflect();
btn.addEventListener('click', e => { e.stopPropagation(); const on = video.muted; userChoseMute = !on; setSound(on); });
['pointerdown','keydown','touchend'].forEach(ev => addEventListener(ev, e => {
  if (btn.contains(e.target)) return;
  if (!userChoseMute && video.muted) setSound(true);
}, { once:true, passive:true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && !rm.matches && video.paused) play(); });
video.addEventListener('pause', () => { if (!document.hidden && !rm.matches && !video.ended) setTimeout(() => { if (video.paused) play(); }, 300); });

/* ================= PAGE NAVIGATION ================= */
const landing = $('landing'), events = $('events'), nav = $('nav'), up = $('upBtn');
const go = id => $(id).scrollIntoView({ behavior: rm.matches ? 'auto' : 'smooth', block: 'start' });
$('nextBtn').addEventListener('click', e => { e.preventDefault(); go('invite'); });
up.addEventListener('click', () => go('landing'));
addEventListener('keydown', e => { if ($('viewer').hidden && scrollY < innerHeight * .4 && (e.key === 'Enter' || e.key === 'ArrowDown')) go('invite'); });
function onScroll() {
  const past = scrollY > innerHeight * .6;
  document.body.classList.toggle('on-pink', past);
  up.hidden = !past;
  nav.hidden = !(scrollY + innerHeight * .5 >= events.offsetTop);
}
addEventListener('scroll', onScroll, { passive:true }); addEventListener('resize', onScroll); onScroll();
if (location.hash && $(location.hash.slice(1))) setTimeout(() => $(location.hash.slice(1)).scrollIntoView(), 50);

/* ================= DATA ================= */
const V = 'Ramada Resort, Udaipur, Rajasthan';
const C = [
 {id:'invitation',n:'Invitation',cal:[['Chahana with Aryan – Wedding','20270221/20270223','']]},
 {id:'mehendi',n:'Mehendi',a:'#cd6a34',b:'#56602f',cal:[['Mehendi – Chahana & Aryan','20270220T103000Z/20270220T133000Z','4:00 pm – 7:00 pm (followed by welcome dinner)\nAttire: A Riot of Colours']]},
 {id:'haldi',n:'Haldi',a:'#dd6b86',b:'#e8a62c',cal:[['Haldi – Chahana & Aryan','20270221T080000Z/20270221T110000Z','1:30 pm - 4:30 pm\nAttire: Hello, Yellow!']]},
 {id:'sangeet',n:'Sangeet',a:'#263250',b:'#9f2445',cal:[['Sangeet – Chahana & Aryan','20270221T140000Z/20270221T140000Z','7:30 pm onwards (followed by dinner)\nAttire: Go Big or Go Bling!']]},
 {id:'pheras',n:'Pheras',a:'#7c2023',b:'#5b5a31',cal:[['Pheras – Chahana & Aryan','20270222T110000Z/20270222T140000Z','Baraat 4:30 pm\nJaimala 6:00 pm\nPheras 7:30 pm\nAttire: Tradition in All Its Glory']]}];
let S = { s:false, seen:{} };
try { Object.assign(S, JSON.parse(localStorage.ca || '{}')); } catch (e) {}
const save = () => { try { localStorage.ca = JSON.stringify(S); } catch (e) {} };
const doors = c => `<i class="door l" style="--a:${c.a};--b:${c.b}"></i><i class="door r" style="--a:${c.a};--b:${c.b}"></i>`;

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
  S.s = true; save(); cv.classList.add('done'); $('skip').hidden = true;
  $('hint').textContent = 'Scroll down for the celebrations ↓';
  if (live) { navigator.vibrate && navigator.vibrate(30); }
}
$('skip').onclick = () => reveal(true);

/* ================= EVENT CARDS ================= */
function buildCards() {
  const g = $('cards'); g.innerHTML = '';
  C.slice(1).forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'ev' + (S.seen[c.id] ? ' seen' : '');
    b.style.cssText = `--dx:${i % 2 ? -40 : 40}%;--r:${[-10,8,6,-9][i]}deg;animation-delay:${i * .12}s`;
    b.innerHTML = `<span class="face"><img src="invitation/img/${c.id}.jpg" alt="${c.n} invitation" loading="lazy">${doors(c)}</span><span class="n">${c.n}</span>`;
    b.onclick = () => open(i + 1, b.querySelector('.face'));
    g.append(b);
  });
}
function buildNav() {
  nav.innerHTML = '';
  C.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', c.n);
    const closed = i && !S.seen[c.id];
    b.innerHTML = closed ? `<span class="face">${doors(c)}</span>` : `<img src="invitation/img/${c.id}.jpg" alt="">`;
    if (closed) b.querySelectorAll('.door').forEach(d => { d.style.borderWidth = '2px'; d.style.outline = '0'; });
    b.onclick = () => open(i);
    nav.append(b);
  });
}

/* ================= VIEWER ================= */
let cur = 0, last;
function fit() {
  const s = $('stage'), sh = $('sheet'), w = Math.min(s.clientWidth - 8, (s.clientHeight - 8) * 1241 / 1754);
  const z = sh.classList.contains('zoom'); sh.style.width = (z ? Math.min(w * 2.2, 1241) : w) + 'px'; s.classList.toggle('zoomed', z);
}
function open(i, from) {
  const c = C[i], sh = $('sheet'), first = i && (from || !S.seen[c.id]);
  if ($('viewer').hidden) last = document.activeElement;
  cur = i; $('viewer').hidden = false; document.body.style.overflow = 'hidden'; document.documentElement.style.scrollSnapType = 'none';
  $('title').textContent = c.n; $('big').src = `invitation/img/${c.id}.jpg`; $('big').alt = c.n + ' invitation';
  sh.className = ''; sh.querySelectorAll('.door').forEach(d => { d.style.setProperty('--a', c.a); d.style.setProperty('--b', c.b); });
  void sh.offsetWidth; if (first) sh.className = 'opening'; fit();
  if (from && sh.animate && !rm.matches) {
    const a = from.getBoundingClientRect(), b = sh.getBoundingClientRect();
    sh.animate([{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:550,easing:'cubic-bezier(.3,.7,.2,1)'});
  }
  $('acts').innerHTML = '';
  c.cal.forEach(([t, d, x]) => {
    const a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Add to Google Calendar';
    a.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action:'TEMPLATE',text:t,dates:d,details:x,location:V,ctz:'Asia/Kolkata'});
    $('acts').append(a);
  });
  if (i) { S.seen[c.id] = 1; save(); }
  $('close').focus({ preventScroll:true });
}
function close() {
  $('viewer').hidden = true; document.body.style.overflow = ''; document.documentElement.style.scrollSnapType = '';
  [...$('cards').children].forEach((b, i) => b.classList.toggle('seen', !!S.seen[C[i+1].id]));
  buildNav();
  last && last.isConnected && last.focus({ preventScroll:true });
}
const step = d => open((cur + d + 5) % 5);
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('close').onclick = close;
$('sheet').onclick = () => { $('sheet').classList.toggle('zoom'); $('sheet').classList.remove('opening'); fit(); };
let sx = null, sy;
$('stage').addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive:true });
$('stage').addEventListener('touchend', e => {
  if (sx === null || $('sheet').classList.contains('zoom')) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - sy) * 1.5) step(dx < 0 ? 1 : -1);
}, { passive:true });
addEventListener('keydown', e => { if ($('viewer').hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

/* ================= COUNTDOWN (to 20 Feb 2027, 4:00 pm IST) ================= */
const END = Date.parse('2027-02-20T16:00:00+05:30');
function tick() {
  let s = Math.max(0, Math.floor((END - Date.now()) / 1000));
  $('clock').innerHTML = [['Days',86400],['Hours',3600],['Minutes',60],['Seconds',1]].map(([n, v]) => { const q = Math.floor(s / v); s %= v; return `<span><b>${q}</b><small>${n}</small></span>`; }).join('');
}
tick(); setInterval(tick, 1000);

/* ================= INIT ================= */
let W = innerWidth;
addEventListener('resize', () => { if (!$('viewer').hidden) fit(); if (innerWidth !== W) { W = innerWidth; paint(); } });
buildCards(); buildNav();
if (S.s) { cv.classList.add('done'); $('skip').hidden = true; $('hint').textContent = 'Scroll down for the celebrations ↓'; } else paint();
if (!S.s) addEventListener('load', paint);
})();
