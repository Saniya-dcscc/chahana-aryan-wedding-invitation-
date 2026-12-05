CHAHANA & ARYAN — WEDDING SITE (single scrolling page, every section = one full screen)
Upload this whole folder to Vercel / any host (or test: python3 -m http.server).

  1. Landing      coded full-screen scene (no video): pastel Udaipur lake, palace, lotuses and a floral mandap + animated lettering
  2. Invitation   scratch the maroon box (optional) — scroll continues either way
  3. Celebrations Mehendi / Haldi / Sangeet / Pheras cards (tap to open, swipe between them)
  4. Countdown

One swipe / wheel turn / arrow key = one step:
  day -> night (about 2s) -> celebrations -> invitation. Swipe down to go back. The top-left arrow returns to the start.
  Timings: SUNSET_MS, SLIDE_MS, CELE_MIN_MS in js/main.js.
The Mehendi and Pheras cards open with an avatar on their right (assets/img/*-avatar.webp).
Page 2 has lotus climbers on both edges (js/lotus.js).
Old link /invitation/index.html redirects to the new page.

LANDING SCENE (built in code, no video or image files)
  index.html  -> <div class="scene"> holds three stacked inline-SVG layers:
                 L1 static backdrop (sky, clouds, hills, Udaipur palace, lake + reflections)
                 L2 moving parts (lotuses, mandap, curtains that open, flame, birds)
                 L3 foreground blur, warm light, vignette and film grain
  js/main.js  -> fitScene() zooms the artwork out on tall phone screens so the whole mandap stays in view
  Curtain colour: <linearGradient id="cf"> in index.html. Names/date lettering + timings: css/style.css (.hero*)
  css/style.css          .hero* = names/date lettering + entrance timings; .scene::after = shading
  assets/audio/ambience.m4a  looping ambience behind the sound button (delete the file + button to go silent)
  "Reduce motion" setting -> scene shows still.
Page background = baby pink of the curtains: css/style.css -> --pink (#f2d3cc)

EXTRA EFFECTS
  Landing names: still shiny gold text (css/style.css, .hero__names), soft glow at night (css/effects.css).
  Last page: falling petals + sparkles (js/petals.js) and the handwritten signature (js/signature.js).
