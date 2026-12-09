(() => {
  const switcher = document.querySelector('.preview-switcher');
  if (!switcher) return;

  const correspondingLinks = [...switcher.querySelectorAll('[data-matching-page]')];
  const destinations = correspondingLinks.map(link => new URL(link.href));

  function preservePageState() {
    correspondingLinks.forEach((link, index) => {
      const destination = destinations[index];
      destination.search = location.search;
      destination.hash = location.hash;
      link.href = destination.href;
    });
  }

  preservePageState();
  window.addEventListener('popstate', preservePageState);
  window.addEventListener('hashchange', preservePageState);
  switcher.addEventListener('pointerdown', preservePageState);
  switcher.addEventListener('focusin', preservePageState);
  switcher.addEventListener('click', preservePageState);
})();
