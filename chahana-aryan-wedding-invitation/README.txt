CHAHANA & ARYAN — WEDDING SITE (single scrolling page, every section = one full screen)
Upload this whole folder to Vercel / any host (or test: python3 -m http.server).

  1. Landing      coded full-screen scene (no video): photo plate + WebGL wind/twinkle/drift + petals + animated lettering
  2. Invitation   scratch the maroon box (optional) — scroll continues either way
  3. Celebrations Mehendi / Haldi / Sangeet / Pheras cards (tap to open, swipe between them)
  4. Countdown

Scroll up/down anywhere to move between pages; the arrow (top-left) returns to the landing page.
Old link /invitation/index.html redirects to the new page.

LANDING VIDEO
  assets/video/landing-desktop.mp4  16:9, 1920x1080 (laptops/PCs/landscape)
  assets/video/landing-mobile.mp4   3:4, 1080x1434 (phones/portrait) - picked automatically in js/main.js
  assets/video/poster-*.jpg         first frames; shown instantly while the video loads
  Plays once, muted, then holds the last frame. Swap the files (same names) to change it.
  For the sharpest phone result supply a true 9:16 (1080x1920) clip and a 1920x1080+ desktop clip.
  css/style.css          .hero* = names/date lettering + entrance timings; .scene::after = shading
  assets/audio/ambience.m4a  looping ambience behind the sound button (delete the file + button to go silent)
  "Reduce motion" setting -> poster still only.
Page background = baby pink of the curtains: css/style.css -> --pink (#f2d3cc)
