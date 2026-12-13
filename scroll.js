const walk = document.querySelector('#autoencoder');
const steps = [...walk.querySelectorAll('.steps > div')];
const links = [...document.querySelectorAll('.chapters a')];
const chapters = links.map(link => document.querySelector(link.hash));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const scrollWidgets = [];
let queued = false;

// Scrollytelling: a tall section with a sticky .stage. Returns how far the reader
// has scrolled through it (0–1). Falls back to a static layout when motion is
// reduced or the stage is too tall to pin.
function stickyProgress(section) {
  const view = window.innerHeight;
  const stage = section.querySelector('.stage');
  if (!motion.matches) section.classList.add('choreographed');
  const animate = !motion.matches && stage.offsetHeight < view * .8;
  section.classList.toggle('choreographed', animate);
  section.style.setProperty('--stage-height', stage.offsetHeight + 'px');
  const rect = section.getBoundingClientRect();
  const progress = clamp((Math.max(60, view * .14) - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
  return { animate, progress };
}
function onScroll(render) {
  scrollWidgets.push(render);
  render();
}

function renderScroll() {
  queued = false;
  const view = window.innerHeight;
  const active = chapters.filter(chapter => chapter.getBoundingClientRect().top < view * .42).pop();
  links.forEach((link, i) => {
    if (chapters[i] === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const length = document.documentElement.scrollHeight - view;
  document.querySelector('.reading-line').style.transform = 'scaleX(' + clamp(scrollY / Math.max(1, length)) + ')';
  scrollWidgets.forEach(render => render());
}
function scheduleScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(renderScroll);
}
addEventListener('scroll', scheduleScroll, {passive:true});
addEventListener('resize', scheduleScroll);
motion.addEventListener('change', scheduleScroll);
document.fonts.ready.then(scheduleScroll);

onScroll(() => {
  const { animate, progress } = stickyProgress(walk);
  const stage = Math.min(2, Math.floor(progress * 3));
  steps.forEach((step, i) => step.classList.toggle('current', i === stage));
  walk.querySelector('.signal').setAttribute('transform', 'translate(' + (82 + progress * 374) + ',120)');
  walk.querySelector('.reconstruction').style.opacity = animate ? .22 + .78 * clamp(progress * 3 - 2) : 1;
});
renderScroll();
