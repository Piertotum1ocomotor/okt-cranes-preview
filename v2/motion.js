const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');

if (motionPreference.matches && 'IntersectionObserver' in window) {
  const targets = [...document.querySelectorAll('[data-reveal], [data-stagger]')];
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      entry.target.classList.remove('motion-await');
      entry.target.classList.add('motion-arrived');
    }
  }, { rootMargin: '0px 0px -12px 0px' });

  for (const target of targets) {
    if (target.getBoundingClientRect().top < window.innerHeight) continue;
    target.classList.add('motion-await');
    revealObserver.observe(target);
  }

  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) return;
    revealObserver.disconnect();
    for (const target of targets) target.classList.remove('motion-await', 'motion-arrived');
  });
}
