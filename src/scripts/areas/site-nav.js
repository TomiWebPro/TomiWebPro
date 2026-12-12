export function siteNav() {
  return {
    menuOpen: false,
    init() {
      const toggle = document.getElementById('theme-toggle');
      const stored = localStorage.getItem('theme');
      if (stored) document.documentElement.setAttribute('data-theme', stored);
      if (!toggle) return;
      const update = () => {
        const theme = document.documentElement.getAttribute('data-theme');
        const dark = theme !== 'light' && (theme === 'dark' || !matchMedia('(prefers-color-scheme: light)').matches);
        toggle.innerHTML = dark ? '☀️' : '🌙';
        toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      };
      update();
      toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        let target = 'light';
        if (current === 'light' || (!current && matchMedia('(prefers-color-scheme: light)').matches)) target = 'dark';
        document.documentElement.setAttribute('data-theme', target);
        localStorage.setItem('theme', target);
        update();
      });
    },
  };
}
