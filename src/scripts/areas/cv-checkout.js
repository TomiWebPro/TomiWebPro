export function cvCheckout() {
  return {
    init() {
      if (location.hash === '#timeline' && document.getElementById('timeline')) {
        location.replace(document.getElementById('timeline').href);
        return;
      }

      const builder = document.getElementById('cv-builder');
      if (!builder) return;
      const toggles = Array.from(builder.querySelectorAll('[data-cv-target]'));
      const projectToggles = toggles.filter((toggle) => toggle.hasAttribute('data-cv-project'));
      const projectSection = document.getElementById('block-projects');
      const projectHeading = projectSection.querySelector('h2');

      const syncCV = () => {
        for (const toggle of toggles) {
          document.getElementById(toggle.dataset.cvTarget).hidden = !toggle.checked;
        }
        projectSection.hidden ||= !projectToggles.some((toggle) => toggle.checked);
        projectHeading.textContent = projectToggles.every((toggle) => toggle.checked)
          ? 'Projects'
          : 'Selected Projects';
      };

      const selectAll = () => {
        for (const toggle of toggles) toggle.checked = true;
        syncCV();
      };

      builder.addEventListener('change', syncCV);
      document.getElementById('btn-select-all').addEventListener('click', selectAll);
      syncCV();

      const printCV = (full) => {
        const previousTitle = document.title;
        const previousSelection = full ? toggles.map((toggle) => toggle.checked) : null;
        if (full) selectAll();
        document.title = 'Zixuan (Tomi) Yang - CV';
        document.body.classList.add('cv-export');
        window.addEventListener('afterprint', () => {
          document.body.classList.remove('cv-export');
          document.title = previousTitle;
          if (previousSelection) {
            toggles.forEach((toggle, index) => { toggle.checked = previousSelection[index]; });
            syncCV();
          }
        }, { once: true });
        window.print();
      };

      document.getElementById('btn-print-cv').addEventListener('click', () => printCV(false));
      document.getElementById('infobox-download-cv').addEventListener('click', () => printCV(true));

      document.querySelectorAll('.wiki-cite').forEach((cite) => cite.addEventListener('click', () => {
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
