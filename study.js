const range = document.querySelector('#progress');
const cells = [...document.querySelectorAll('[data-cell]')];
const clip = CONTENT.clip;
const pairs = clip.pairs;
let selected = 0;
function draw() {
  const angle = (45 - 42 * range.valueAsNumber / 100) * Math.PI / 180;
  cells.forEach((cell, index) => {
    const image = Math.floor(index / 2);
    const caption = index % 2;
    const match = image === caption;
    const similarity = match ? Math.cos(angle) : Math.sin(angle);
    const value = similarity.toFixed(2);
    cell.innerHTML = '<strong>' + value + '</strong><small>' + (match ? clip.positive : clip.negative) + '</small>';
    cell.style.backgroundColor = 'hsl(225 72% ' + (98 - similarity * 70) + '%)';
    cell.style.color = similarity > .55 ? 'white' : '#191919';
    cell.setAttribute('aria-pressed', String(index === selected));
    cell.setAttribute('aria-label', 'Image of ' + pairs[image].name + ', caption ' + pairs[caption].caption + ', similarity ' + value);
  });
  const row = Math.floor(selected / 2);
  const col = selected % 2;
  document.querySelector('#detail').textContent = 'I' + ['₁','₂'][row] + ' · T' + ['₁','₂'][col] + ' compares the handwritten ' + pairs[row].name + ' with “' + pairs[col].caption + '”. ' + (row === col ? clip.matched : clip.unmatched);
  document.querySelector('#percent').textContent = range.value + '%';
}
cells.forEach((cell, i) => cell.onclick = () => { selected = i; draw(); });
// Play the alignment once when the grid scrolls into view. Moving the slider takes over.
let timer;
function stop() { clearInterval(timer); timer = null; }
range.oninput = () => { stop(); draw(); };
const arrival = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  arrival.disconnect();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setTimeout(() => {
    if (range.valueAsNumber !== 0) return;
    timer = setInterval(() => { range.stepUp(); draw(); if (range.valueAsNumber === 100) stop(); }, 35);
  }, 600);
}, { threshold: .5 });
arrival.observe(document.querySelector('.matrix'));
draw();
