/* Page 2 (curtain -> red card -> 4 cards) and the card viewer. Plays once when the page scrolls into view. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const cl = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
const wait = ms => new Promise(r => setTimeout(r, ms));
const D = [['mehendi','Mehendi','20 February · 4 PM','#cd6a34','#56602f'],['haldi','Haldi','21 February · 1:30 PM','#dd6b86','#e8a62c'],['sangeet','Sangeet','21 February · 7:30 PM','#263250','#9f2445'],['pheras','Pheras','22 February · 4:30 PM onwards','#7c2023','#5b5a31']];
const sec = $('#celebrations'), grid = $('#grid'), gift = $('#gift');
D.forEach(([id, n, d]) => grid.insertAdjacentHTML('beforeend',
  `<button class="ev" type="button"><span class="face"><img src="invitation/img/${id}.jpg" alt="${n} invitation"></span><span class="n">${n}</span><span class="d">${d}</span></button>`));
const evs = [...grid.querySelectorAll('.ev')];

/* ---------- curtain (drawn in code) ---------- */
const cv = $('#curtain'), cx = cv.getContext('2d'); let W, H, started = false;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = sec.clientWidth; H = sec.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d,0,0,d,0,0); }
const LO = [222,170,164], MID = [246,213,207], HI = [255,245,241];
const col = s => { const a = s < .5 ? LO : MID, b = s < .5 ? MID : HI, t = s < .5 ? s * 2 : (s - .5) * 2; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t)))})`; };
const tied = y => { const f = y / H, t = .44; return W * (f < t ? lerp(.2, .075, f / t) : lerp(.075, .25, Math.pow((f - t) / (1 - t), .8))); };
function draw(o, p) {
  cx.clearRect(0, 0, W, H);
  const hv = Math.min(H * .13, 130), fade = 1 - ease(p), N = 60, S = 16;
  cx.globalAlpha = fade;
  for (const side of [0, 1]) {
    const edge = y => lerp(W / 2, tied(y), ease(cl(o * 1.25 - .25 * y / H))) * (1 - ease(p));
    const dep = .3 + .6 * (1 - edge(H / 2) / (W / 2)), X = (e, u) => side ? W - e * u : e * u;
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N + .006;
      cx.beginPath();
      for (let k = 0; k <= S; k++) { const y = H * k / S; cx.lineTo(X(edge(y), u0), y); }
      for (let k = S; k >= 0; k--) { const y = H * k / S; cx.lineTo(X(edge(y), u1), y); }
      cx.fillStyle = col(cl(.62 + .38 * dep * Math.sin(2 * Math.PI * i / 6 + .5 * Math.sin(i * .37)))); cx.fill();
    }
    const g = cx.createLinearGradient(0, H * .75, 0, H);
    g.addColorStop(0, '#fff0'); g.addColorStop(1, '#ffffff66'); cx.fillStyle = g; cx.fillRect(side ? W / 2 : 0, H * .75, W / 2, H * .25);
    const a = cl((o - .55) / .3);
    if (a > 0) {
      const ty = H * .44, tx = X(edge(ty), 1), ox = side ? W : 0;
      cx.save(); cx.globalAlpha = fade * a; cx.strokeStyle = '#f7e9de'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(ox, ty - H * .13); cx.lineTo(tx, ty); cx.stroke();
      cx.fillStyle = '#f7e9de'; cx.strokeStyle = '#d9b9ad'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(tx, ty, 7, 13, 0, 0, 6.3); cx.fill(); cx.stroke();
      cx.fillRect(tx - 2, ty + 12, 4, H * .06); cx.beginPath(); cx.moveTo(tx - 8, ty + H * .06 + 12); cx.lineTo(tx + 8, ty + H * .06 + 12); cx.lineTo(tx + 5, ty + H * .1); cx.lineTo(tx - 5, ty + H * .1); cx.fill(); cx.restore();
    }
  }
  cx.save(); cx.translate(0, -ease(p) * hv * 1.4);
  const n = Math.max(3, Math.round(W / (hv * 3.4))), sw = W / n, yb = v => hv * (.45 + .55 * Math.sin(Math.PI * v)), M = Math.ceil(sw / 5);
  for (let k = 0; k < n; k++) {
    const x0 = k * sw;
    for (let j = 0; j < M; j++) {
      const v0 = j / M, v1 = (j + 1) / M;
      cx.beginPath(); cx.moveTo(x0 + v0 * sw, 0); cx.lineTo(x0 + v1 * sw + 1, 0); cx.lineTo(x0 + v1 * sw + 1, yb(v1)); cx.lineTo(x0 + v0 * sw, yb(v0)); cx.closePath();
      cx.fillStyle = col(cl(.72 + .3 * Math.sin(2 * Math.PI * j / 5) * (.5 + .5 * Math.sin(Math.PI * (v0 + .1))))); cx.fill();
    }
    cx.fillStyle = col(.55); cx.beginPath(); cx.moveTo(x0 - 9, hv * .4); cx.lineTo(x0 + 9, hv * .4); cx.lineTo(x0, hv * 1.08); cx.fill();
    for (let v = 0; v < 1; v += 7 / sw) { cx.beginPath(); cx.arc(x0 + v * sw, yb(v) + 2, 2.7, 0, 6.3); cx.fillStyle = '#fffaf5'; cx.fill(); cx.strokeStyle = '#e2c4bb'; cx.lineWidth = .8; cx.stroke(); }
  }
  cx.restore(); cx.globalAlpha = 1;
}
function playCurtain() {          /* opens and clears in 2 seconds */
  return new Promise(res => {
    let t0, shown = false;
    (function f(now) {
      t0 = t0 || now; const t = now - t0, o = cl((t - 100) / 1150), p = cl((t - 1350) / 650);
      draw(o, p);
      if (o > .4 && !shown) { shown = true; gift.classList.add('on'); }
      p < 1 ? requestAnimationFrame(f) : (cv.hidden = true, res());
    })(performance.now());
  });
}

/* ---------- cards ---------- */
async function showCard(el, first) {
  const face = el.querySelector('.face'), sr = sec.getBoundingClientRect(), r = face.getBoundingClientRect();
  const Ws = sec.clientWidth, Hs = sec.clientHeight, land = Ws > Hs;
  const sw = Math.min(Ws * (land ? .5 : .72), Hs * (land ? .8 : .62) * 1241 / 1754), sh = sw * 1754 / 1241;
  const fl = new Image(); fl.src = el.querySelector('img').src; fl.className = 'fly';   /* full-size copy: always scaled down, never up, so quality stays sharp */
  fl.style.cssText = `width:${sw}px;left:${(Ws - sw) / 2}px;top:${(Hs - sh) / 2}px`; sec.append(fl);
  const dx = (r.left - sr.left + r.width / 2) - Ws / 2, dy = (r.top - sr.top + r.height / 2) - Hs / 2, k = r.width / sw;
  if (first) gift.classList.add('gone');
  await fl.animate([{opacity: 0, transform: 'scale(.6) rotate(-9deg)'}, {opacity: 1, transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'}).finished;
  await wait(2000);               /* each card stays 2 seconds */
  await fl.animate([{transform: 'none'}, {transform: `translate(${dx}px,${dy}px) scale(${k})`}], {duration: 800, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards'}).finished;
  face.style.opacity = 1; fl.remove(); el.classList.add('set');
}
function finish() { sec.classList.add('done'); gift.hidden = true; cv.hidden = true; evs.forEach(e => { e.querySelector('.face').style.opacity = 1; e.classList.add('set'); }); }
async function run() {
  if (started) return; started = true;
  await playCurtain();
  gift.classList.add('untie'); await wait(850);
  gift.classList.add('open'); await wait(600);
  for (let i = 0; i < evs.length; i++) await showCard(evs[i], !i);
  finish();
}
size(); draw(0, 0);
addEventListener('resize', () => { if (!started) { size(); draw(0, 0); } });
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { started = true; finish(); }
else new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); run(); } }, {threshold: .6}).observe(sec);

/* ---------- viewer: click a card -> double doors open ---------- */
const V = $('#v'), big = $('#big'), sheet = $('#sheet'); let cur = 0;
function openV(i) {
  cur = (i + 4) % 4; const c = D[cur];
  big.src = `invitation/img/${c[0]}.jpg`; big.alt = c[1] + ' invitation'; $('#vt').textContent = c[1];
  sheet.querySelectorAll('.door').forEach(d => { d.style.setProperty('--a', c[3]); d.style.setProperty('--b', c[4]); });
  V.hidden = false; document.body.style.overflow = 'hidden'; document.documentElement.style.scrollSnapType = 'none';
  sheet.className = ''; void sheet.offsetWidth; sheet.className = 'opening';
}
const closeV = () => { V.hidden = true; document.body.style.overflow = ''; document.documentElement.style.scrollSnapType = ''; };
evs.forEach((e, i) => e.onclick = () => openV(i));
$('#vc').onclick = closeV; $('#vp').onclick = () => openV(cur - 1); $('#vn').onclick = () => openV(cur + 1);
addEventListener('keydown', e => { if (V.hidden) return; if (e.key === 'Escape') closeV(); if (e.key === 'ArrowRight') openV(cur + 1); if (e.key === 'ArrowLeft') openV(cur - 1); });

/* page 3 text fades in when it scrolls into view */
new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { $('#invite').classList.add('in'); ob.disconnect(); } }, {threshold: .35}).observe($('#invite'));
})();
