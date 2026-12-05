CHAHANA & ARYAN — WEDDING SITE (single scrolling page, every section = one full screen)
Upload this whole folder to Vercel / any host (or test: python3 -m http.server).

  1. Landing      coded full-screen scene (no video): photo plate + WebGL wind/twinkle/drift + petals + animated lettering
  2. Invitation   scratch the maroon box (optional) — scroll continues either way
  3. Celebrations Mehendi / Haldi / Sangeet / Pheras cards (tap to open, swipe between them)
  4. Countdown

Scroll up/down anywhere to move between pages; the arrow (top-left) returns to the landing page.
Old link /invitation/index.html redirects to the new page.

LANDING SCENE
  assets/img/plate.webp  the base photo (3072x1728, sharpened, watermark removed). Swap this file to change the scene (any 16:9 size works).
  js/scene.js            all the motion: shader (drape wind, fairy-light twinkle, camera drift, grade, grain),
                         petals + gold light motes. Tweak: FOCUS (where the couple sits), petal counts, wind amounts.
  css/style.css          .hero* = names/date lettering + their entrance timings; .scene::after = bottom shading
  assets/audio/ambience.m4a  looping ambience behind the sound button (delete the file + button to go silent)
  No WebGL -> the plate shows as a still. "Reduce motion" setting -> still frame, no particles.
Page background = baby pink of the curtains: css/style.css -> --pink (#f2d3cc)
