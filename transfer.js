(() => {
  // Transfer learning walkthrough: pretrain an autoencoder, swap in a classifier, fine-tune.
  const section = document.querySelector('#transfer-demo');
  if (!section) return;
  const steps = [...section.querySelectorAll('.steps > div')];

  onScroll(() => {
    const { animate, progress } = stickyProgress(section);
    // Without pinning, every step's text is shown and the diagram shows the final stage.
    const stage = animate ? Math.min(steps.length - 1, Math.floor(progress * steps.length)) : steps.length - 1;
    section.dataset.stage = stage;
    steps.forEach((step, i) => step.classList.toggle('current', i === stage));
  });
})();
