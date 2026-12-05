/* Chahana & Aryan — landing scene (all motion here is code)
   1. WebGL: photo plate + wind through the drapes, twinkling fairy lights, slow camera drift, warm grade, film grain
   2. Canvas 2D: falling petals (3 depth layers) + drifting gold light motes
   Falls back gracefully: no WebGL -> the plate stays as a still; reduced-motion -> one still frame, no particles */
(() => {
'use strict';
const $ = i => document.getElementById(i);
const scene = $('scene'), glc = $('glCanvas'), fxc = $('fxCanvas'), land = $('landing');
if (!scene || !glc || !fxc) return;
const rm = matchMedia('(prefers-reduced-motion: reduce)');
let IMG_W = 3072, IMG_H = 1728;
const FOCUS = [0.51, 0.45];       // where the couple sits in the plate
let W = 1, H = 1, S = 1, t0 = performance.now(), visible = true, running = false;
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

/* ---------- WebGL plate ---------- */
const gl = glc.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let prog, U = {}, texReady = false;
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
varying vec2 v; uniform sampler2D tex; uniform vec2 res,texel,focus,ptr; uniform float imgA,t,zoom,fade;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec2 s=vec2(v.x,1.-v.y);
  float sa=res.x/res.y;
  vec2 vis=sa>imgA?vec2(1.,imgA/sa):vec2(sa/imgA,1.);          // cover-fit: share of the plate that is visible
  vec2 hv=.5*vis/zoom;
  vec2 c=clamp(focus+ptr*.010,hv,1.-hv);                        // camera centre (never leaves the plate)
  vec2 uv=c+(s-.5)*vis/zoom;
  // wind: only the drapes (outer sides, upper body) move; the couple stays calm
  float side=smoothstep(.09,.34,abs(uv.x-.5)), top=1.-smoothstep(.55,.95,uv.y);
  float m=side*top;
  float w=sin(uv.y*11.+t*1.15+uv.x*4.)*.55+sin(uv.y*23.-t*1.7+uv.x*2.)*.25;
  uv.x+=m*w*.0036; uv.y+=m*sin(uv.x*9.+t*.9)*.0014;
  vec3 col=texture2D(tex,uv).rgb;
  vec3 blur=(texture2D(tex,uv+vec2(texel.x,0.)*1.6).rgb+texture2D(tex,uv-vec2(texel.x,0.)*1.6).rgb+texture2D(tex,uv+vec2(0.,texel.y)*1.6).rgb+texture2D(tex,uv-vec2(0.,texel.y)*1.6).rgb)*.25;
  col+=(col-blur)*.8;                                          // sharpen: keeps faces & fabric crisp
  // fairy lights: isolate small bright points (local contrast) and let each one twinkle on its own clock
  float lavg=(lum(texture2D(tex,uv+vec2(texel.x*3.,0.)).rgb)+lum(texture2D(tex,uv-vec2(texel.x*3.,0.)).rgb)+lum(texture2D(tex,uv+vec2(0.,texel.y*3.)).rgb)+lum(texture2D(tex,uv-vec2(0.,texel.y*3.)).rgb))*.25;
  float spark=smoothstep(.07,.26,lum(col)-lavg);
  float r=h(floor(uv*vec2(420.,236.)));
  float tw=.5+.5*sin(t*(1.4+r*2.8)+r*60.);
  col+=spark*(.10+.42*tw)*vec3(1.,.80,.50);
  col*=1.+.022*sin(t*.55);                                      // the warm glow breathes
  col=mix(col,col*col*(3.-2.*col),.2);                          // gentle contrast
  col*=vec3(1.035,1.,.955);                                     // golden-hour warmth
  col*=mix(.70,1.,smoothstep(1.05,.30,length((s-.5)*vec2(1.,.92))));   // vignette
  col+=(h(s*res+fract(t*.7)*91.)-.5)*.012;                       // film grain
  gl_FragColor=vec4(col*fade,1.);
}`;
function initGL() {
  if (!gl) return false;
  const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return false;
  prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  ['tex','res','texel','focus','ptr','imgA','t','zoom','fade'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(U.tex, 0); gl.uniform2f(U.texel, 1 / IMG_W, 1 / IMG_H); gl.uniform2f(U.focus, FOCUS[0], FOCUS[1]); gl.uniform1f(U.imgA, IMG_W / IMG_H);
  const img = new Image();
  img.onload = () => { IMG_W = img.naturalWidth; IMG_H = img.naturalHeight; gl.uniform2f(U.texel, 1 / IMG_W, 1 / IMG_H); gl.uniform1f(U.imgA, IMG_W / IMG_H); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); texReady = true; t0 = performance.now(); frame(true); scene.classList.add('gl-ready'); kick(); };
  img.src = 'assets/img/plate.webp';
  glc.addEventListener('webglcontextlost', e => { e.preventDefault(); texReady = false; scene.classList.remove('gl-ready'); });
  return true;
}

/* ---------- petals + light motes ---------- */
const fx = fxc.getContext('2d');
const PAL = ['#f6b9b3', '#f9d0c3', '#fde6d8', '#ee9a9c', '#f4c47e', '#fff1e4'];
function sprite(color, soft) {
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  const g = x.createRadialGradient(n * .42, n * .38, 2, n / 2, n / 2, n * .52);
  g.addColorStop(0, '#fffaf2'); g.addColorStop(.35, color); g.addColorStop(1, color);
  x.translate(n / 2, n / 2); x.fillStyle = g; x.beginPath(); const s = n * .42;
  x.moveTo(0, -s); x.bezierCurveTo(s * .95, -s * .55, s * .75, s * .75, 0, s); x.bezierCurveTo(-s * .75, s * .75, -s * .95, -s * .55, 0, -s); x.fill();
  if (!soft) return c;
  const sm = document.createElement('canvas'); sm.width = sm.height = 14; const y = sm.getContext('2d'); y.drawImage(c, 0, 0, 14, 14);
  const o = document.createElement('canvas'); o.width = o.height = n; const z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(sm, 0, 0, n, n); return o;
}
const sharp = PAL.map(c => sprite(c, false)), soft = PAL.map(c => sprite(c, true));
const mote = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(.25, 'rgba(255,214,140,.55)'); g.addColorStop(1, 'rgba(255,200,110,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; })();
let petals = [], motes = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function spawn(p, initial) {
  const d = Math.random(), layer = d < .5 ? 0 : d < .85 ? 1 : 2;           // far, mid, near
  p.layer = layer; p.size = [rnd(7, 11), rnd(11, 17), rnd(20, 32)][layer] * Math.min(1.5, Math.max(.8, W / 1100));
  p.vy = [rnd(16, 26), rnd(26, 40), rnd(46, 70)][layer]; p.sway = rnd(10, 36) * (layer + 1) * .6; p.ph = rnd(0, 6.28);
  p.rot = rnd(0, 6.28); p.vr = rnd(-1.2, 1.2); p.flip = rnd(0, 6.28); p.vf = rnd(1.2, 3);
  p.col = (Math.random() * PAL.length) | 0; p.a = [.55, .8, .85][layer];
  p.x = rnd(-.1, 1.1) * W; p.y = initial ? rnd(-.1, 1) * H : rnd(-.25, -.03) * H; return p;
}
function seedParticles() {
  const n = W < 640 ? 20 : W < 1100 ? 30 : 42, m = W < 640 ? 26 : 44;
  petals = Array.from({ length: n }, () => spawn({}, true));
  motes = Array.from({ length: m }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(3, 10), vy: rnd(.006, .02), ph: rnd(0, 6.28), sp: rnd(.6, 1.8) }));
}
function drawFX(t, dt) {
  fx.clearRect(0, 0, fxc.width, fxc.height); fx.setTransform(S, 0, 0, S, 0, 0);
  fx.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    m.y -= m.vy * dt; if (m.y < -.05) { m.y = 1.05; m.x = Math.random(); }
    const a = (.35 + .65 * (.5 + .5 * Math.sin(t * m.sp + m.ph))) * .8, r = m.r * Math.max(.8, W / 1200);
    fx.globalAlpha = a; fx.drawImage(mote, m.x * W + Math.sin(t * .3 + m.ph) * 14 - r, m.y * H - r, r * 2, r * 2);
  }
  fx.globalCompositeOperation = 'source-over';
  const wind = 14 + 12 * Math.sin(t * .27) + 6 * Math.sin(t * .83);
  for (const p of petals) {
    p.y += p.vy * dt; p.x += (wind * (.5 + p.layer * .4) + Math.sin(t * .9 + p.ph) * p.sway * .5) * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
    if (p.y > H * 1.06 || p.x > W * 1.15 || p.x < -W * .15) spawn(p, false);
    const sy = Math.abs(Math.cos(p.flip)) * .8 + .2;
    fx.save(); fx.globalAlpha = p.a; fx.translate(p.x, p.y); fx.rotate(p.rot); fx.scale(sy * .8, 1);
    const spr = (p.layer === 2 ? soft : p.layer === 0 ? soft : sharp)[p.col]; fx.drawImage(spr, -p.size, -p.size, p.size * 2, p.size * 2); fx.restore();
  }
  fx.globalAlpha = 1;
}

/* ---------- loop ---------- */
function resize() {
  W = land.clientWidth || innerWidth; H = land.clientHeight || innerHeight;
  S = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2, Math.sqrt(6e6 / (W * H)));
  for (const c of [glc, fxc]) { c.width = Math.round(W * S); c.height = Math.round(H * S); }
  if (gl && prog) { gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.res, glc.width, glc.height); }
  if (!petals.length) seedParticles();
  if (!running) frame(true);
}
let last = performance.now();
function frame(still) {
  const now = performance.now(), dt = still ? 0 : Math.min(.05, (now - last) / 1000); last = now;
  const t = still ? 3 : (now - t0) / 1000;
  ptr.x += (ptr.tx - ptr.x) * .04; ptr.y += (ptr.ty - ptr.y) * .04;
  if (gl && prog && texReady) {
    const z = 1 + .03 * (1 - Math.exp(-t * .18)) + .01 * (.5 - .5 * Math.cos(t * .12));      // slow push-in, then a gentle breath
    const drift = still ? 0 : 1;
    gl.uniform1f(U.t, t); gl.uniform1f(U.zoom, z); gl.uniform1f(U.fade, Math.min(1, .25 + t / 1.4));
    gl.uniform2f(U.ptr, ptr.x + drift * .55 * Math.sin(t * .13), ptr.y + drift * .3 * Math.cos(t * .1));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if (!rm.matches || still) { if (rm.matches) fx.clearRect(0, 0, fxc.width, fxc.height); else drawFX(t, dt); }
}
function loop() { if (!running) return; frame(false); requestAnimationFrame(loop); }
function kick() { if (running || rm.matches || !visible || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
function stop() { running = false; }

addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ptr.tx = (e.clientX / innerWidth - .5) * 2; ptr.ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
addEventListener('resize', resize);
if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? kick() : stop(); }, { threshold: .02 }).observe(land);
document.addEventListener('visibilitychange', () => document.hidden ? stop() : kick());
new MutationObserver(() => { const hid = document.body.classList.contains('land-hidden'); visible = !hid; hid ? stop() : kick(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

const ok = initGL();
if (!ok) scene.classList.add('no-gl');
resize();
if (!ok) kick();               // petals + motes still run over the still plate
})();
