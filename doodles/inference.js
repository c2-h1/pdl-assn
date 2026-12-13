// Tiny CPU implementation of the PyTorch layers in train.py. Works over file://.
const sketchModel = (() => {
  const {classes, images, spaces} = DOODLES;
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const floats = s => new Float32Array(bytes(s).buffer);
  const pixels = bytes(images);
  const count = pixels.length / 784;
  const label = i => classes[Math.floor(i * classes.length / count)];
  const image = i => pixels.subarray(i * 784, (i + 1) * 784);
  const input = p => Float32Array.from(p, x => x / 255);
  function normalize(x) {
    const norm = Math.hypot(...x) || 1;
    return x.map(v => v / norm);
  }

  function linear(x, w, bias) {
    return bias.map((b, row) => {
      let sum = b;
      for (let i = 0, j = row * x.length; i < x.length; i++) sum += x[i] * w[j+i];
      return sum;
    });
  }

  // Stride 2, zero padding, channel-first, followed by ReLU.
  function conv(x, w, bias, size, kernel) {
    const half = size / 2, pad = kernel >> 1;
    const result = new Float32Array(half * half * bias.length);
    for (let i = 0; i < result.length; i++) {
      const channel = Math.floor(i / (half * half));
      const left = (i % half) * 2 - pad;
      const top = (Math.floor(i / half) % half) * 2 - pad;
      let sum = bias[channel], k = channel * (w.length / bias.length);
      for (let offset = 0; offset < x.length; offset += size * size) {
        for (let r = top; r < top + kernel; r++) {
          for (let c = left; c < left + kernel; c++, k++) {
            if (r >= 0 && r < size && c >= 0 && c < size) sum += w[k] * x[offset + r * size + c];
          }
        }
      }
      result[i] = Math.max(0, sum);
    }
    return result;
  }

  function encode(key, x) {
    if (key === 'pixels') return x;
    const [a,b,c,d,e,f] = spaces[key].layers;
    return linear(conv(conv(x,a,b,28,5),c,d,14,3),e,f);
  }
  function predict(x) {
    const w = spaces.classifier.layers;
    const logits = linear(encode('classifier', x), w[6], w[7]);
    const max = Math.max(...logits);
    const exp = logits.map(t => Math.exp(t - max));
    const total = exp.reduce((a,b) => a+b);
    return classes.map((name,i) => ({name, score:exp[i]/total})).sort((a,b) => b.score-a.score);
  }

  function project(key, v) {
    const [axes, center] = spaces[key].axes;
    return linear(v, axes, center.map(t => -t));
  }
  for (const [key, space] of Object.entries(spaces)) {
    space.layers = space.weights?.map(floats);
    space.axes = space.projection.map(floats);
    const z = space.vectors && floats(space.vectors);
    space.refs = Array.from({length: count}, (_,i) =>
      z ? z.subarray(i*64,(i+1)*64) : normalize(input(image(i))));
    space.points = space.refs.map(v => project(key, v));
  }

  function locate(key, x) {
    const v = normalize(encode(key, x));
    const matches = spaces[key].refs.map((ref,i) => {
      let score = 0;
      for (let j = 0; j < v.length; j++) score += v[j] * ref[j];
      return {i, score};
    }).sort((a,b) => b.score-a.score).slice(0,5);
    return {point:project(key,v), matches};
  }
  return {predict, locate, spaces, count, label, image, input};
})();
