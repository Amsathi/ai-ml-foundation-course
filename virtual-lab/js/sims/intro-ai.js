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
  const out = h('div', { class: 'three' });
  const run = () => {
    const t = msg.value.trim(); if (!t) { UI.toast('Type a message first.'); return; }
    const hits = ML.words(t).filter(w => RULES.includes(w)), known = ML.words(t).filter(w => nb.vocab.has(w));
    const p1 = nb.proba(t)[1], p2 = net.proba(vec(t))[1], word = p => (p >= .5 ? 'Spam' : 'Normal');
    const strong = known.filter(w => w.length > 2).map(w => [w, nb.wordP(w, 1) / nb.wordP(w, 0)]).sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1])))[0];
    last = { Message: t, 'Rule-based': hits.length ? 'Spam' : 'Normal', 'Machine learning': `${word(p1)} (${UI.pct(p1)} spam)`, 'Neural network': `${word(p2)} (${UI.pct(p2)} spam)` };
    const card = (title, v, why) => h('div', { class: 'verdict ' + v.toLowerCase() }, h('h4', {}, title), h('strong', {}, v), h('p', {}, why));
    fill(out,
      card('AI: hand-written rules', hits.length ? 'Spam' : 'Normal', hits.length ? 'Matched the rule word "' + hits[0] + '".' : 'No word from the rule list was found.'),
      card('ML: Naive Bayes', word(p1), UI.pct(p1) + ' spam probability. ' + (strong ? `Strongest clue: "${strong[0]}".` : 'It has never seen any of these words, so it is only guessing.')),
      card('DL: neural network', word(p2), UI.pct(p2) + ' spam probability from two hidden layers. ' + (known.length ? '' : 'It has never seen any of these words.')));
  };
  const msg = h('textarea', { id: 'x1msg', rows: 2, maxlength: 200 }); msg.value = 'Is the lab free this afternoon';
  const ex = ['Is the lab free this afternoon', 'Claim your recharge reward today', 'You have a new instant loan approved', 'Please submit the project report'];

  // ----- sorting activity -----
  const APPS = [['Traffic light on a fixed timer with an "if ambulance, turn green" rule', 'AI'], ['Predicting house prices from a table of past sales', 'ML'], ['Unlocking a phone with your face', 'DL'], ['Tic-tac-toe program that follows written rules', 'AI'], ['Grouping customers by what they buy', 'ML'], ['Turning speech into text', 'DL'], ['Predicting exam results from attendance and marks', 'ML'], ['A chatbot that writes essays', 'DL']];
  const rows = APPS.map(([t, a], i) => { const v = h('span', { class: 'mark' }); const e = h('select', { id: 'x1s' + i, 'aria-label': t, onchange: () => { v.textContent = ''; } }, [['', 'Choose'], ['AI', 'AI without learning'], ['ML', 'Classic machine learning'], ['DL', 'Deep learning']].map(o => h('option', { value: o[0] }, o[1]))); return { a, e, v, el: h('li', {}, h('span', {}, t), e, v) }; });
  const res = h('p', { 'aria-live': 'polite' });
  const check = () => {
    let n = 0; rows.forEach(r => { const ok = r.e.value === r.a; n += ok; r.v.textContent = !r.e.value ? 'Not answered' : ok ? 'Correct' : 'Try again'; r.v.className = 'mark ' + (ok ? 'ok' : 'no'); });
    res.textContent = `${n} of ${rows.length} correct. These are the usual choices; some products mix methods.`;
  };

  host.append(
    h('section', { class: 'part' }, h('h3', {}, 'How the three fit together'), h('div', { class: 'two' }, rings, info)),
    h('section', { class: 'part' }, h('h3', {}, 'One job, three methods: is this message spam?'),
      UI.badge('real', `All three run in your browser. The two learning methods were trained just now on ${M.length} short messages, so they know only ${vocab.length} words.`),
      h('div', { class: 'field' }, h('label', { for: 'x1msg' }, 'Message'), msg),
      h('div', { class: 'row' }, UI.btn('Compare the three', run, 'main'), ex.map(t => UI.btn(t, () => { msg.value = t; run(); }, 'chip'))), out),
    h('section', { class: 'part' }, h('h3', {}, 'Sort the applications'), h('ul', { class: 'sorter' }, rows.map(r => r.el)), h('div', { class: 'row' }, UI.btn('Check', check, 'main')), res));
  run();
  return { observe: () => last && { row: last } };
};
