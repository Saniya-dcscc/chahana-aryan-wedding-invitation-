MANDAP LANDING PAGE — VIDEO BACKGROUND
======================================
Open index.html in a browser (or upload the whole folder to any host).

FILES
  index.html                    page + video block
  css/style.css                 responsive layout & video rules
  js/main.js                    autoplay, sound toggle
  assets/video/mandap-wind-bg.mp4   your ORIGINAL video (not re-encoded: 1280x720, 24fps, H.264 + AAC stereo)
  assets/img/poster.jpg         first frame, shown while loading

SOUND
  Browsers (Chrome, Safari, Firefox, mobile) BLOCK autoplay with sound.
  So the video starts muted, and sound turns ON at the visitor's first tap/click/key,
  or via the Sound button (bottom-right). To disable the auto-unmute: set UNMUTE_ON_FIRST_TAP = false in js/main.js.

PORTRAIT PHONES/TABLETS
  index.html -> <div class="video-bg" data-portrait="fit">
    "fit"   = whole scene visible, edges blended into matching colours (default)
    "cover" = fills the whole screen, but crops the left/right sides

CHANGE THE CROP POINT (cover mode): css/style.css -> --focus-x (0% left … 100% right)

NOTE: if you test with a local file in some browsers, use a local server
  (e.g. `python3 -m http.server`) for the most reliable video playback.
