/* Last page: countdown to the first celebration (Mehendi, 20 Feb 2027, 4:00 pm IST) */
(() => {
'use strict';
const q = i => document.getElementById(i), box = q('count');
if (!box) return;
const T = Date.parse('2027-02-20T16:00:00+05:30'), pad = n => String(n).padStart(2, '0');
function tick() {
  const ms = T - Date.now();
  if (ms <= 0) { q('countLbl').textContent = 'The celebrations have begun'; box.querySelector('.count__row').hidden = true; return false; }
  const s = Math.floor(ms / 1000);
  q('cD').textContent = Math.floor(s / 86400); q('cH').textContent = pad(Math.floor(s % 86400 / 3600));
  q('cM').textContent = pad(Math.floor(s % 3600 / 60)); q('cS').textContent = pad(s % 60);
  return true;
}
if (tick()) setInterval(() => { if (!document.hidden) tick(); }, 1000);
})();
