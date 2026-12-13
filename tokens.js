(() => {
const tokenWalk = document.querySelector('.token-walk');
const frames = [...tokenWalk.querySelectorAll('.token-frame')];
const stepDuration = 1800;
const duration = frames.length * stepDuration;
let elapsed = 0;
let lastTick = null;


function draw() {
  const position = elapsed / stepDuration;
  const active = Math.min(frames.length - 1, Math.floor(position));
  frames.forEach((frame, i) => frame.classList.toggle('active', i === active));
  const frame = frames[active];
  const word = frame.querySelector('.landing');
  word.style.transform = '';
  const end = word.getBoundingClientRect();
  const start = frame.querySelector('li span').getBoundingClientRect();
  const phase = clamp((position - active - .12) / .64);
  word.style.opacity = motion.matches && phase < 1 ? 0 : 1;
  const remaining = motion.matches ? 0 : 1 - phase * phase * (3 - 2 * phase);
  word.style.transformOrigin = 'left center';
  const scale = 1 + (start.height / end.height - 1) * remaining;
  const x = (start.left - end.left) * remaining;
  const y = (start.top + start.height / 2 - end.top - end.height / 2) * remaining;
  word.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
}


function tick(now) {
  if (lastTick !== null) elapsed = Math.min(duration, elapsed + now - lastTick);
  lastTick = now;
  draw();
  if (elapsed < duration) requestAnimationFrame(tick);
}

// Observe the words themselves so a tall subtitle cannot start playback offscreen.
const arrival = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  arrival.disconnect();
  requestAnimationFrame(tick);
}, { threshold: 0.35 });
addEventListener('resize', draw);
motion.addEventListener('change', draw);
document.fonts.ready.then(draw);
tokenWalk.classList.add('token-motion');
arrival.observe(tokenWalk.querySelector('.token-frames'));
draw();
})();
