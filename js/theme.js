(function () {
  var root = document.documentElement;
  try {
    var legacyMap = {
      gold: 'ember',
      ivory: 'parchment',
      obsidian: 'ember',
      blush: 'parchment',
      royal: 'cobalt',
      periwinkle: 'cobalt',
      emerald: 'matcha',
      sage: 'matcha',
      butter: 'parchment'
    };
    var valid = ['ember', 'parchment', 'matcha', 'cobalt'];
    var saved = localStorage.getItem('ed-accent');
    if (saved && legacyMap[saved]) saved = legacyMap[saved];
    var accent = valid.indexOf(saved) !== -1 ? saved : 'ember';
    root.setAttribute('data-accent', accent);
    root.setAttribute('data-theme', (accent === 'ember' || accent === 'matcha') ? 'dark' : 'light');
    root.setAttribute('data-lens', 'uiux');
  } catch (e) {
    root.setAttribute('data-accent', 'ember');
    root.setAttribute('data-theme', 'dark');
    root.setAttribute('data-lens', 'uiux');
  }
})();
