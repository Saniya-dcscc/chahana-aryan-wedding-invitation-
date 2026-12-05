CHAHANA & ARYAN — WEDDING SITE (single scrolling page, every section = one full screen)
Upload this whole folder to Vercel / any host (or test: python3 -m http.server).

  1. Landing      coded full-screen scene (no video): pastel Udaipur lake, palace, lotuses and a floral mandap + animated lettering
  2. Invitation   scratch the maroon box (optional) — scroll continues either way
  3. Celebrations Mehendi / Haldi / Sangeet / Pheras cards (tap to open, swipe between them)
  4. Countdown

Scroll up/down anywhere to move between pages; the arrow (top-left) returns to the landing page.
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

EXTRA EFFECTS (added)
  js/flower-names.js  landing names "Chahana & Aryan" grown as blossom + leaves (three.js from CDN, falls back to normal text). Colours/size/timing: CFG block at the top.
  js/petals.js        last page: small red rose petals falling continuously + gold sparkles. Counts/size/speed/colours: OPT block at the top.
  css/effects.css     layout for both. index.html: #namesFx (inside the h1), <canvas id="petals"> (inside #invite), inline WebGL check in <head>.
