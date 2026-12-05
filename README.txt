CHAHANA & ARYAN — WEDDING SITE (single scrolling page, every section = one full screen)
Upload this whole folder to Vercel / any host (or test: python3 -m http.server).

  1. Landing      full-screen film of the couple at the mandap (video IS the page, no overlays)
  2. Invitation   scratch the maroon box (optional) — scroll continues either way
  3. Celebrations Mehendi / Haldi / Sangeet / Pheras cards (tap to open, swipe between them)
  4. Countdown

Scroll up/down anywhere to move between pages; the arrow (top-left) returns to the landing page.
Old link /invitation/index.html redirects to the new page.

LANDING FILM (assets/video/)
  bg-landscape.mp4  1920x1080, used on landscape screens
  bg-portrait.mp4   1080x1440 crop centred on the couple, used on portrait screens
                    (first 7 s of the push-in only, so both faces always fit a phone-width crop)
  Both loop seamlessly (1 s dissolve baked in at the loop point). js/main.js picks the right one.
  assets/img/poster-*.jpg = first frame of each film (shown instantly while the video loads)
  assets/img/grain.png    = fine film grain overlay; remove the .video-bg::after rule in css/style.css to turn it off
  Framing: css/style.css -> .video-bg__media { object-position }
Page background = baby pink of the curtains: css/style.css -> --pink (#f2d3cc)
