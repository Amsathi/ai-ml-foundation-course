/* Experiment 1: one task (spam or not) solved by rules, by machine learning and by a neural network. */
SIMS['intro-ai'] = host => {
  const { h, s, fill } = UI, M = DATASETS.MESSAGES;
  // ----- rings -----
  const INFO = {
    AI: ['Artificial Intelligence', 'Any system that does a task we connect with human thinking. It may follow hand-written rules or it may learn.', 'Chess engine with fixed rules, route finder, voice assistant'],
    ML: ['Machine Learning', 'AI that learns a pattern from examples instead of following rules written by a person.', 'Spam filter, price prediction, film recommendations'],
    DL: ['Deep Learning', 'Machine learning with neural networks that have several layers. Strong on images, sound and text.', 'Face unlock, speech to text, chatbots']
  };
  const info = h('div', { class: 'info', 'aria-live': 'polite' });
  const rings = s('svg', { viewBox: '0 0 320 300', class: 'rings', role: 'group', 'aria-label': 'AI contains ML, and ML contains deep learning' });
  [['AI', 160, 150, 146, '#400063', 34], ['ML', 160, 178, 104, '#7a2bab', 102], ['DL', 160, 208, 62, '#fec901', 214]].forEach(([k, x, y, r, c, ty]) => {
    const pick = () => { const [t, d, e] = INFO[k]; rings.querySelectorAll('g').forEach(q => q.classList.toggle('on', q === g)); fill(info, h('h4', {}, t), h('p', {}, d), h('p', {}, h('b', {}, 'Examples: '), e)); };
    const g = s('g', { tabindex: 0, role: 'button', 'aria-label': INFO[k][0], onclick: pick, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } } },
      s('circle', { cx: x, cy: y, r, fill: c }), s('text', { x, y: ty, 'text-anchor': 'middle', fill: k === 'DL' ? '#400063' : '#fff' }, k === 'DL' ? 'Deep Learning' : INFO[k][0]));
    rings.append(g); if (k === 'AI') queueMicrotask(pick);
  });

  // ----- same task, three ways: all three really run -----
  const texts = M.map(m => m[0]), y = M.map(m => m[1]), RULES = ['free', 'win', 'won', 'prize', 'cash', 'click', 'offer', 'urgent'];
  const nb = new ML.NaiveBayes().fit(texts, y, 2), vocab = [...nb.vocab];
  const vec = t => { const w = new Set(ML.words(t)); return vocab.map(v => +w.has(v)); };
  const X = texts.map(vec), net = new ML.MLP([vocab.length, 8, 6, 2], { activation: 'tanh', seed: 5 });
  for (let i = 0; i < 80; i++) net.trainEpoch(X, y, 0.1, 6);
  let last = null;

  // ----- the training messages, with the words of the current message marked -----
  const NAMES = ['Normal', 'Spam'], wordsOf = t => [...new Set(ML.words(t))], times = (w, c) => nb.count[c][w] || 0;
  const setBox = h('div', { class: 'dataset', id: 'x1set', hidden: true });
  const setBtn = UI.btn(`Show the ${M.length} training messages`, () => {
    setBox.hidden = !setBox.hidden; setBtn.setAttribute('aria-expanded', String(!setBox.hidden));
    setBtn.textContent = `${setBox.hidden ? 'Show' : 'Hide'} the ${M.length} training messages`;
  }, '', { 'aria-expanded': 'false', 'aria-controls': 'x1set' });
  const drawSet = t => {
    const mine = wordsOf(t), seen = mine.filter(w => nb.vocab.has(w)), unseen = mine.filter(w => !nb.vocab.has(w));
    const marked = m => m.split(' ').map((w, i) => [i ? ' ' : '', seen.includes(ML.words(w)[0]) ? h('mark', {}, w) : w]);
    const lean = w => { const a = times(w, 1), b = times(w, 0); return a > b ? 'Towards spam' : b > a ? 'Towards normal' : 'Neither way'; };
    fill(setBox,
      h('p', {}, 'This is everything the two learning methods have ever read. A person labelled each message. Words from your message are highlighted.'),
      h('div', { class: 'two top' }, [1, 0].map(c => h('div', { class: 'msgs ' + NAMES[c].toLowerCase() }, h('h4', {}, `${NAMES[c]} (${y.filter(v => v === c).length} messages)`), h('ul', {}, M.filter(m => m[1] === c).map(m => h('li', {}, marked(m[0]))))))),
      h('h4', {}, 'How often each word of your message appears'),
      seen.length ? UI.table(['Word', 'In spam', 'In normal', 'What the model learned'], seen.map(w => [w, times(w, 1), times(w, 0), lean(w)])) : h('p', {}, 'None of your words appear in the training messages, so the models have nothing to go on.'),
      seen.length && unseen.length ? h('p', { class: 'hint' }, 'Never seen in training, so ignored: ' + unseen.join(', ') + '.') : null);
  };

  // ----- a look inside the network: which way does each neuron push this message? -----
  // push = the neuron's output x its effect on (spam score - normal score), from the trained weights
  const inside = t => {
    const A = net.forward(vec(t)), [W1, W2, W3] = net.W;
    const e2 = W3[1].map((w, j) => w - W3[0][j]), back = e2.map((e, j) => e * (1 - A[2][j] ** 2));
    const e1 = A[1].map((_, i) => back.reduce((q, b, j) => q + b * W2[j][i], 0)), back1 = e1.map((e, i) => e * (1 - A[1][i] ** 2));
    const seen = wordsOf(t).filter(w => nb.vocab.has(w)).map(w => [w, back1.reduce((q, b, i) => q + b * W1[i][vocab.indexOf(w)], 0)]);
    return { words: seen.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), l1: A[1].map((a, i) => a * e1[i]), l2: A[2].map((a, j) => a * e2[j]) };
  };
  const picture = (t, verdict) => {
    const n = inside(t), H = 190, C = { spam: '#b04a00', normal: '#0a6b52' }, side = v => (v > 0 ? 'spam' : 'normal');
    const ys = k => Array.from({ length: k }, (_, i) => 34 + (H - 44) * (i + .5) / k), top = n.words.slice(0, 5);
    const yw = ys(top.length || 1), y1 = ys(8), y2 = ys(6), mid = 34 + (H - 44) / 2, X = [112, 168, 224, 262];
    const lines = (xa, ya, xb, yb) => ya.map(a => yb.map(b => s('path', { d: `M${xa} ${a}L${xb} ${b}`, stroke: '#574a61', 'stroke-opacity': .22, 'stroke-width': 1 })));
    const dots = (x, yy, v) => { const m = Math.max(...v.map(Math.abs), 1e-9); return v.map((q, i) => { const r = 2.5 + 5 * Math.abs(q) / m, c = C[side(q)]; return s('circle', { cx: x, cy: yy[i], r, fill: q > 0 ? c : '#fff', stroke: c, 'stroke-width': 2 }); }); };
    const count = (v, k) => v.filter(q => side(q) === k).length;
    return h('div', { class: 'peek' },
      s('svg', { viewBox: `0 0 320 ${H}`, role: 'img', 'aria-label': `Inside the network. Layer 1: ${count(n.l1, 'spam')} of 8 neurons push towards spam. Layer 2: ${count(n.l2, 'spam')} of 6 push towards spam. Result: ${verdict}.` },
        [[n.words.length > 5 ? 'Top 5 words' : 'Words', 80], ['Layer 1', X[1]], ['Layer 2', X[2]]].map(([q, x]) => s('text', { x, y: 14, 'text-anchor': 'middle', class: 'cap' }, q)),
        top.length ? lines(X[0], yw, X[1], y1) : null, lines(X[1], y1, X[2], y2), lines(X[2], y2, X[3], [mid]),
        top.length ? top.map(([w, v], i) => s('text', { x: X[0] - 6, y: yw[i] + 5, 'text-anchor': 'end', fill: C[side(v)] }, w)) : s('text', { x: 60, y: mid + 5, 'text-anchor': 'middle' }, 'none known'),
        dots(X[1], y1, n.l1), dots(X[2], y2, n.l2), s('text', { x: X[3] + 4, y: mid + 5, class: 'end' }, verdict)),
      h('p', { class: 'peekkey' }, h('span', {}, h('i', { class: 'spam' }), 'pushes to spam'), h('span', {}, h('i', { class: 'normal' }), 'pushes to normal')),
      h('p', {}, 'Layer 1 mixes the words into small clues. Layer 2 mixes those clues into stronger ones, and they decide. A bigger circle is a stronger push.'));
  };

  const out = h('div', { class: 'three' });
  const run = () => {
    const t = msg.value.trim(); if (!t) { UI.toast('Type a message first.'); return; }
    const hits = ML.words(t).filter(w => RULES.includes(w)), known = ML.words(t).filter(w => nb.vocab.has(w));
    const p1 = nb.proba(t)[1], p2 = net.proba(vec(t))[1], word = p => (p >= .5 ? 'Spam' : 'Normal');
    const strong = known.filter(w => w.length > 2).map(w => [w, nb.wordP(w, 1) / nb.wordP(w, 0)]).sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1])))[0];
    last = { Message: t, 'Rule-based': hits.length ? 'Spam' : 'Normal', 'Machine learning': `${word(p1)} (${UI.pct(p1)} spam)`, 'Neural network': `${word(p2)} (${UI.pct(p2)} spam)` };
    const card = (title, v, why, more) => h('div', { class: 'verdict ' + v.toLowerCase() }, h('h4', {}, title), h('strong', {}, v), h('p', {}, why), more);
    fill(out,
      card('AI: hand-written rules', hits.length ? 'Spam' : 'Normal', hits.length ? 'Matched the rule word "' + hits[0] + '".' : 'No word from the rule list was found.'),
      card('ML: Naive Bayes', word(p1), UI.pct(p1) + ' spam probability. ' + (strong ? `Strongest clue: "${strong[0]}".` : 'It has never seen any of these words, so it is only guessing.')),
      card('DL: neural network', word(p2), UI.pct(p2) + ' spam probability from two hidden layers. ' + (known.length ? '' : 'It has never seen any of these words.'), picture(t, word(p2))));
    drawSet(t);
  };
  const msg = h('textarea', { id: 'x1msg', rows: 2, maxlength: 200 }); msg.value = 'Is the lab free this afternoon';
  const ex = ['Is the lab free this afternoon', 'Claim your recharge reward today', 'You have a new instant loan approved', 'Please submit the project report'];

  // ----- sorting activity -----
  const KIND = { AI: 'AI without learning', ML: 'Classic machine learning', DL: 'Deep learning' };
  const APPS = [ // application, category, reason shown after Check
    ['Traffic light on a fixed timer with an "if ambulance, turn green" rule', 'AI', 'A person wrote the timer and the rule. It learns nothing from data.'],
    ['Predicting house prices from a table of past sales', 'ML', 'It learns from examples in a tidy table, so a simple model is enough.'],
    ['Unlocking a phone with your face', 'DL', 'A face is raw pixels. Many layers are needed to turn pixels into features.'],
    ['Tic-tac-toe program that follows written rules', 'AI', 'Every move comes from rules a person wrote. It never improves by playing.'],
    ['Grouping customers by what they buy', 'ML', 'It finds groups in purchase records by itself. This is clustering, with no labels.'],
    ['Turning speech into text', 'DL', 'Sound is raw and varies with every speaker. Layered networks learn the patterns.'],
    ['Predicting exam results from attendance and marks', 'ML', 'It learns from past students, using only a few numbers for each one.'],
    ['A chatbot that writes essays', 'DL', 'It uses a very large neural network with many layers, trained on huge amounts of text.']
  ];
  const rows = APPS.map(([t, a, why], i) => {
    const v = h('span', { class: 'mark' }), w = h('p', { class: 'reason', hidden: true });
    const e = h('select', { id: 'x1s' + i, 'aria-label': t, onchange: () => { v.textContent = ''; w.hidden = true; } }, [['', 'Choose'], ...Object.entries(KIND)].map(o => h('option', { value: o[0] }, o[1])));
    return { a, e, v, w, why, el: h('li', {}, h('span', {}, t), e, v, w) };
  });
  const res = h('p', { 'aria-live': 'polite' });
  const check = () => {
    let n = 0; rows.forEach(r => { const ok = r.e.value === r.a; n += ok; r.v.textContent = !r.e.value ? 'Not answered' : ok ? 'Correct' : 'Not quite'; r.v.className = 'mark ' + (ok ? 'ok' : 'no'); r.w.hidden = !r.e.value; fill(r.w, h('b', {}, KIND[r.a] + ': '), r.why); });
    res.textContent = `${n} of ${rows.length} correct. These are the usual choices; some products mix methods.` + (rows.some(r => !r.e.value) ? ' Answer the rest to see their reasons.' : '');
  };

  host.append(
    h('section', { class: 'part' }, h('h3', {}, 'How the three fit together'), h('div', { class: 'two' }, rings, info)),
    h('section', { class: 'part' }, h('h3', {}, 'One job, three methods: is this message spam?'),
      UI.badge('real', `All three run in your browser. The two learning methods were trained just now on ${M.length} short messages, so they know only ${vocab.length} words.`),
      h('div', { class: 'field' }, h('label', { for: 'x1msg' }, 'Message'), msg),
      h('div', { class: 'row' }, UI.btn('Compare the three', run, 'main'), ex.map(t => UI.btn(t, () => { msg.value = t; run(); }, 'chip'))), out, h('div', { class: 'row' }, setBtn), setBox),
    h('section', { class: 'part' }, h('h3', {}, 'Sort the applications'), h('ul', { class: 'sorter' }, rows.map(r => r.el)), h('div', { class: 'row' }, UI.btn('Check', check, 'main')), res));
  run();
  return { observe: () => last && { row: last } };
};
