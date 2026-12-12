export function cvCheckout() {
  return {
    init() {
      const toggles = { 'mod-edu': 'block-edu', 'mod-ai': 'block-ai', 'mod-sys': 'block-sys', 'mod-tools': 'block-tools', 'mod-honors': 'block-honors' };
      Object.entries(toggles).forEach(([id, block]) => {
        const checkbox = document.getElementById(id);
        const target = document.getElementById(block);
        if (checkbox && target) checkbox.addEventListener('change', () => { target.style.display = checkbox.checked ? 'block' : 'none'; });
      });
      const selectAll = () => Object.entries(toggles).forEach(([id, block]) => {
        const checkbox = document.getElementById(id);
        const target = document.getElementById(block);
        if (checkbox && target) { checkbox.checked = true; target.style.display = 'block'; }
      });
      document.getElementById('btn-select-all').addEventListener('click', selectAll);
      document.getElementById('btn-print-cv').addEventListener('click', () => window.print());
      document.getElementById('infobox-download-cv').addEventListener('click', () => { selectAll(); window.print(); });
      document.querySelectorAll('.wiki-cite').forEach(cite => cite.addEventListener('click', () => {
        const ref = document.getElementById(cite.getAttribute('data-ref'));
        if (ref) {
          ref.scrollIntoView({ behavior: 'smooth' });
          ref.style.backgroundColor = 'var(--gold-surface)';
          setTimeout(() => { ref.style.backgroundColor = ''; }, 2000);
        }
      }));
    },
  };
}
