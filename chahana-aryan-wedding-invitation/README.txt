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
  js/flower-names.js  landing names "Chahana & Aryan" written as ROSE LETTERING: dark stems + crimson roses, buds and leaves (plain canvas, no downloads, falls back to normal text).
                      Roses open as a wave left -> right; hovering/touching makes nearby roses zoom a little. On narrow phones the names split in two lines so the roses stay big.
                      Size/spacing/zoom/timing: CFG block at the top (rose, density, leaves, buds, hoverZoom, hoverRadius, wave...).
  js/petals.js        last page: small red rose petals falling continuously + gold sparkles. Counts/size/speed/colours: OPT block at the top.
  css/effects.css     layout for both. index.html: #namesFx (inside the h1), <canvas id="petals"> (inside #invite), inline canvas check in <head>.

SUNSET -> NIGHT (landing, scroll-driven)
  The first --n screens of scrolling (css/pages.css, default 1) play the sunset while the landing stays still:
  sun sets behind the hills, sky goes gold -> purple -> deep blue, moon + stars appear, diyas on the lake and mandap light up one by one.
  js/main.js sets --p (0..1) on #landing; css/effects.css section 3 turns --p into everything. Scroll up and it runs backwards.
  Glow at night: the rose names get a rose-coloured glow (css/effects.css, html.fx .names-fx canvas) and the lotuses light up pink (class .lotglow inside the NIGHT layer, .lgl/.lit rules in css/effects.css) as the sky darkens.
  Layers in index.html: L0 (sky + sun), TINT (night colour), NIGHT (stars, moon, diyas). Each diya's moment: style="--s:.34" on .dyl.
  Page 3 slide speed: --k3 in css/pages.css (was 2.4, now 3.6; bigger = slower).

LATEST CHANGES
  Landing names: smaller, no opening animation (CFG.animate=false in js/flower-names.js; CFG.size scales them), shiny roses that glow at night.
  Last page: js/signature.js writes the signature when the page arrives, then a red glowing heart fades in and beats (.sign in css/pages.css; ink colour at the top of signature.js). Click the signature to write it again.
  Extra empty space around the page borders on the celebrations + last page: bottom of css/pages.css.
