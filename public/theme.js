/* Loaded before first paint so the page never flashes the wrong theme. Saved choice, then system setting.
   A separate file rather than inline, so the Content-Security-Policy can refuse all inline scripts. */
(function () {
  var t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  if (t !== 'dark' && t !== 'light') {
    t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  var root = document.documentElement;
  root.dataset.theme = t;
  root.classList.toggle('dark', t === 'dark');
})();
