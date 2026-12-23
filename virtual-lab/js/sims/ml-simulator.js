/* Experiment 2: nearest-centroid classifier (with labels) and K-means (without labels). */
SIMS['ml-simulator'] = host => {
  const { h, fill } = UI; let mode = 'sup', key = 'irisPetal', model = null, sp = null, ev = null, km = null, probe = null, timer = null, seed = 1;
  const opts = ['fruits', 'irisPetal', 'irisSepal', 'students', 'moons'].map(k => [k, DATASETS.DATA[k].name]);
  const d = () => DATASETS.DATA[key];
  const stage = h('div', { class: 'stage' }), out = h('div', { 'aria-live': 'polite' }), panel = h('div', { class: 'controls' }), badge = h('div');
  const plot = new UI.Plot(stage, { label: 'Scatter plot of the selected dataset', onTap: p => { probe = p; if (mode === 'sup' && !model) UI.toast('Train the model first.'); draw(); } });
  stage.append(out);
  const ds = UI.select({ id: 'x2d', label: 'Dataset', options: opts, value: key, on: v => { key = v; reset(); } });
  const share = UI.slider({ id: 'x2t', label: 'Data kept for testing', min: 10, max: 50, step: 5, value: 30, fmt: v => v + '%', on: () => reset() });
  const k = UI.slider({ id: 'x2k', label: 'Number of groups, K', min: 2, max: 6, step: 1, value: 3, on: () => reset() });
  const seg = UI.seg({ label: 'Learning type', value: mode, options: [['sup', 'Supervised'], ['uns', 'Unsupervised']], on: v => { mode = v; reset(); } });
  const stop = () => { clearInterval(timer); timer = null; };
  function reset() {
    stop(); model = ev = km = probe = null;
    fill(panel, seg.el, ds.el, mode === 'sup' ? [share.el, h('div', { class: 'row' }, UI.btn('Train model', train, 'main'))]
      : [k.el, h('div', { class: 'row' }, UI.btn('Step', () => { stop(); step(); }, 'main'), UI.btn('Run to the end', run), UI.btn('New start', () => { seed++; reset(); step(); }))], h('p', { class: 'hint' }, d().source));
    fill(badge, UI.badge('real', mode === 'sup' ? 'The model is trained and tested in your browser. Accuracy is counted from the test points.' : 'K-means runs in your browser. The labels stay hidden from it.'));
    draw();
  }
  function train() {
    const s = d(); sp = ML.split(s.X, s.y, share.value / 100, 1); model = new ML.NearestCentroid().fit(sp.train.X, sp.train.y, s.classes.length);
    ev = ML.evaluate(model, sp.test.X, sp.test.y, s.classes.length); draw();
  }
  function step() { if (!km) km = new ML.KMeans(d().X, k.value, seed); else if (!km.step()) stop(); draw(); }
  function run() { stop(); if (!km || km.done) { km = null; } step(); timer = setInterval(step, 450); }
  function draw() {
    const s = d();
    if (mode === 'sup') {
      plot.set({ X: s.X, y: s.y, classes: s.classes, features: s.features, region: model && (x => model.proba(x)), hollow: model && new Set(sp.test.ids), centres: model && model.centroids, probe: model && probe });
      fill(out, model ? [UI.stats([['Test accuracy', UI.pct(ev.accuracy), `${ev.correct} of ${ev.total} test points correct`], ['Training points', sp.train.y.length], ['Test points', ev.total]]),
        h('p', {}, probe ? `New point (${UI.num(probe[0], 1)}, ${UI.num(probe[1], 1)}): the closest centre is ${s.classes[model.predict(probe)]}.` : 'Tap the plot to predict a new point. The crosses are the class centres.')]
        : h('p', {}, 'Press Train model. The model will find the centre of each class.'));
    } else {
      plot.set({ X: s.X, y: km ? km.labels : s.y, classes: Array.from({ length: k.value }, (_, i) => 'Group ' + (i + 1)), features: s.features, plain: !km, centres: km && km.centres() });
      fill(out, km ? [UI.stats([['Round', km.iter], ['Inertia', UI.num(km.inertia, 1), 'lower = tighter groups'], ['Match with real labels', km.done ? UI.pct(ML.purity(km.labels, s.y, k.value)) : 'after it stops']]),
        h('p', {}, km.done ? 'Finished: no point changed group. The match shows how pure each group is when we reveal the labels. It rises as K rises, so compare only equal K.' : 'Centres are still moving. Press Step again.')]
        : h('p', {}, 'Labels are hidden. Press Step to place the centres and form the first groups.'));
    }
  }
  host.append(badge, h('div', { class: 'bench' }, panel, stage)); reset();
  return {
    observe: () => mode === 'sup' ? (model && { canvas: plot.c, row: { Method: 'Supervised (nearest centroid)', Dataset: d().name, Setting: share.value + '% test', Result: `Accuracy ${UI.pct(ev.accuracy)} (${ev.correct}/${ev.total})` } })
      : (km && { canvas: plot.c, row: { Method: 'Unsupervised (K-means)', Dataset: d().name, Setting: 'K = ' + k.value, Result: `Inertia ${UI.num(km.inertia, 1)} after ${km.iter} rounds` + (km.done ? `, match ${UI.pct(ML.purity(km.labels, d().y, k.value))}` : ' (not finished)') } }),
    destroy() { stop(); plot.destroy(); }
  };
};
