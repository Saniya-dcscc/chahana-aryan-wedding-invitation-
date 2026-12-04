/* Background video controller: autoplay-safe, sound toggle, reduced-motion aware */
(() => {
  'use strict';

  // ---- settings ----
  const UNMUTE_ON_FIRST_TAP = true;  // first click/tap/key anywhere turns the sound ON (browsers require a gesture)
  const VOLUME = 1.0;                // 0.0 – 1.0

  const video = document.getElementById('bgVideo');
  const btn   = document.getElementById('soundBtn');
  if (!video || !btn) return;

  let userChoseMute = false;

  const reflect = () => {
    const on = !video.muted && video.volume > 0;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
  };

  const play = () => {
    const p = video.play();
    if (p && p.catch) p.catch(() => { /* autoplay blocked: poster stays visible */ });
  };

  const setSound = (on) => {
    video.muted  = !on;
    video.volume = VOLUME;
    reflect();
    if (video.paused) play();
  };

  // ---- reduced motion: show the still poster only ----
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (rm.matches) { video.removeAttribute('autoplay'); video.pause(); }

  // ---- start (muted autoplay is allowed everywhere) ----
  video.muted = true;
  video.volume = VOLUME;
  if (!rm.matches) play();
  reflect();

  // ---- button ----
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const turnOn = video.muted;
    userChoseMute = !turnOn;
    setSound(turnOn);
  });

  // ---- first user gesture → sound on ----
  if (UNMUTE_ON_FIRST_TAP) {
    const first = (e) => {
      if (btn.contains(e.target)) return;         // button handles itself
      if (!userChoseMute && video.muted) setSound(true);
    };
    ['pointerdown', 'keydown', 'touchend'].forEach(ev =>
      window.addEventListener(ev, first, { once: true, passive: true }));
  }

  // ---- resume if the OS/browser paused it (low-power mode, tab switch) ----
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rm.matches && video.paused) play();
  });
  video.addEventListener('pause', () => {
    if (!document.hidden && !rm.matches && !video.ended) setTimeout(() => { if (video.paused) play(); }, 300);
  });

  // ---- go to page 2 (the invitation): arrow button, scroll down, swipe up, Enter / ArrowDown ----
  const next = document.getElementById('nextBtn');
  let leaving = false;
  const goNext = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (leaving) return; leaving = true;
    document.body.classList.add('leaving');
    setTimeout(() => { window.location.href = next ? next.getAttribute('href') : 'invitation/index.html'; }, 450);
  };
  if (next) next.addEventListener('click', goNext);
  window.addEventListener('wheel', (e) => { if (e.deltaY > 20) goNext(); }, { passive: true });
  window.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'PageDown') goNext(); });
  let ty = null;
  window.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (ty !== null && ty - e.changedTouches[0].clientY > 60) goNext();
    ty = null;
  }, { passive: true });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; document.body.classList.remove('leaving'); } });
})();
