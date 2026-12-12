export function cardTilt() {
  return {
    init() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const card = this.$el;
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((e.clientY - rect.top - centerY) / centerY) * -4;
        const rotateY = ((e.clientX - rect.left - centerX) / centerX) * 5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    },
  };
}
