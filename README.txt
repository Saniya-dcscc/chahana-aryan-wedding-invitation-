CHAHANA & ARYAN — WEDDING INVITATION SITE
=========================================
Open index.html via a local server (e.g. `python3 -m http.server`) or upload the whole folder to any host.

PAGE 1  index.html                (landing page)
  - Mandap video background (assets/video/mandap-wind-bg.mp4)
  - Transparent avatar couple, centred, muted (assets/avatar/avatar-stacked.mp4)
      Colour is stored in the top half of the video and the transparency mask in the bottom half;
      js/avatar.js draws it to a canvas with real transparency (works on Chrome, Safari, iOS, Firefox, Edge).
      No text anywhere on the page. Icon-only buttons: sound (background video) and a down arrow.
  - To go to page 2: tap the down arrow, scroll down, swipe up, or press Enter.

PAGE 2+ invitation/index.html     (your Chahana-and-Aryan site: scratch card, tassel, event cards, countdown)

AVATAR NOTES
  - Avatar audio removed (the file has no audio track; player is also forced muted).
  - Size: css/style.css -> .avatar { height: min(86vh, ...) }
  - The clip ends at the skirt; css/style.css -> .avatar has a soft bottom fade (remove the mask-image lines for none).
