(function () {
  var root = document.documentElement;
  root.setAttribute('data-theme', 'dark');
  try {
    localStorage.removeItem('ed-theme');
    var validAccents = ['gold', 'royal', 'cobalt', 'emerald'];
    var savedAccent = localStorage.getItem('ed-accent');
    var accent = validAccents.indexOf(savedAccent) !== -1 ? savedAccent : 'gold';
    root.setAttribute('data-accent', accent);
  } catch (e) {
    root.setAttribute('data-accent', 'gold');
  }
})();
