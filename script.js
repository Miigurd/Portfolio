(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  const key = 'kirt_portfolio_theme_session';

  function syncTheme() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  try {
    const saved = sessionStorage.getItem(key);
    if (['light', 'dark'].includes(saved)) root.dataset.theme = saved;
  } catch { /* Storage may be disabled. */ }
  syncTheme();
  theme.hidden = false;
  preference.addEventListener('change', syncTheme);
  theme.addEventListener('click', () => {
    root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    syncTheme();
    try {
      sessionStorage.setItem(key, root.dataset.theme);
    } catch { /* Keep the selection for this page. */ }
  });

  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#links');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.hidden = false;
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && event.target !== menu) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 940px)').addEventListener('change', () => setOpen(false));

  // Native fragment navigation handles history, scroll offsets and reduced motion.
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links.map(link => document.querySelector(link.hash));
  sections.forEach(section => section.tabIndex = -1);
  let current;
  function highlight() {
    const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const index = atEnd ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= 115);
    if (current === index) return;
    links[current]?.removeAttribute('aria-current');
    links[index]?.setAttribute('aria-current', 'location');
    current = index;
  }
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
  window.addEventListener('load', highlight);
  highlight();

  const viewer = document.querySelector('dialog');
  const enlarged = viewer.querySelector('img');
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  document.querySelectorAll('.image-slot img').forEach(image => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Enlarge ' + image.alt);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      enlarged.src = image.src;
      enlarged.alt = image.alt;
      viewer.showModal();
    });
  });
})();
