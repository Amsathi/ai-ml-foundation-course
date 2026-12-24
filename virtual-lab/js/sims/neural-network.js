/* Experiment 5: build and train a small neural network. */
SIMS['neural-network'] = host => {
  const { h, s, fill } = UI; let key = 'xor', hidden = [4], net, sp, hist = [], probe = null, raf = 0, target = 0, dead = false;
  const d = () => DATASETS.DATA[key], stage = h('div', { class: 'stage' }), out = h('div', { 'aria-live': 'off' }), layers = h('div', { class: 'layers' });
  const svg = s('svg', { class: 'net', role: 'img', 'aria-label': 'Diagram of the network' }), svgBox = h('div', {}, svg);
  stage.append(svgBox, h('p', { class: 'hint' }, 'Blue lines are positive weights, orange lines are negative. Thicker means stronger. Tap the plot below to send a point through.'));
  const plot = new UI.Plot(stage, { label: 'What the network predicts at each position', onTap: p => { probe = p; draw(); } });
  const lc = h('canvas', { role: 'img', 'aria-label': 'Loss during training' }); stage.append(out, h('div', { class: 'chart small' }, lc));
  const loss = UI.chart(lc, { type: 'line', data: { labels: [], datasets: [{ label: 'Training loss', data: [], borderColor: '#1f5fd6' }, { label: 'Test loss', data: [], borderColor: '#e0700b', borderDash: [6, 4] }].map(q => Object.assign(q, { borderWidth: 2.5, pointRadius: 0 })) }, options: { scales: { x: { title: { display: true, text: 'Epoch' }, ticks: { maxTicksLimit: 8 } }, y: { beginAtZero: true, title: { display: true, text: 'Loss' } } } } });
  const RATES = [.001, .003, .01, .03, .1, .3, 1, 3];
  const lr = UI.slider({ id: 'x5l', label: 'Learning rate', min: 0, max: 7, step: 1, value: 4, fmt: v => RATES[v] });
  const ep = UI.slider({ id: 'x5e', label: 'Epochs per run', min: 50, max: 1000, step: 50, value: 200 });
  const act = UI.select({ id: 'x5a', label: 'Activation', options: [['tanh', 'tanh'], ['relu', 'ReLU'], ['sigmoid', 'sigmoid']], on: reset });
  const ds = UI.select({ id: 'x5d', label: 'Dataset', value: key, options: ['xor', 'circles', 'moons', 'spiral'].map(k => [k, DATASETS.DATA[k].name]), on: v => { key = v; probe = null; reset(); } });
  const go = UI.btn('Train', () => (raf ? pause() : train()), 'main');
  const pause = () => { cancelAnimationFrame(raf); raf = 0; go.textContent = net.epoch ? 'Continue training' : 'Train'; };
  let seed = 1;
  function reset() {
    cancelAnimationFrame(raf); raf = 0; dead = false; hist = []; sp = ML.split(d().X, d().y, .3, 1); net = new ML.MLP([2, ...hidden, 2], { activation: act.value, seed });
    go.textContent = 'Train'; log(); fillLayers(); draw();
  }
  const log = () => hist.push([net.epoch, net.loss(sp.train.X, sp.train.y), net.loss(sp.test.X, sp.test.y)]);
  function train() {
    if (dead) { UI.toast('The weights became too large. Press New random weights, then use a smaller learning rate.'); return; }
    target = net.epoch + ep.value; go.textContent = 'Pause';
    (function loop() {
      for (let i = 0; i < 4 && net.epoch < target; i++) net.trainEpoch(sp.train.X, sp.train.y, RATES[lr.value], 16);
      log(); const L = hist[hist.length - 1][1]; if (!isFinite(L)) { dead = true; hist.pop(); }
      draw(); if (net.epoch < target && !dead) raf = requestAnimationFrame(loop); else pause();
    })();
  }
  function fillLayers() {
    const b = (t, label, off, f) => h('button', { type: 'button', class: 'sq', 'aria-label': label, disabled: off, onclick: f }, t);
    fill(layers, h('div', { class: 'lab' }, h('span', {}, `Hidden layers: ${hidden.length}`), b('−', 'Remove a layer', !hidden.length, () => { hidden.pop(); reset(); }), b('+', 'Add a layer', hidden.length > 3, () => { hidden.push(4); reset(); })),
      hidden.map((n, i) => h('div', { class: 'lab' }, h('span', {}, `Layer ${i + 1}: ${n} neurons`), b('−', `Remove a neuron from layer ${i + 1}`, n < 2, () => { hidden[i]--; reset(); }), b('+', `Add a neuron to layer ${i + 1}`, n > 7, () => { hidden[i]++; reset(); }))));
  }
  function drawNet() {
    const z = net.sizes, W = Math.max(300, svgBox.clientWidth || 600), H = Math.max(150, Math.max(...z) * 34 + 34), x = l => 40 + l * (W - 100) / (z.length - 1), y = (l, i) => 22 + (H - 40) * (i + .5) / z[l];
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px'; const A = probe && !dead ? net.forward(probe) : null, mx = Math.max(1, ...net.W.flat(2).map(Math.abs)), e = [], n = [];
    net.W.forEach((w, l) => w.forEach((r, i) => r.forEach((v, j) => e.push(s('line', { x1: x(l), y1: y(l, j), x2: x(l + 1), y2: y(l + 1, i), stroke: v >= 0 ? '#1f5fd6' : '#e0700b', 'stroke-width': .4 + 5 * Math.abs(v) / mx, 'stroke-opacity': .65 })))));
    z.forEach((c, l) => { for (let i = 0; i < c; i++) {
      const a = A && A[l][i], lab = l === 0 ? ['x1', 'x2'][i] : l === z.length - 1 ? 'AB'[i] : '';
      n.push(s('circle', { cx: x(l), cy: y(l, i), r: 14, fill: '#fff', stroke: '#400063', 'stroke-width': 2 }));
      n.push(s('text', { x: x(l), y: y(l, i) + 4.5, 'text-anchor': 'middle' }, A ? a.toFixed(1).replace("-0.0", "0.0") : lab));
      if (l === z.length - 1) n.push(s('text', { x: x(l) + 20, y: y(l, i) + 5 }, A ? 'AB'[i] : '')); 
    } });
    fill(svg, e, n);
  }
  function draw() {
    const q = d(); drawNet(); plot.set({ X: q.X, y: q.y, classes: q.classes, features: q.features, region: dead ? null : x => net.proba(x), hollow: new Set(sp.test.ids), probe });
    loss.data.labels = hist.map(v => v[0]); loss.data.datasets[0].data = hist.map(v => v[1]); loss.data.datasets[1].data = hist.map(v => v[2]); loss.update();
    const L = hist[hist.length - 1];
    fill(out, UI.stats([['Epoch', net.epoch], ['Training accuracy', dead ? 'stopped' : UI.pct(net.accuracy(sp.train.X, sp.train.y))], ['Test accuracy', dead ? 'stopped' : UI.pct(net.accuracy(sp.test.X, sp.test.y)), `${sp.test.y.length} test points`], ['Training loss', L ? UI.num(L[1], 3) : 'n/a']]),
      dead ? h('p', { class: 'warn' }, 'Training broke down because the weights grew too large. Press New random weights and use a smaller learning rate.') : !net.epoch ? h('p', {}, 'The weights are random, so the network is only guessing. Press Train.') : null,
      probe && !dead && h('p', { class: 'answer' }, `Your point: ${q.classes[net.predict(probe)]} with probability ${UI.pct(Math.max(...net.proba(probe)))}.`));
  }
  host.append(UI.badge('real', 'The network is trained in your browser by backpropagation. Nothing is pre-recorded.'), h('div', { class: 'bench' }, h('div', { class: 'controls' }, ds.el, layers, act.el, lr.el, ep.el,
    h('div', { class: 'row' }, go, UI.btn('New random weights', () => { seed++; reset(); }))), stage));
  reset(); const ro = new ResizeObserver(() => drawNet()); ro.observe(svgBox);
  return {
    observe: () => net.epoch > 0 && !dead && { canvas: plot.c, row: { Dataset: d().name, Network: net.sizes.join('-'), Activation: act.value, 'Learning rate': RATES[lr.value], Epochs: net.epoch, 'Test accuracy': UI.pct(net.accuracy(sp.test.X, sp.test.y)) } },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); plot.destroy(); loss.destroy(); }
  };
};
