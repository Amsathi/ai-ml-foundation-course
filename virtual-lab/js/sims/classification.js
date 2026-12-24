/* Experiment 4: KNN, Decision Tree and Logistic Regression on the same split. */
SIMS.classification = host => {
  const { h, fill } = UI; let key = 'irisSepal', algo = 'knn', seed = 1, sp, model, ev, tr, probe = null, runs = [], bars, moved;
  const NAMES = { knn: 'KNN', tree: 'Decision Tree', log: 'Logistic Regression' }, d = () => DATASETS.DATA[key];
  const stage = h('div', { class: 'stage' }), out = h('div', { 'aria-live': 'polite' }), params = h('div');
  const plot = new UI.Plot(stage, { label: 'Decision regions of the trained model', onTap: p => { if (!model) return UI.toast('Press Train and test first.'); probe = p; draw(); } });
  const bc = h('canvas', { role: 'img', 'aria-label': 'Training and test accuracy of each run' }), bbox = h('div', { class: 'chart small', hidden: true }, bc); stage.append(out, bbox);
  const k = UI.slider({ id: 'x4k', label: 'Neighbours, K', min: 1, max: 25, step: 1, value: 5, on: clear });
  k.input.setAttribute('aria-describedby', 'x4kcue');
  k.el.append(h('div', { class: 'ends', id: 'x4kcue' }, h('span', {}, h('b', {}, 'Low K'), ' memorises noise (overfitting)'), h('span', {}, h('b', {}, 'High K'), ' gives smoother guesses')));
  const dep = UI.slider({ id: 'x4d', label: 'Maximum depth', min: 1, max: 10, step: 1, value: 3, on: clear });
  const ep = UI.slider({ id: 'x4e', label: 'Epochs', min: 10, max: 500, step: 10, value: 200, on: clear }), lr = UI.slider({ id: 'x4l', label: 'Learning rate', min: .05, max: 2, step: .05, value: .5, on: clear });
  const share = UI.slider({ id: 'x4t', label: 'Data kept for testing', min: 10, max: 50, step: 5, value: 30, fmt: v => v + '%', on: clear });
  const ds = UI.select({ id: 'x4s', label: 'Dataset', value: key, options: ['irisSepal', 'irisPetal', 'students', 'fruits', 'moons', 'circles', 'xor'].map(q => [q, DATASETS.DATA[q].name]), on: v => { key = v; runs = []; clear(); } });
  const al = UI.seg({ label: 'Algorithm', value: algo, options: [['knn', 'KNN'], ['tree', 'Decision Tree'], ['log', 'Logistic']], on: v => { algo = v; clear(); } });
  const src = h('p', { class: 'hint' }), setting = () => ({ knn: 'K = ' + k.value, tree: 'depth ' + dep.value, log: `${ep.value} epochs, rate ${lr.value}` }[algo]);
  const cut = () => { const s = d(); sp = ML.split(s.X, s.y, share.value / 100, seed); }; // the split is shown before training too
  const values = { id: 'values', afterDatasetsDraw(c) { // writes each value inside the end of its bar
    const g = c.ctx; g.save(); g.font = '600 12px "Red Hat Text", system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
    c.data.datasets.forEach((s, i) => c.getDatasetMeta(i).data.forEach((b, j) => { g.fillStyle = s.ink; g.fillText(s.data[j] + '%', b.x - 6, b.y + 1); })); g.restore();
  } };
  function clear() { model = probe = moved = null; cut(); draw(); }
  function train() {
    const s = d(), n = s.classes.length; cut();
    model = { knn: () => new ML.KNN({ k: k.value }), tree: () => new ML.DecisionTree({ maxDepth: dep.value }), log: () => new ML.Logistic({ lr: lr.value, epochs: ep.value }) }[algo]().fit(sp.train.X, sp.train.y, n);
    ev = ML.evaluate(model, sp.test.X, sp.test.y, n); tr = ML.evaluate(model, sp.train.X, sp.train.y, n);
    const last = runs[runs.length - 1], run = { name: NAMES[algo], setting: setting(), share: share.value, seed, train: tr.accuracy, test: ev.accuracy };
    moved = last && last.seed !== seed && ['name', 'setting', 'share'].every(q => last[q] === run[q]) ? last : null; // only the split changed
    runs.push(run); runs = runs.slice(-6); draw();
  }
  function draw() {
    const s = d(); src.textContent = s.source; fill(params, { knn: [k.el], tree: [dep.el], log: [ep.el, lr.el] }[algo]);
    plot.set({ X: s.X, y: s.y, classes: s.classes, features: s.features, region: model && (x => model.proba(x)), outline: new Set(sp.test.ids), probe });
    bbox.hidden = !runs.length;
    if (runs.length) {
      if (!bars) bars = UI.chart(bc, { type: 'bar', data: { labels: [], datasets: [['Training accuracy', '#400063', '#fff'], ['Test accuracy', '#fec901', '#400063']].map(([label, c, ink]) => ({ label, ink, data: [], backgroundColor: c, borderColor: '#400063', borderWidth: 1, maxBarThickness: 20 })) }, plugins: [values], options: { indexAxis: 'y', scales: { x: { min: 0, max: 100, title: { display: true, text: 'Accuracy (%) of your last runs' } } }, plugins: { legend: { position: 'top', align: 'start', labels: { boxWidth: 14 } } } } });
      bars.data.labels = runs.map(r => [r.name, `${r.setting}, split ${r.seed}`]); ['train', 'test'].forEach((q, i) => { bars.data.datasets[i].data = runs.map(r => +(r[q] * 100).toFixed(1)); }); bbox.style.height = 100 + runs.length * 56 + 'px'; bars.resize(); bars.update();
    }
    if (!model) { fill(out, h('p', {}, 'Press Train and test to build the model. It learns from the plain points only. The outlined points are kept back to test it.')); return; }
    const gap = tr.accuracy - ev.accuracy;
    const cm = h('table', { class: 'cm' }, h('caption', {}, 'Confusion matrix (rows: actual, columns: predicted)'), h('thead', {}, h('tr', {}, h('td'), s.classes.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, ev.cm.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, s.classes[i]), r.map((v, j) => h('td', { class: i === j ? 'hit' : v ? 'miss' : '' }, v))))));
    const side = (name, cls, e) => h('div', { class: cls }, h('span', {}, name), h('strong', {}, UI.pct(e.accuracy)), h('div', { class: 'track', 'aria-hidden': 'true' }, h('i', { style: `width:${e.accuracy * 100}%` })), h('small', {}, `${e.correct} of ${e.total} correct`));
    fill(out, h('div', { class: 'versus' }, side('Training accuracy', 'tr', tr), side('Test accuracy', 'te', ev)),
      moved && h('p', { class: 'answer' }, `New split: different points are outlined now. Test accuracy ${moved.test === ev.accuracy ? 'stayed at' : `went from ${UI.pct(moved.test)} to`} ${UI.pct(ev.accuracy)}, and only the split changed.`),
      algo === 'tree' && h('p', { class: 'hint' }, `This tree has ${model.leaves} leaves.`),
      gap > .1 ? h('p', { class: 'warn' }, 'Training accuracy is much higher than test accuracy. This is a sign of overfitting.') : null,
      probe && h('p', { class: 'answer' }, `New point: ${s.classes[model.predict(probe)]}. ` + model.proba(probe).map((p, i) => `${s.classes[i]} ${UI.pct(p)}`).join(', ')),
      h('div', { class: 'scroll' }, cm), UI.table(['Class', 'Precision', 'Recall'], ev.perClass.map((p, i) => [s.classes[i], UI.pct(p.precision), UI.pct(p.recall)])));
  }
  host.append(UI.badge('real', 'The chosen algorithm is trained in your browser. Every score is counted from the points on the chart.'), h('div', { class: 'bench' }, h('div', { class: 'controls' }, ds.el, src, al.el, params, share.el,
    h('div', { class: 'row' }, UI.btn('Train and test', train, 'main'), UI.btn('New split', () => { seed++; train(); }))), stage));
  clear();
  return {
    observe: () => model && { canvas: plot.c, row: { Dataset: d().name, Algorithm: NAMES[algo], Setting: `${setting()}, split ${seed}`, 'Train accuracy': UI.pct(tr.accuracy), 'Test accuracy': `${UI.pct(ev.accuracy)} (${ev.correct}/${ev.total})` } },
    destroy() { plot.destroy(); bars && bars.destroy(); }
  };
};
