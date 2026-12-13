const walk = document.querySelector('.walk');
const steps = [...walk.querySelectorAll('.steps > div')];
const links = [...document.querySelectorAll('.chapters a')];
const chapters = links.map(link => document.querySelector(link.hash));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
let queued = false;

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
  const plate = walk.querySelector('.plate');
  if (!motion.matches) walk.classList.add('choreographed');
  const animate = !motion.matches && plate.offsetHeight < view * .8;
  walk.classList.toggle('choreographed', animate);
  const rect = walk.getBoundingClientRect();
  const progress = clamp((Math.max(60, view * .14) - rect.top) / Math.max(1, rect.height - plate.offsetHeight));
  const stage = Math.min(2, Math.floor(progress * 3));
  steps.forEach((step, i) => step.classList.toggle('current', i === stage));
  walk.querySelector('.signal').setAttribute('transform', 'translate(' + (82 + progress * 374) + ',120)');
  walk.querySelector('.reconstruction').style.opacity = animate ? .22 + .78 * clamp(progress * 3 - 2) : 1;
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
renderScroll();
