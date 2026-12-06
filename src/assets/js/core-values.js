(() => {
  const pointerMotion = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');

  for (const panel of document.querySelectorAll('.values-hero')) {
    let frame = 0;

    function resetTilt() {
      cancelAnimationFrame(frame);
      panel.style.removeProperty('--value-rx');
      panel.style.removeProperty('--value-ry');
    }

    panel.addEventListener('pointermove', (event) => {
      if (!pointerMotion.matches || event.pointerType !== 'mouse') return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = panel.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width - .5;
        const vertical = (event.clientY - bounds.top) / bounds.height - .5;
        panel.style.setProperty('--value-rx', (-vertical * 22) + 'deg');
        panel.style.setProperty('--value-ry', (horizontal * 22) + 'deg');
      });
    });

    panel.addEventListener('pointerleave', resetTilt);
    panel.addEventListener('pointercancel', resetTilt);
    pointerMotion.addEventListener('change', resetTilt);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }
  }, { threshold: .22 });

  for (const scene of document.querySelectorAll('[data-values-scene]')) {
    const controls = scene.querySelector('.values-scene-controls');
    if (controls) {
      const buttons = Array.from(controls.querySelectorAll('button'));
      const views = Array.from(scene.querySelectorAll('.values-scene-view'));
      for (const view of views.slice(1)) view.hidden = true;
      controls.hidden = false;

      controls.addEventListener('click', (event) => {
        const selected = buttons.indexOf(event.target);
        if (selected === -1) return;
        buttons.forEach((button, index) => {
          button.setAttribute('aria-pressed', String(index === selected));
          views[index].hidden = index !== selected;
        });
      });

      for (const target of scene.querySelectorAll('[data-identity-role]')) {
        target.addEventListener('click', () => buttons[Number(target.dataset.identityRole)]?.click());
      }
    }
    const quiz = scene.querySelector('.values-quiz-options');
    if (quiz) {
      const feedback = scene.querySelector('.values-quiz-feedback-message');
      feedback.textContent = '';
      quiz.hidden = false;
      quiz.addEventListener('click', (event) => {
        if (event.target.dataset.feedback) {
          feedback.textContent = event.target.dataset.feedback;
        }
      });
    }
    observer.observe(scene);
  }

  const page = document.querySelector('.values-page');
  const nav = document.querySelector('.site-nav');
  if (page && nav) {
    const syncNavHeight = () => {
      page.style.setProperty('--values-nav-height', nav.getBoundingClientRect().height + 'px');
    };
    syncNavHeight();
    new ResizeObserver(syncNavHeight).observe(nav, { box: 'border-box' });

    const chapter = document.getElementById(location.hash.slice(1));
    if (chapter?.classList.contains('values-chapter')) {
      chapter.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
})();
