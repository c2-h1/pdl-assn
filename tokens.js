(() => {
const tokenWalk = document.querySelector('.token-walk');
const frames = [...tokenWalk.querySelectorAll('.token-frame')];
const flight = 700; // ms for the chosen word to fly into the sentence
let active = -1;
let started = 0;
let playing = false;

// Place the frame's word partway between the top candidate (phase 0) and the sentence (phase 1).
function place(frame, phase) {
  const word = frame.querySelector('.landing');
  word.style.transform = '';
  if (phase >= 1) return;
  const end = word.getBoundingClientRect();
  const start = frame.querySelector('li span').getBoundingClientRect();
  const remaining = 1 - phase * phase * (3 - 2 * phase);
  word.style.transformOrigin = 'left center';
  const scale = 1 + (start.height / end.height - 1) * remaining;
  const x = (start.left - end.left) * remaining;
  const y = (start.top + start.height / 2 - end.top - end.height / 2) * remaining;
  word.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
}

function tick(now) {
  if (active < 0) return (playing = false);
  const phase = Math.min(1, (now - started) / flight);
  place(frames[active], phase);
  if (phase < 1) requestAnimationFrame(tick);
  else playing = false;
}

// Scrolling picks the frame; entering a frame going forward plays its word's flight once.
function draw() {
  const { animate, progress } = stickyProgress(tokenWalk);
  if (!animate) {
    active = -1;
    frames.forEach(frame => place(frame, 1));
    return;
  }
  const next = Math.min(frames.length - 1, Math.floor(progress * frames.length));
  if (next === active) return;
  const forward = next > active;
  active = next;
  frames.forEach((frame, i) => frame.classList.toggle('active', i === active));
  if (forward) {
    place(frames[active], 0);
    started = performance.now();
    if (!playing) { playing = true; requestAnimationFrame(tick); }
  } else {
    place(frames[active], 1);
  }
}

onScroll(draw);
})();
