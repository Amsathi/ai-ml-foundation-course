/* Lesson 1.2: data, computing power and algorithm. All three are needed to reach the target. */
SIMS.takeoff = host => {
  const { h, fill, btn } = UI, TARGET = .9, test = M1.spiral(400, 9);
  const DATA = [[20, 'Little: 20'], [100, 'Some: 100'], [500, 'Lots: 500']], POWER = [[5, 'Low: 5 rounds'], [50, 'Medium: 50'], [200, 'High: 200']], ALGO = [['line', 'Simple: one straight line'], ['net', 'Better: neural network']];
  const set = { data: 20, power: 5, algo: 'line' }, tries = []; let last = null, job = 0;
  const label = (l, v) => l.find(q => q[0] === v)[1];
  const control = (title, key, opts) => h('div', { class: 'field' }, h('span', { class: 'label' }, title), UI.seg({ label: title, value: set[key], options: opts, on: v => { set[key] = v; } }).el);
  const plotBox = h('div'), plot = new UI.Plot(plotBox, { label: 'Two groups of dots twisted around each other. The background colour shows what the model predicts.' });
  const res = h('div', { 'aria-live': 'polite' }), log = h('div');
  const show = (d, m) => plot.set({ X: d.X, y: d.y, classes: ['Group A', 'Group B'], features: ['Measurement 1', 'Measurement 2'], region: m && (x => m.proba(x)) });
  const go = btn('Train', train, 'main');
  function train() {
    const me = ++job, s = { ...set }, d = M1.spiral(s.data, 3), m = new ML.MLP(s.algo === 'line' ? [2, 2] : [2, 16, 16, 2], { activation: 'tanh', seed: 2 }); go.disabled = true;
    (function loop() {
      if (me !== job) return; const t = performance.now();
      while (m.epoch < s.power && performance.now() - t < 14) m.trainEpoch(d.X, d.y, .15, 16);
      fill(res, h('p', { class: 'hint' }, `Training: round ${m.epoch} of ${s.power}`)); if (m.epoch < s.power) { requestAnimationFrame(loop); return; }
      go.disabled = false; const a = m.accuracy(test.X, test.y), ok = a >= TARGET; show(d, m);
      const row = [label(DATA, s.data), label(POWER, s.power), label(ALGO, s.algo), UI.pct(a)];
      last = { Data: row[0], 'Computing power': row[1], Algorithm: row[2], 'Score on new dots': row[3] };
      if (!tries.some(q => q.join() === row.join())) tries.unshift(row);
      fill(res, h('p', { class: ok ? 'good' : 'warn' }, ok ? `${row[3]} on new dots. Target reached. Look at which controls you had to raise.` : `${row[3]} on new dots. The target is ${UI.pct(TARGET)}. Guessing would score about 50%.`));
      fill(log, h('h3', {}, 'Your tries'), UI.table(['Data', 'Computing power', 'Algorithm', 'Score'], tries));
    })();
  }
  host.append(UI.badge('real', 'A real model trains in your browser each time. The dots are practice data. The score uses 400 dots the model has not seen.'),
    h('div', { class: 'bench' }, h('div', { class: 'controls' }, control('Data: examples to learn from', 'data', DATA), control('Computing power: rounds of training', 'power', POWER), control('Algorithm', 'algo', ALGO), go, res), h('div', { class: 'stage' }, plotBox, h('p', { class: 'hint' }, 'The background shows which group the model would choose at each place.'))), log);
  show(M1.spiral(20, 3));
  return { observe: () => last && { row: last, canvas: plot.c }, missing: 'Press Train first.', destroy() { job++; plot.destroy(); } };
};
