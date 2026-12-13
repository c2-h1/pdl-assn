document.querySelectorAll('[data-quiz]').forEach(box => {
  const q = CONTENT.quizzes[box.dataset.quiz];
  const prompt = box.querySelector('.prompt');
  const blanks = q.question.includes('___');
  const bank = document.createElement('div');
  bank.className = blanks ? 'bank' : 'choices';
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  const button = (label, action) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.onclick = action;
    return el;
  };
  const values = Array(q.answers.length).fill('');
  let active = 0;
  const slots = [];
  function select(i) {
    active = i;
    slots.forEach((slot, n) => slot.classList.toggle('active', n === i));
  }
  function fill(value) {
    values[active] = value;
    status.textContent = '';
    box.classList.remove('wrong');
    if (blanks) {
      const slot = slots[active];
      slot.textContent = value;
      slot.setAttribute('aria-label', 'Blank ' + (active + 1) + ', ' + value);
      const next = values.indexOf('');
      select(next < 0 ? active : next);
    } else {
      Array.from(bank.children).forEach(el => el.setAttribute('aria-pressed', el.textContent === value));
    }
  }
  if (blanks) {
    const parts = prompt.textContent.split('___');
    prompt.replaceChildren(parts[0]);
    parts.slice(1).forEach((part, i) => {
      const slot = button('…', () => select(i));
      slot.className = 'slot';
      slot.setAttribute('aria-label', 'Blank ' + (i + 1));
      slot.ondragover = e => e.preventDefault();
      slot.ondrop = e => {
        e.preventDefault();
        const value = e.dataTransfer.getData('text/plain');
        if (!box.classList.contains('done') && q.options.includes(value)) {
          select(i);
          fill(value);
        }
      };
      slots.push(slot);
      prompt.append(slot, part);
    });
    select(0);
    const help = document.createElement('small');
    help.textContent = 'Tap a blank, then choose a word or number. You can reuse choices.';
    box.append(help);
  }
  q.options.forEach(value => {
    const option = button(value, () => fill(value));
    if (blanks) {
      option.draggable = true;
      option.ondragstart = e => e.dataTransfer.setData('text/plain', value);
    } else option.setAttribute('aria-pressed', 'false');
    bank.append(option);
  });
  const check = button('Check answer', () => {
    if (values.includes('')) {
      status.textContent = blanks ? 'Fill each blank first.' : 'Choose an answer first.';
      return;
    }
    const error = values.findIndex((v, i) => v !== q.answers[i]);
    if (error >= 0) {
      box.classList.add('wrong');
      select(error);
      status.textContent = 'Try again. ' + q.hint;
      return;
    }
    box.classList.add('done');
    box.querySelectorAll('button').forEach(el => el.disabled = true);
    check.textContent = '✓ Correct';
    status.textContent = q.why;
  });
  check.className = 'check';
  box.append(bank, check, status);
});
