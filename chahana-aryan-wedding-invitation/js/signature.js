/* Chahana & Aryan — handwritten signature at the end of the last page.
   The pen writes the signature once when the last page scrolls into view (pages.js adds .in to #invite);
   Click the signature to write it again.
   Ink colour / speed / slant: the constants below. Glow: css/pages.css (.sign). */
(() => {
'use strict';
/* "#" first (4 pen strokes, drawn in the same hand), then "Arahana" + the underline flourish */
const HASH = [
  "M 70 138 C 66 176 62 222 58 266",
  "M 108 134 C 104 172 100 218 96 262",
  "M 38 184 C 70 178 110 176 140 172",
  "M 34 226 C 66 220 104 218 134 214"
];
const OFF = 120;               // the letters are moved right to make room for the #
const LW = 1140;               // logical canvas width (was 1040)
const WORD = [
  "M 92 232 C 70 236 64 266 90 272 C 125 278 158 222 185 175 C 212 128 236 76 262 56 C 274 49 272 70 266 100 C 254 162 236 232 250 262 C 260 280 284 268 298 248",
  "M 150 197 C 175 186 215 188 258 184",
  "M 298 248 C 310 232 318 205 324 191 C 328 182 336 190 330 201 C 342 196 360 191 366 200 C 364 218 350 246 355 262 C 360 277 378 268 390 250",
  "M 390 250 C 390 250 410 192 442 198",
  "M 442 198 C 428 183 394 204 390 240 C 388 262 394 272 406 271 C 424 268 438 228 446 192 C 440 218 426 250 432 264 C 438 279 456 270 468 250",
  "M 468 250 C 498 222 536 130 536 80 C 536 45 513 62 502 120 C 492 172 488 230 482 271",
  "M 482 271 C 488 236 512 195 531 195 C 548 196 532 236 532 256 C 533 278 554 271 566 250",
  "M 566 250 C 566 250 588 192 620 198",
  "M 620 198 C 606 183 572 204 568 240 C 566 262 572 272 584 271 C 602 268 616 228 624 192 C 618 218 604 250 610 264 C 616 279 634 270 646 250",
  "M 646 250 C 656 235 666 205 672 195 C 672 218 662 250 659 271",
  "M 659 271 C 666 236 686 195 704 195 C 722 196 702 240 704 258 C 706 278 726 270 738 250",
  "M 738 250 C 738 250 760 192 792 198",
  "M 792 198 C 778 183 744 204 740 240 C 738 262 744 272 756 271 C 774 268 788 228 796 192 C 790 218 776 250 782 264 C 788 279 818 272 848 254 C 878 236 912 212 922 208 C 936 205 928 222 905 232",
  "M 905 232 C 800 292 600 335 330 338 C 220 340 105 334 108 319 C 112 303 190 310 300 314 C 500 321 730 312 960 280"
];

const INK = '#f6e3b4';        // warm gold-ivory, shines on the maroon page
const SLANT = 0.28;            // forward lean
const WRITE_TIME = 3100;       // ms to write the whole signature
const START_DELAY = 2200;      // ms after the page arrives, so the welcome text appears first

const canvas = document.getElementById('sigCanvas');
if (!canvas) return;
const ctx = canvas.getContext('2d');

// Turn each path into evenly spaced points with a pen width
const NS = 'http://www.w3.org/2000/svg';
const STROKES = HASH.concat(WORD);
const strokes = STROKES.map((d, n) => {
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', d);
  const len = path.getTotalLength();
  const count = Math.ceil(len / 0.7);
  const flourish = n === STROKES.length - 1;
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const p = path.getPointAtLength(len * i / count);
    pts.push({ x: p.x + (n < HASH.length ? 0 : OFF) + (270 - p.y) * (flourish ? 0 : SLANT), y: p.y });
  }
  pts.forEach((p, i) => {
    const a = pts[Math.max(i - 8, 0)], b = pts[Math.min(i + 8, count)];
    const down = Math.max(0, (b.y - a.y) / (Math.hypot(b.x - a.x, b.y - a.y) || 1));
    p.r = (3 + 4.8 * Math.pow(down, 1.5)) / 2;   // thicker on downstrokes
    if (flourish) {
      const t = i / count;
      p.r = (2.4 + 3.4 * Math.sin(Math.PI * t)) / 2;
      if (t > 0.88) p.r *= 1 - 0.7 * (t - 0.88) / 0.12; // thin tip
    }
  });
  return { pts, len };
});

// The flourish continues from the slanted tail of the last letter
const tail = strokes[strokes.length - 2].pts.at(-1);
const fl = strokes.at(-1).pts;
const dx = tail.x - fl[0].x;
fl.forEach((p, i) => p.x += dx * Math.max(0, 1 - i / (fl.length * 0.3)));

// Longer strokes take longer; the flourish is drawn faster
const weight = strokes.map((s, i) => Math.pow(s.len, 0.85) * (i === strokes.length - 1 ? 0.6 : 1));
const total = weight.reduce((a, b) => a + b, 0);
let clock = 0;
strokes.forEach((s, i) => { s.start = clock; s.dur = WRITE_TIME * weight[i] / total; clock += s.dur; });

function render(time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(canvas.width / LW, 0, 0, canvas.height / 380, 0, 0);
  ctx.fillStyle = INK;
  for (const s of strokes) {
    let t = Math.min(Math.max((time - s.start) / s.dur, 0), 1);
    if (t === 0) continue;
    t = 0.5 * t + 0.5 * t * t * (3 - 2 * t);       // gentle ease, like a hand
    const last = Math.floor(t * (s.pts.length - 1));
    for (let i = 0; i <= last; i++) {
      const p = s.pts[i];
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let begin = 0, running = false, done = false, shown = false;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
  render(done ? WRITE_TIME : shown ? performance.now() - begin : 0);
}
function frame(now) {
  const t = reduced ? WRITE_TIME : now - begin;
  render(t);
  if (t < WRITE_TIME) { requestAnimationFrame(frame); return; }
  running = false; done = true;
}
function play() {
  shown = true; done = false;
  begin = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
}

canvas.addEventListener('click', play);
addEventListener('resize', resize);
resize();

const inv = document.getElementById('invite');
let started = false;
const go = () => { if (!started && inv.classList.contains('in')) { started = true; setTimeout(play, START_DELAY); } };
new MutationObserver(go).observe(inv, { attributes: true, attributeFilter: ['class'] });
go();
})();
