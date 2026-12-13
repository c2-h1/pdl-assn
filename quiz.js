// Quizzes are written in content.js (quizzes + quizText). A question containing ___ becomes fill-in-the-blank.
document.querySelectorAll('[data-quiz]').forEach(box => {
  const q = CONTENT.quizzes[box.dataset.quiz];
  const T = CONTENT.quizText;
  const prompt = box.querySelector('.prompt');
  const blanks = prompt.innerHTML.includes('___');
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const button = (className, text, action) => {
    const el = make('button', className, text);
    el.type = 'button';
    el.onclick = action;
    return el;
  };
  const help = make('p', 'quiz-help', blanks ? T.fillBlanks : T.pickOne);
  const status = make('div', 'quiz-feedback');
  status.setAttribute('role', 'status');
  const show = (kind, lead, text) => {
    status.className = 'quiz-feedback ' + kind;
    status.replaceChildren(make('strong', '', lead + ' '), text);
  };
  const solve = () => {
    box.classList.add('done');
    box.querySelectorAll('button').forEach(el => el.disabled = true);
    if (blanks) help.hidden = true;
    else help.textContent = '✓ ' + T.solved;
    show('right', T.correct, q.why);
  };

  // ── Multiple choice: answer is checked as soon as a choice is picked ──
  if (!blanks) {
    const list = make('div', 'choices');
    q.options.forEach((value, i) => {
      const choice = button('choice', '', () => {
        if (value === q.answers[0]) {
          choice.classList.add('right');
          solve();
        } else {
          choice.classList.add('wrong');
          choice.disabled = true;
          show('wrong', T.tryAgain, q.hint);
        }
      });
      choice.append(make('span', 'mark', String.fromCharCode(65 + i)), make('span', '', value));
      list.append(choice);
    });
    box.append(help, list, status);
    return;
  }

  // ── Fill in the blanks ──
  const values = Array(q.answers.length).fill('');
  const slots = [];
  let active = 0;
  const check = button('check', T.check, () => {
    const wrong = values.map((v, i) => v !== q.answers[i]);
    slots.forEach((slot, i) => slot.classList.toggle('wrong', wrong[i]));
    if (!wrong.includes(true)) {
      slots.forEach(slot => slot.classList.add('right'));
      check.textContent = '✓ ' + T.solved;
      return solve();
    }
    select(wrong.indexOf(true));
    show('wrong', T.tryAgain, q.hint);
  });
  function select(i) {
    active = i;
    slots.forEach((slot, n) => slot.classList.toggle('active', n === i));
  }
  function fill(value) {
    const slot = slots[active];
    values[active] = value;
    slot.textContent = value;
    slot.classList.add('filled');
    slot.classList.remove('wrong');
    slot.setAttribute('aria-label', T.blank + ' ' + (active + 1) + ': ' + value);
    const next = values.indexOf('');
    select(next < 0 ? active : next);
    check.disabled = values.includes('');
    status.className = 'quiz-feedback';
    status.textContent = '';
  }

  const parts = prompt.innerHTML.split('___');
  prompt.innerHTML = parts[0];
  parts.slice(1).forEach((part, i) => {
    const slot = button('slot', '', () => select(i));
    slot.setAttribute('aria-label', T.blank + ' ' + (i + 1));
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
    prompt.append(slot);
    prompt.insertAdjacentHTML('beforeend', part);
  });
  select(0);

  const bank = make('div', 'bank');
  q.options.forEach(value => {
    const word = button('word', value, () => fill(value));
    word.draggable = true;
    word.ondragstart = e => e.dataTransfer.setData('text/plain', value);
    bank.append(word);
  });
  check.disabled = true;
  box.append(help, bank, check, status);
});
