(() => {
  const diagram = document.querySelector('#dropout');
  const parts = diagram.querySelectorAll('[data-unit]');
  // Stage 0 is the full network; each later stage is one training pass.
  const masks = [[], ['h1'], ['h0', 'h3'], ['h2']];
  let shown = -1;

  function show(index) {
    if (index === shown) return;
    shown = index;
    for (const part of parts) {
      part.classList.toggle('inactive', masks[index].includes(part.dataset.unit));
    }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer;

  function updatePlayback() {
    clearInterval(timer);
    if (reduced.matches) return show(1);
    if (!visible) return;
    show(0);
    timer = setInterval(() => show((shown + 1) % masks.length), 1800);
  }

  reduced.addEventListener('change', updatePlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(diagram.querySelector('svg'));
})();
