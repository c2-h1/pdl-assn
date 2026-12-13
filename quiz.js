document.querySelectorAll('.quiz fieldset').forEach(group => {
  group.addEventListener('click', event => {
    const choice = event.target.closest('button');
    if (!choice) return;
    const feedback = group.querySelector('[role=status]');
    group.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button === choice));
    });
    const summary = group.closest('details').querySelector('summary');
    if (choice.dataset.correct === '1' && !summary.querySelector('span')) {
      const done = document.createElement('span');
      done.textContent = '✓ Complete';
      summary.append(done);
    }
    feedback.textContent = (choice.dataset.correct === '1' ? 'Correct. ' : 'Try again. ') + feedback.dataset.why;
  });
});
