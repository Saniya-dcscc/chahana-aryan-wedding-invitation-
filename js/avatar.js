/* Transparent avatar: plays a muted "stacked-alpha" video (colour on top, mask below)
   and draws it to a WebGL canvas with real transparency. Works in Chrome, Safari, iOS, Firefox, Edge. */
(() => {
  'use strict';
  const video  = document.getElementById('avatarVideo');
  const canvas = document.getElementById('avatarCanvas');
  const poster = document.getElementById('avatarPoster');
  const wrap   = document.getElementById('avatar');
  if (!video || !canvas) return;

  video.muted = true; video.defaultMuted = true; video.volume = 0;      // avatar has NO sound

  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
          || canvas.getContext('experimental-webgl');
  if (!gl) { wrap.classList.add('avatar--static'); return; }              // poster image stays visible

  const vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const fs = 'precision mediump float;varying vec2 uv;uniform sampler2D t;' +
             'void main(){vec3 c=texture2D(t,vec2(uv.x,uv.y*.5)).rgb;' +
             'float a=smoothstep(.3,.92,texture2D(t,vec2(uv.x,.5+uv.y*.5)).g);' +
             'gl_FragColor=vec4(c*a,a);}';
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { wrap.classList.add('avatar--static'); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.clearColor(0, 0, 0, 0);

  let shown = false;
  const draw = () => {
    if (video.readyState < 2) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!shown) { shown = true; wrap.classList.add('avatar--live'); }
  };

  const loop = () => {
    draw();
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(loop);
    else requestAnimationFrame(loop);
  };

  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const start = () => {
    if (rm.matches) { video.addEventListener('loadeddata', draw, { once: true }); return; }  // still frame only
    const p = video.play(); if (p && p.catch) p.catch(() => {});
    loop();
  };
  start();

  if ('IntersectionObserver' in window) new IntersectionObserver(es => {
    const vis = es[0].isIntersecting;
    if (!vis) video.pause(); else if (!rm.matches) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
  }, { threshold: 0.05 }).observe(wrap);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rm.matches && video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
  });
  ['pointerdown', 'touchend', 'keydown'].forEach(ev =>
    window.addEventListener(ev, () => { if (video.paused && !rm.matches) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } }, { once: true, passive: true }));
})();
