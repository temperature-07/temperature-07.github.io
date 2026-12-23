// Not deferred: a stored choice must apply before the first paint.
{
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);

  // Storage can throw when the reader blocks it; the button still works for that page.
  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark' || stored === 'light') root.dataset.theme = stored;
  } catch {}

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');
    const label = () => { button.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
    button.type = 'button';
    button.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch {}
      label();
    });
    system.addEventListener('change', label);
    label();
    document.querySelector('nav').append(button);
  });
}
