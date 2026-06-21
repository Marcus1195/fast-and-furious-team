if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
var nav = performance.getEntriesByType('navigation')[0];
if (nav && nav.type === 'reload') {
  history.replaceState(null, '', location.pathname + location.search + '#accueil');
}
