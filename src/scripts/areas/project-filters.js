export function projectFilters() {
  return {
    init() {
      const buttons = this.$el.querySelectorAll('.filter-btn');
      const cards = this.$el.querySelectorAll('.project-item');
      buttons.forEach(button => button.addEventListener('click', () => {
        buttons.forEach(item => item.classList.remove('active'));
        button.classList.add('active');
        const filter = button.getAttribute('data-filter');
        cards.forEach(card => { card.style.display = filter === 'all' || card.getAttribute('data-category') === filter ? 'flex' : 'none'; });
      }));
    },
  };
}
