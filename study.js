const range = document.querySelector('#progress');
const play = document.querySelector('#play');
const cells = [...document.querySelectorAll('[data-cell]')];
const names = ['seven', 'three'];
let selected = 0;
function draw() {
  const angle = (45 - 42 * range.valueAsNumber / 100) * Math.PI / 180;
  cells.forEach((cell, index) => {
    const image = Math.floor(index / 2);
    const caption = index % 2;
    const match = image === caption;
    const similarity = match ? Math.cos(angle) : Math.sin(angle);
    const value = similarity.toFixed(2);
    cell.innerHTML = '<strong>' + value + '</strong><small>' + (match ? 'Positive' : 'Negative') + '</small>';
    cell.style.backgroundColor = 'hsl(225 72% ' + (98 - similarity * 70) + '%)';
    cell.style.color = similarity > .55 ? 'white' : '#191919';
    cell.setAttribute('aria-pressed', String(index === selected));
    cell.setAttribute('aria-label', 'Image of ' + names[image] + ', caption a ' + names[caption] + ', similarity ' + value);
  });
  const row = Math.floor(selected / 2);
  const col = selected % 2;
  document.querySelector('#detail').textContent = 'I' + ['₁','₂'][row] + ' · T' + ['₁','₂'][col] + ' compares the handwritten ' + names[row] + ' with “a ' + names[col] + '”. ' + (row === col ? 'This is its paired caption.' : 'This caption belongs to the other image.');
  document.querySelector('#percent').textContent = range.value + '%';
}
cells.forEach((cell, i) => cell.onclick = () => { selected = i; draw(); });
let timer;
function stop(){clearInterval(timer);timer=null;play.textContent=range.valueAsNumber===100?'Replay':'Play';}
play.onclick=()=>{
  if(timer){stop();return;}
  if(range.valueAsNumber===100)range.value=0;
  play.textContent='Pause';
  timer=setInterval(()=>{range.stepUp();draw();if(range.valueAsNumber===100)stop();},35);
};
range.oninput=()=>{stop();draw();};
draw();
