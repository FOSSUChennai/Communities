// Runs before first paint. Follows the OS setting until the visitor picks a theme.
(function () {
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    var saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {
      // Storage is blocked: fall back to the OS setting.
    }
    document.documentElement.classList.toggle('dark', saved ? saved === 'dark' : media.matches);
  }
  apply();
  media.addEventListener('change', apply);
})();
