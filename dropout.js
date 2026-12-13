(() => {
  const diagram = document.querySelector('#dropout');
  const parts = diagram.querySelectorAll('[data-unit]');
  const label = diagram.querySelector('.pass-label');
  const masks = [['h1'], ['h0', 'h3']];

  function showPass(index) {
    for (const part of parts) {
      part.classList.toggle('inactive', masks[index].includes(part.dataset.unit));
    }
    label.textContent = CONTENT.dropout.passLabel.replace('{n}', index + 1).replace('{total}', masks.length);
  }

  const arrival = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    arrival.disconnect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showPass(0);
      return;
    }
    masks.forEach((_, i) => setTimeout(() => showPass(i), 850 + i * 1800));
  }, { threshold: .3 });
  arrival.observe(diagram.querySelector('svg'));
})();
