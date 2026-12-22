// A fragment may arrive before React mounts its target. Repeated clicks on the
// same fragment also need to replay a scene or reveal a newly filtered paper.
export function watchResearchLinks(visit) {
  const follow = () => visit(window.location.hash.slice(1));
  const repeat = event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash && link.hash === window.location.hash) follow();
  };
  const initial = window.location.hash.slice(1);
  if (initial && performance.getEntriesByType('navigation')[0]?.type !== 'reload') {
    visit(initial, true);
  }
  window.addEventListener('hashchange', follow);
  document.addEventListener('click', repeat);
  return () => {
    window.removeEventListener('hashchange', follow);
    document.removeEventListener('click', repeat);
  };
}
