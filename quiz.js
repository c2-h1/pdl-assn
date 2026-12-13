const puzzles = [
  {
    title: 'Same prediction',
    prompt: 'A frozen encoder gives a thin seven (8, 2) and a thick seven (8, 6). The digit classifier reads only the first entry. Which entry could a width probe threshold to separate these drawings? Enter 1 or 2.',
    answers: ['2', 'two', 'second', 'second entry'],
    hint: 'Which entry changes when you switch pens?',
    why: 'A threshold of 4 on the second entry separates these examples. The classifier ignored a difference the encoder kept.'
  },
  {
    title: 'One code',
    prompt: 'Three different drawings produce exactly the same code. A deterministic decoder sees only that code. At most how many of the three drawings can it reconstruct perfectly? Enter a number.',
    answers: ['1', 'one'],
    hint: 'Can the decoder tell which drawing produced its input?',
    why: 'All three calls return the same image. It can match at most one original exactly.'
  },
  {
    title: 'A surprise ending',
    prompt: 'A model gives “summit” 58% and “camp” 27%. The training sentence actually says “camp.” Which word should receive more probability to reduce the loss on this example?',
    answers: ['camp'],
    hint: 'Greedy generation would choose summit. Where does the training target come from?',
    why: 'The text supplies the target, even when the model prefers another continuation.'
  },
  {
    title: 'Two sevens',
    prompt: 'SimCLR makes views A and B from one seven, and C and D from another seven. Which view is the positive match for C? Enter its letter.',
    answers: ['d', 'view d'],
    hint: 'Trace each view back to the original image, ignoring the digit label.',
    why: 'C and D share a source. A and B count as negatives for C even though they show the same digit.'
  },
  {
    title: 'Shuffled captions',
    prompt: 'The grid starts with a seven in row 1 and its caption in column 1. Swap the two caption columns, keeping each caption’s link to its original image. Which column now contains the positive for row 1?',
    answers: ['2', 'two', 'second', 'column 2', 'column two', 'second column'],
    hint: 'Follow the caption “a seven” when the columns move.',
    why: 'The match moves to column 2. The diagonal marks positives only when both lists use the same ordering.'
  },
  {
    title: 'Hidden width',
    prompt: 'On balanced, held-out data a linear probe gets 50% accuracy on width. A nonlinear probe gets 95% on the same frozen features. Did the encoder discard all width information? Answer yes or no.',
    answers: ['no', 'n'],
    hint: 'Both probes receive the same vectors. What would be possible if those vectors contained no clue about width?',
    why: 'The nonlinear probe recovered a predictive signal without changing the encoder. A weak linear probe alone cannot establish that information is absent.'
  }
];

const grid = document.querySelector('#quizzes');
const dialog = document.querySelector('#puzzle');
const form = document.querySelector('#answer');
const response = document.querySelector('#response');
const feedback = document.querySelector('#feedback');
let current;

puzzles.forEach((puzzle, index) => {
  const tile = document.createElement('button');
  const number = String(index + 1).padStart(2, '0');
  tile.innerHTML = '<strong>' + number + '</strong><span>Open</span>';
  tile.setAttribute('aria-label', number + ' ' + puzzle.title + ', open');
  tile.onclick = () => {
    current = {puzzle, tile, number};
    document.querySelector('#question').textContent = puzzle.title;
    document.querySelector('#prompt').textContent = puzzle.prompt;
    form.reset();
    form.hidden = tile.classList.contains('done');
    feedback.textContent = form.hidden ? 'Correct. ' + puzzle.why : '';
    dialog.showModal();
    if (!form.hidden) response.focus();
  };
  grid.append(tile);
});

form.onsubmit = event => {
  event.preventDefault();
  const {puzzle, tile, number} = current;
  const value = response.value.trim().toLowerCase().replace(/^[“"']+|[”"'.!]+$/g, '');
  if (!puzzle.answers.includes(value)) {
    feedback.textContent = 'Try again. ' + puzzle.hint;
    response.select();
    return;
  }
  feedback.textContent = 'Correct. ' + puzzle.why;
  form.hidden = true;
  tile.classList.add('done');
  tile.querySelector('span').textContent = 'Done';
  tile.setAttribute('aria-label', number + ' ' + puzzle.title + ', done');
  dialog.querySelector('button').focus();
};
