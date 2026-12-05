/* Celebrations page: curtain (canvas) -> red card unribbons -> 4 cards show 4s each -> settle 2x2 -> tap to open */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const cl = v => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
const wait = ms => new Promise(r => setTimeout(r, ms));
const D = [['mehendi','Mehendi','20 February · 4 PM'],['haldi','Haldi','21 February · 1:30 PM'],['sangeet','Sangeet','21 February · 7:30 PM'],['pheras','Pheras','22 February · 4:30 PM onwards']];
const grid = $('#grid'), gift = $('#gift');
D.forEach(([id, n, d], i) => grid.insertAdjacentHTML('beforeend',
  `<button class="ev" type="button" data-i="${i}"><span class="face"><img src="invitation/img/${id}.jpg" alt="${n} invitation"></span><span class="n">${n}</span><span class="d">${d}</span></button>`));
const evs = [...grid.children];

/* ---------- curtain ---------- */
const cv = $('#curtain'), cx = cv.getContext('2d'); let W, H;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d,0,0,d,0,0); }
const LO = [222,170,164], MID = [246,213,207], HI = [255,245,241];
const col = s => { const a = s < .5 ? LO : MID, b = s < .5 ? MID : HI, t = s < .5 ? s * 2 : (s - .5) * 2; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t)))})`; };
const tied = y => { const f = y / H, t = .44; return W * (f < t ? lerp(.2, .075, f / t) : lerp(.075, .25, Math.pow((f - t) / (1 - t), .8))); }; /* inner edge when tied back */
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
    const g = cx.createLinearGradient(0, H * .75, 0, H);   /* soft light at the foot, like the reference */
    g.addColorStop(0, '#fff0'); g.addColorStop(1, '#ffffff66'); cx.fillStyle = g; cx.fillRect(side ? W / 2 : 0, H * .75, W / 2, H * .25);
    const a = cl((o - .55) / .3);                           /* tie-back cord + tassel */
    if (a > 0) {
      const ty = H * .44, tx = X(edge(ty), 1), ox = side ? W : 0;
      cx.save(); cx.globalAlpha = fade * a; cx.strokeStyle = '#f7e9de'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(ox, ty - H * .13); cx.lineTo(tx, ty); cx.stroke();
      cx.fillStyle = '#f7e9de'; cx.strokeStyle = '#d9b9ad'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(tx, ty, 7, 13, 0, 0, 6.3); cx.fill(); cx.stroke();
      cx.fillRect(tx - 2, ty + 12, 4, H * .06); cx.beginPath(); cx.moveTo(tx - 8, ty + H * .06 + 12); cx.lineTo(tx + 8, ty + H * .06 + 12); cx.lineTo(tx + 5, ty + H * .1); cx.lineTo(tx - 5, ty + H * .1); cx.fill(); cx.restore();
    }
  }
  /* swag valance with pearl trim */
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
function playCurtain() {
  return new Promise(res => {
    size(); let t0, shown = false;
    (function f(now) {
      t0 = t0 || now; const t = now - t0, o = cl((t - 600) / 2600), p = cl((t - 3900) / 1500);
      draw(o, p);
      if (o > .5 && !shown) { shown = true; gift.classList.add('on'); }
      p < 1 ? requestAnimationFrame(f) : (cv.hidden = true, res());
    })(performance.now());
  });
}

/* ---------- card sequence ---------- */
const slot = el => el.querySelector('.face');
async function showCard(el, first) {
  const f = slot(el), r = f.getBoundingClientRect();
  const sw = Math.min(innerWidth * .62, innerHeight * .64 * 1241 / 1754), s = sw / r.width;
  const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight * .52 - (r.top + r.height / 2);
  const at = `translate(${dx}px,${dy}px) scale(${s})`;
  el.style.position = 'relative'; el.style.zIndex = 6;
  if (first) gift.classList.add('gone');
  await f.animate([{opacity: 0, transform: `translate(${dx}px,${dy}px) scale(${s * .55}) rotate(-9deg)`}, {opacity: 1, transform: at}],
    {duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'}).finished;
  await wait(4000);                                           /* stays on screen for 4 seconds */
  await f.animate([{transform: at}, {transform: 'none'}], {duration: 1200, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards'}).finished;
  f.getAnimations().forEach(a => a.cancel()); f.style.opacity = 1; el.style.zIndex = ''; el.classList.add('set');
}
const finish = () => { document.body.classList.add('done'); gift.hidden = true; cv.hidden = true; evs.forEach(e => { slot(e).style.opacity = 1; e.classList.add('set'); }); };
async function run() {
  await playCurtain();
  await wait(600); gift.classList.add('untie');               /* ribbon unties */
  await wait(1400); gift.classList.add('open');               /* card opens */
  await wait(700);
  for (let i = 0; i < evs.length; i++) await showCard(evs[i], !i);
  finish();
}

/* ---------- viewer ---------- */
const V = $('#v'), big = $('#big'); let cur = 0;
function openV(i) {
  cur = (i + 4) % 4; big.src = `invitation/img/${D[cur][0]}.jpg`; big.alt = D[cur][1] + ' invitation'; $('#vt').textContent = D[cur][1]; V.hidden = false;
  big.animate([{opacity: 0, transform: 'scale(.88)'}, {opacity: 1, transform: 'none'}], {duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)'});
}
evs.forEach((e, i) => e.onclick = () => openV(i));
$('#vc').onclick = () => V.hidden = true; $('#vp').onclick = () => openV(cur - 1); $('#vn').onclick = () => openV(cur + 1);
addEventListener('keydown', e => { if (V.hidden) return; if (e.key === 'Escape') V.hidden = true; if (e.key === 'ArrowRight') openV(cur + 1); if (e.key === 'ArrowLeft') openV(cur - 1); });
addEventListener('resize', () => { if (!cv.hidden) size(); });

/* once settled, scrolling / swiping down opens the invitation page */
const nextPage = () => { if (document.body.classList.contains('done') && V.hidden) location.href = 'invite.html'; };
let _ty = null;
addEventListener('wheel', e => { if (e.deltaY > 20) nextPage(); }, { passive:true });
addEventListener('touchstart', e => { _ty = e.touches[0].clientY; }, { passive:true });
addEventListener('touchend', e => { if (_ty !== null && _ty - e.changedTouches[0].clientY > 60) nextPage(); _ty = null; }, { passive:true });
$('#skip').onclick = () => location.search = '?skip';
if (/skip/.test(location.search) || matchMedia('(prefers-reduced-motion:reduce)').matches) finish();
else (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
})();
