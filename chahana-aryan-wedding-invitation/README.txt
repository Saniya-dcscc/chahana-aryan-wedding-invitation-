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
  Landing names: bold gold lettering that a pen "writes" (outline traces, then fills) with a strong glow (css/style.css .names / css/effects.css).
                 Made from the Crimson outlines as inline SVG in index.html (one wide version, one stacked for phones) - no font needed at runtime.
                 Speed: .17s per letter in css/style.css (.names .g animation).
  Last page: falling petals + sparkles (js/petals.js) and the handwritten "#Arahana" signature (js/signature.js).

LATEST CHANGES
  - Gold double frame on every card (celebration cards, invitation card, big viewer): --frame in css/pages.css
  - Scratch box on the invitation is back on every visit (it is no longer remembered after the first scratch)
  - Signature now reads #Arahana
  - Landing names: written by the pen, bigger, bolder, glowing; whole landing text moved a little up
  - All text a little bigger; phone layouts re-checked (360x640, 390x844, landscape)
  - Scroll back: invitation -> celebrations -> landing (night) -> landing (day / sun)

V7 CHANGES
  - Landing: smaller text; at night the names are plain gold (no glow) and the text sits a little higher; phones: text lower + scene zoomed so less empty sky
  - Phone scroll day -> night: lighter (names glow no longer re-drawn each frame, loops paused during the move, scene no longer jumps when the URL bar moves)
  - Lotus climbers: page 2 and every opened card (viewer). Phones: right + top only. Laptop/PC: both sides as before
  - Last page on phones: card -> big couple -> welcome text -> countdown (js/countdown.js, to 20 Feb 2027 4 pm IST)
