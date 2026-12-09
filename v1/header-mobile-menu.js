for (const menu of document.querySelectorAll('.header-mobile-links')) {
  const summary = menu.querySelector('summary');

  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    summary.focus();
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('nav a')) menu.open = false;
  });
  document.addEventListener('pointerdown', (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}
