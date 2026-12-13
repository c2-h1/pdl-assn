// Builds the page from CONTENT (content.js). You shouldn't need to edit this file to change text.
(() => {
  const C = CONTENT;
  const sub = ['₁', '₂', '₃', '₄'];
  const attr = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const get = path => {
    const value = path.split('.').reduce((obj, key) => obj?.[key], C);
    if (value === undefined) console.warn('content.js is missing', path);
    return value;
  };
  const inline = text => String(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');

  function figure(name) {
    const f = C.figures[name];
    if (!f) return console.warn('content.js has no figure named', name), '';
    const html = '<figure class="paper"><a href="' + attr(f.src) + '" aria-label="Open full size figure">'
      + '<img loading="lazy" src="' + attr(f.src) + '" alt="' + attr(f.alt || f.caption) + '"></a>'
      + '<figcaption>' + inline(f.caption) + '<small><a href="' + attr(f.url) + '">' + f.source + '</a></small></figcaption></figure>';
    return f.collapsed ? '<details class="dropout-source"><summary>' + f.collapsed + '</summary>' + html + '</details>' : html;
  }

  let quizCount = 0;
  function quiz(name) {
    const q = C.quizzes[name];
    if (!q) return console.warn('content.js has no quiz named', name), '';
    const number = String(++quizCount).padStart(2, '0');
    return '<section class="quiz" data-quiz="' + name + '" aria-labelledby="quiz-' + name + '">'
      + '<small class="quiz-kicker">' + C.quizText.label + ' ' + number + '</small>'
      + '<h3 id="quiz-' + name + '">' + q.topic + '</h3>'
      + '<p class="prompt">' + inline(q.question) + '</p></section>';
  }

  function block(text) {
    let m;
    if ((m = text.match(/^\{\{\s*quiz\s+(\S+)\s*\}\}$/))) return quiz(m[1]);
    if ((m = text.match(/^\{\{\s*figure\s+(\S+)\s*\}\}$/))) return figure(m[1]);
    if ((m = text.match(/^\{\{\s*(\S+)\s*\}\}$/))) {
      const template = document.getElementById('tpl-' + m[1]);
      if (!template) console.warn('No widget named', m[1]);
      return template ? template.innerHTML : '';
    }
    if ((m = text.match(/^(#{2,3})\s+(.*?)(?:\s*\{#([\w-]+)\})?$/))) {
      const tag = 'h' + m[1].length;
      return '<' + tag + (m[3] ? ' id="' + m[3] + '"' : '') + '>' + inline(m[2]) + '</' + tag + '>';
    }
    if (text.startsWith('<')) return text;
    return '<p>' + inline(text.replace(/\s*\n\s*/g, ' ')) + '</p>';
  }

  document.title = C.title;
  document.querySelector('article').innerHTML = C.essay.trim().split(/\n\s*\n/).map(b => block(b.trim())).join('\n');

  // Chapter links
  document.querySelector('.chapters').insertAdjacentHTML('afterbegin',
    C.chapters.map(c => '<a href="#' + c.id + '">' + c.label + '</a>').join(''));

  // Next-token frames
  const frames = document.querySelector('.token-frames');
  if (frames) frames.innerHTML = C.nextToken.frames.map(f =>
    '<div class="token-frame"><div class="sentence">' + f.context + ' <span class="landing">' + f.candidates[0][0] + '</span></div>'
    + '<ol class="candidates" aria-label="' + attr(C.nextToken.listLabel) + '">'
    + f.candidates.map(([word, p]) => '<li style="--prob:' + p + '%"><span>' + word + '</span><b>' + p + '%</b></li>').join('')
    + '</ol></div>').join('');

  // CLIP matrix headings and cells
  const matrix = document.querySelector('.matrix');
  if (matrix) {
    const pairs = C.clip.pairs;
    matrix.innerHTML = '<span></span>'
      + pairs.map((p, i) => '<b>“' + p.caption + '”<small>T' + sub[i] + '</small></b>').join('')
      + pairs.map((p, i) => '<b class="sample"><i>' + p.digit + '</i>I' + sub[i] + '</b>'
        + pairs.map((_, j) => '<button data-cell="' + (i * pairs.length + j) + '"></button>').join('')).join('');
  }

  // Fill every element marked with data-text / data-label
  document.querySelectorAll('[data-text]').forEach(el => {
    const value = get(el.dataset.text);
    if (value !== undefined) el.innerHTML = inline(value);
  });
  document.querySelectorAll('[data-label]').forEach(el => {
    const value = get(el.dataset.label);
    if (value !== undefined) el.setAttribute('aria-label', value);
  });
})();
