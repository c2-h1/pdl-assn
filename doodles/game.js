(() => {
  const $ = id => document.getElementById(id);
  const {classes, accuracy} = DOODLES;
  const {predict, locate, spaces, count, label, image, input} = sketchModel;
  const descriptions = {
    pixels: ['Raw pixels', 'Compare all 784 pixel values. Try shifting a stroke and see which outlines still overlap.'],
    autoencoder: ['Autoencoder', 'The decoder needed to redraw each stroke. Which details do the closest sketches share?'],
    contrastive: ['Contrastive', 'Training paired shifted, stretched and flipped copies. Look for similar shapes facing different directions.'],
    classifier: ['Classifier', 'These 64 features feed the final layer that guesses the word. Do the neighbors agree with its guess?']
  };
  $('performance').textContent = 'The classifier got ' + accuracy + '% of the held-out drawings right. It trained on complete sketches, so its early guesses can be unreliable. Scores are softmax outputs over just these 20 words: ' + classes.join(', ') + '.';

  function bars(id, rows) {
    $(id).innerHTML = rows.map(([name,p]) =>
      '<div class="meter"><span>'+name+'</span><i style="--p:'+p+'%"></i><b>'+p+'%</b></div>').join('');
  }
  $('budget').onchange = () => bars('results', Object.keys(descriptions).filter(k => spaces[k].scores)
    .map(k => [descriptions[k][0], spaces[k].scores[$('budget').selectedIndex]]));
  $('budget').onchange();

  const pad = $('ink'), pen = pad.getContext('2d');
  const raster = document.createElement('canvas');
  raster.width = raster.height = 28;
  const ctx = raster.getContext('2d', {willReadFrequently:true});
  let strokes = [], frames = [], active, deadline, timer, prompt = 0;
  let key = 'classifier', replay, transition;
  const current = () => frames.at(-1);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function trace(context, lines, width) {
    context.lineWidth = width;
    context.lineJoin = context.lineCap = 'round';
    for (const line of lines) {
      context.beginPath();
      context.moveTo(...line[0]);
      for (const p of line) context.lineTo(...p);
      context.stroke();
    }
  }
  // Match Quick Draw's centered, aspect-preserving bitmap convention.
  function bitmap() {
    const points = strokes.flat();
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs), top = Math.min(...ys);
    const w = Math.max(...xs)-left, h = Math.max(...ys)-top;
    const scale = 24 / Math.max(1,w,h);
    ctx.clearRect(0,0,28,28);
    ctx.save();
    ctx.translate(14-w*scale/2,14-h*scale/2);
    ctx.scale(scale,scale);
    ctx.translate(-left,-top);
    trace(ctx, strokes, 2.4/scale);
    ctx.restore();
    const rgba = ctx.getImageData(0,0,28,28).data;
    return Float32Array.from({length:784}, (_,i) => rgba[4*i+3]/255);
  }
  function guess(x) {
    const best = predict(x).slice(0,3);
    bars('guesses',best.map(g => [g.name,Math.round(g.score*100)]));
    const won = best[0].name === classes[prompt];
    $('verdict').textContent = won ? 'Got it! '+best[0].name+'.' : 'My guess is '+best[0].name+'.';
    if (won && deadline) win();
  }
  // A correct guess ends the round: freeze the clock and end the current stroke.
  function win() {
    stop();
    if (active != null) pad.releasePointerCapture(active);
    finish();
    pad.dataset.done = 'yes';
    $('undo').disabled = true;
  }
  function refresh() {
    clearInterval(replay);
    cancelAnimationFrame(transition);
    points = spaces[key].points;
    $('undo').disabled = !strokes.length;
    $('explore').disabled = $('clear').disabled = !frames.length;
    $('replay').disabled = frames.length < 2;
    if (frames.length) guess(current());
    else {
      $('guesses').textContent = 'Waiting for a stroke…';
      $('verdict').textContent = 'The timer starts with your first mark.';
    }
    pad.nextElementSibling.hidden = !!frames.length;
    updateMap();
  }
  function stop() {
    clearInterval(timer);
    deadline = null;
  }
  function clear() {
    stop();
    active = null;
    delete pad.dataset.done;
    strokes = []; frames = [];
    pen.clearRect(0,0,560,560);
    $('clock').textContent = '0:20';
    const word = classes[prompt];
    $('target').textContent = (word === 'eyeglasses' ? '' : /^[aeiou]/.test(word) ? 'an ' : 'a ')+word;
    refresh();
  }
  function finish(e) {
    if (active == null || (e && active !== e.pointerId)) return;
    active = null;
    frames.push(bitmap());
    refresh();
  }
  function tick() {
    const t = Math.max(0,Math.ceil((deadline-Date.now())/1000));
    $('clock').textContent = '0:'+String(t).padStart(2,'0');
    if (!t) {
      finish();
      stop();
      $('verdict').textContent = 'Time’s up! '+$('verdict').textContent;
      pad.dataset.done = 'locked';
      $('undo').disabled = true;
    }
  }
  function point(e) {
    const rect = pad.getBoundingClientRect();
    return [(e.clientX-rect.left)*560/rect.width,(e.clientY-rect.top)*560/rect.height];
  }
  pad.onpointerdown = e => {
    if (active != null || e.button !== 0) return;
    if (pad.dataset.done === 'locked') {
      $('verdict').textContent = 'Time’s up! Clear to retry, or find your drawing below.';
      return;
    }
    if (pad.dataset.done || (!strokes.length && frames.length)) clear();
    delete pad.dataset.done;
    clearInterval(replay);
    if (!deadline) {
      deadline = Date.now()+20000;
      timer = setInterval(tick,150);
    }
    active = e.pointerId;
    pad.setPointerCapture(active);
    pad.nextElementSibling.hidden = true;
    strokes.push([point(e)]);
    trace(pen,[strokes.at(-1)],13);
  };
  let last = 0;
  pad.onpointermove = e => {
    if (active !== e.pointerId) return;
    const line = strokes.at(-1);
    line.push(point(e));
    trace(pen,[line.slice(-2)],13);
    if (performance.now()-last > 110) {
      guess(bitmap());
      last = performance.now();
    }
  };
  pad.onlostpointercapture = finish;
  $('clear').onclick = clear;
  $('skip').onclick = () => {
    prompt = (prompt+1+Math.floor(Math.random()*(classes.length-1)))%classes.length;
    clear();
  };
  $('undo').onclick = () => {
    if (strokes.length <= 1) return clear();
    strokes.pop(); frames.pop();
    pen.clearRect(0,0,560,560);
    trace(pen,strokes,13);
    refresh();
  };

  function thumbnail(x, blue=false) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 28;
    const c = tile.getContext('2d'), img = c.createImageData(28,28);
    x.forEach((v,i) => img.data.set(blue ? [30,75,215,v*255] : [20,20,20,v*255],i*4));
    c.putImageData(img,0,0);
    return tile;
  }
  const tiles = Array.from({length:count},(_,i) => thumbnail(input(image(i))));
  $('example').onclick = () => {
    // A separate hand-authored example keeps the query out of the gallery.
    prompt = 0;
    clear();
    const wheel = x => Array.from({length:49},(_,i) =>
      [x+98*Math.cos(i*Math.PI/24),330+98*Math.sin(i*Math.PI/24)]);
    for (const line of [wheel(135),wheel(425),[[135,330],[232,193],[287,330],[135,330]],
      [[287,330],[373,190],[232,193]],[[425,330],[350,130],[404,130]],[[199,143],[232,193]],[[165,143],[235,143]]]) {
      strokes.push(line);
      trace(pen,[line],13);
      frames.push(bitmap());
    }
    pad.dataset.done = 'yes';
    refresh();
  };
  $('explore').onclick = () => {
    stop();
    if (!pad.dataset.done) pad.dataset.done = 'locked';
    $('undo').disabled = true;
    $('spaces').closest('.atlas').scrollIntoView({block:'start'});
  };

  const map = $('map'), g = map.getContext('2d');
  let scale = 1, dx = 0, dy = 0, drag, points = spaces[key].points;
  let query, marker, trail = [], highlighted = new Set(), positions = [];
  const blue = '#1e4bd7';
  function paint() {
    const w = map.clientWidth, h = map.clientHeight, ratio = Math.min(devicePixelRatio,2);
    if (map.width !== Math.round(w*ratio) || map.height !== Math.round(h*ratio)) {
      map.width = Math.round(w*ratio); map.height = Math.round(h*ratio);
    }
    g.setTransform(ratio,0,0,ratio,0,0);
    g.clearRect(0,0,w,h);
    const size = Math.min(44,Math.sqrt(w*h/count)*.83*Math.sqrt(scale));
    const screen = ([x,y]) => [w/2+dx+x*(w/2-26)*scale,h/2+dy-y*(h/2-26)*scale];
    positions = points.map(screen);
    g.globalAlpha = .52;
    positions.forEach(([x,y],i) => {
      if (x>-size && x<w+size && y>-size && y<h+size) g.drawImage(tiles[i],x-size/2,y-size/2,size,size);
    });
    g.globalAlpha = 1;
    g.strokeStyle = blue;
    g.lineWidth = 1.5;
    for (const i of highlighted) {
      const [x,y] = positions[i];
      g.beginPath(); g.arc(x,y,12,0,2*Math.PI);
      g.fillStyle='white'; g.fill(); g.stroke();
      g.drawImage(tiles[i],x-9,y-9,18,18);
    }
    if (!query) return;
    g.beginPath();
    trail.forEach(p => g.lineTo(...screen(p)));
    g.stroke();
    const [x,y] = screen(query);
    g.beginPath(); g.arc(x,y,23,0,2*Math.PI);
    g.fillStyle = 'white'; g.fill(); g.lineWidth=3; g.stroke();
    g.drawImage(marker,x-17,y-17,34,34);
  }
  function fit() {
    dx = dy = 0;
    scale = query ? 1/Math.max(1,...query.map(Math.abs)) : 1;
    $('inspect').hidden = true;
    paint();
  }
  function updateMap(index = frames.length-1, path = []) {
    const x = frames[index];
    const result = x && locate(key,x);
    query = result?.point;
    marker = x && thumbnail(x,true);
    trail = path;
    if (query && path.length) trail.push(query);
    highlighted = new Set(result?.matches.map(m=>m.i));
    $('position').textContent = x ? 'Stroke '+(index+1)+' / '+frames.length : '';
    $('matches').textContent = x ? '' : 'Draw above or try the example to see your matches.';
    for (const {i,score} of result?.matches || []) {
      const item = document.createElement('div');
      item.append(tiles[i],label(i));
      const value = document.createElement('small');
      value.textContent = score.toFixed(2);
      item.append(value);
      $('matches').append(item);
    }
    fit();
  }
  function select(next) {
    clearInterval(replay);
    cancelAnimationFrame(transition);
    const before = points, old = query;
    key = next;
    const after = spaces[key].points;
    $('explain').textContent = descriptions[key][1];
    for (const btn of $('spaces').children) btn.setAttribute('aria-pressed',btn.value===key);
    updateMap();
    const end = query, start = performance.now();
    function tween(now) {
      const t = reduced.matches ? 1 : Math.min(1,(now-start)/800);
      const a = t*t*(3-2*t);
      const mix = (p,q) => [p[0]*(1-a)+q[0]*a,p[1]*(1-a)+q[1]*a];
      points = t===1 ? after : before.map((p,i)=>mix(p,after[i]));
      if (old && end) query = mix(old,end);
      paint();
      if (t<1) transition = requestAnimationFrame(tween);
    }
    tween(start);
  }
  for (const [id,[name]] of Object.entries(descriptions)) {
    const button = document.createElement('button');
    button.value = id;
    button.textContent = name;
    button.onclick = () => select(id);
    $('spaces').append(button);
  }
  $('replay').onclick = () => {
    clearInterval(replay);
    cancelAnimationFrame(transition);
    points = spaces[key].points;
    let i = 0;
    updateMap(0);
    const path = [query];
    replay = setInterval(() => {
      updateMap(++i,path);
      if (i===frames.length-1) clearInterval(replay);
    },550);
  };
  $('reset').onclick = fit;
  function zoom(factor) {
    const next = Math.min(12,Math.max(.4,scale*factor));
    dx *= next/scale; dy *= next/scale;
    scale = next;
    $('inspect').hidden = true;
    paint();
  }
  $('plus').onclick = () => zoom(1.5);
  $('minus').onclick = () => zoom(1/1.5);
  map.onpointerdown = e => {
    map.setPointerCapture(e.pointerId);
    drag = [e.clientX-dx,e.clientY-dy];
    $('inspect').hidden = true;
  };
  map.onpointermove = e => {
    if (!drag) return;
    dx = e.clientX-drag[0]; dy = e.clientY-drag[1];
    paint();
  };
  map.onlostpointercapture = () => drag = null;
  map.onclick = e => {
    let nearest, distance = 25;
    positions.forEach(([x,y],i) => {
      const d = Math.hypot(x-e.offsetX,y-e.offsetY);
      if (d<distance) { nearest=i; distance=d; }
    });
    if (nearest===undefined) return;
    const tip = $('inspect');
    tip.replaceChildren(thumbnail(input(image(nearest))),label(nearest));
    tip.hidden = false;
  };
  new ResizeObserver(paint).observe(map);
  select(key);
  clear();
})();
