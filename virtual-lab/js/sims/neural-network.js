/* Experiment 5: build and train a small neural network. */
SIMS['neural-network'] = host => {
  const { h, s, fill } = UI; let key = 'xor', hidden = [4], net, sp, hist = [], probe = null, raf = 0, target = 0, dead = false;
  const d = () => DATASETS.DATA[key], stage = h('div', { class: 'stage' }), val = { ep: h('span'), tr: h('span'), te: h('span'), n: h('span'), loss: h('span') }, msg = h('div', { class: 'part' }), layers = h('div', { class: 'layers' });
  const svg = s('svg', { class: 'net', role: 'img', 'aria-label': 'Diagram of the network' }), svgBox = h('div', {}, svg);
  stage.append(svgBox, h('p', { class: 'hint' }, 'Blue lines are positive weights, orange lines are negative. Thicker means stronger. Tap the plot below to send a point through.'));
  const plot = new UI.Plot(stage, { label: 'What the network predicts at each position', onTap: p => { probe = p; draw(); } });
  const lc = h('canvas', { role: 'img', 'aria-label': 'Loss during training' }); stage.append(UI.stats([ // built once, so an open explanation stays open during training
    [UI.tip('Epoch', 'How many times the network has gone through all the training points so far.'), val.ep],
    [UI.tip('Training accuracy', 'Share of training points classified correctly. The network learns from these points.'), val.tr],
    [UI.tip('Test accuracy', 'Share of test points classified correctly. The network never trains on them, so this shows how well it handles new data.'), val.te, val.n],
    [UI.tip('Training loss', 'How wrong the predictions are on the training points. Lower is better. Training tries to reduce this number.'), val.loss]]), msg, h('div', { class: 'chart small' }, lc));
  const loss = UI.chart(lc, { type: 'line', data: { labels: [], datasets: [{ label: 'Training loss', data: [], borderColor: '#1f5fd6' }, { label: 'Test loss', data: [], borderColor: '#e0700b', borderDash: [6, 4] }].map(q => Object.assign(q, { borderWidth: 2.5, pointRadius: 0 })) }, options: { scales: { x: { title: { display: true, text: 'Epoch' }, ticks: { maxTicksLimit: 8 } }, y: { beginAtZero: true, title: { display: true, text: 'Loss' } } } } });
  // What each setting is for, and what happens when it changes. Shown by the "?" beside the setting.
  const ABOUT = {
    data: ['chooses the points the network must separate.', 'XOR, Circles and Moons need only a small network. Spiral is the hardest and needs more neurons and more epochs.'],
    layers: ['sets how many layers of neurons sit between the inputs and the output.', 'with none, the boundary is one straight line. More layers can form more complex shapes, but train more slowly and can overfit.'],
    neurons: ['sets how many neurons work side by side in this layer.', 'more neurons can bend the boundary in more places. Too few cannot fit the pattern, and too many can fit noise.'],
    act: ['bends the output of each hidden neuron, so the network can form curved boundaries.', 'it changes the shape of the boundary and the speed of training. Changing it starts the network again.'],
    lr: ['sets the size of the step each weight takes at every update.', 'too low and the loss falls very slowly. Too high and the loss can jump about, or training can break down.'],
    ep: ['sets how many times one press of Train goes through all the training points.', 'more epochs give the network more time to learn. Too many can overfit: the test loss starts to rise.'],
    seed: ['gives every weight a new random starting value and clears the training.', 'the same settings can end with a different boundary and accuracy, because the start is different.']
  };
  const ACTS = { tanh: 'tanh gives outputs from −1 to 1.', relu: 'ReLU turns negative totals into 0 and keeps positive ones.', sigmoid: 'sigmoid gives outputs from 0 to 1. It often learns more slowly.' };
  const actNote = h('p', { class: 'hint' }, ACTS.tanh);
  const RATES = [.001, .003, .01, .03, .1, .3, 1, 3];
  const lr = UI.slider({ id: 'x5l', label: 'Learning rate', min: 0, max: 7, step: 1, value: 4, fmt: v => RATES[v], about: ABOUT.lr, note: h('div', { class: 'ends' }, h('span', {}, h('b', {}, 'Low'), 'slow but steady'), h('span', {}, h('b', {}, 'High'), 'fast but can overshoot')) });
  const ep = UI.slider({ id: 'x5e', label: 'Epochs per run', min: 50, max: 1000, step: 50, value: 200, about: ABOUT.ep });
  const act = UI.select({ id: 'x5a', label: 'Activation', options: [['tanh', 'tanh'], ['relu', 'ReLU'], ['sigmoid', 'sigmoid']], about: ABOUT.act, note: actNote, on: v => { actNote.textContent = ACTS[v]; reset(); } });
  const ds = UI.select({ id: 'x5d', label: 'Dataset', value: key, about: ABOUT.data, options: ['xor', 'circles', 'moons', 'spiral'].map(k => [k, DATASETS.DATA[k].name]), on: v => { key = v; probe = null; reset(); } });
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
    fill(layers, h('div', { class: 'lab' }, UI.about(h('span', {}, `Hidden layers: ${hidden.length}`), 'hidden layers', ABOUT.layers), b('−', 'Remove a layer', !hidden.length, () => { hidden.pop(); reset(); }), b('+', 'Add a layer', hidden.length > 3, () => { hidden.push(4); reset(); })),
      hidden.map((n, i) => h('div', { class: 'lab' }, UI.about(h('span', {}, `Layer ${i + 1}: ${n} neuron${n > 1 ? 's' : ''}`), `neurons in layer ${i + 1}`, ABOUT.neurons), b('−', `Remove a neuron from layer ${i + 1}`, n < 2, () => { hidden[i]--; reset(); }), b('+', `Add a neuron to layer ${i + 1}`, n > 7, () => { hidden[i]++; reset(); }))));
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
    val.ep.textContent = net.epoch; val.tr.textContent = dead ? 'stopped' : UI.pct(net.accuracy(sp.train.X, sp.train.y)); val.te.textContent = dead ? 'stopped' : UI.pct(net.accuracy(sp.test.X, sp.test.y));
    val.n.textContent = `${sp.test.y.length} test points`; val.loss.textContent = L ? UI.num(L[1], 3) : 'n/a';
    fill(msg,
      dead ? h('p', { class: 'warn' }, 'Training broke down because the weights grew too large. Press New random weights and use a smaller learning rate.') : !net.epoch ? h('p', {}, 'The weights are random, so the network is only guessing. Press Train.') : null,
      probe && !dead && h('p', { class: 'answer' }, `Your point: ${q.classes[net.predict(probe)]} with probability ${UI.pct(Math.max(...net.proba(probe)))}.`));
  }
  host.append(UI.badge('real', 'The network is trained in your browser by backpropagation. Nothing is pre-recorded.'), h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('p', { class: 'hint' }, 'Press the ? beside a setting to see what it does.'), ds.el, layers, act.el, lr.el, ep.el,
    h('div', { class: 'row' }, go), UI.about(UI.btn('New random weights', () => { seed++; reset(); }), 'new random weights', ABOUT.seed)), stage));
  reset(); const ro = new ResizeObserver(() => drawNet()); ro.observe(svgBox);
  return {
    observe: () => net.epoch > 0 && !dead && { canvas: plot.c, row: { Dataset: d().name, Network: net.sizes.join('-'), Activation: act.value, 'Learning rate': RATES[lr.value], Epochs: net.epoch, 'Test accuracy': UI.pct(net.accuracy(sp.test.X, sp.test.y)) } },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); plot.destroy(); loss.destroy(); }
  };
};

/* Drawings for the Learn tab. The theory text places them with [[name]]. Every number is calculated here, not typed in. */
(function () {
  'use strict';
  const { h, s, fill } = UI, POS = '#1f5fd6', NEG = '#e0700b', NAVY = '#400063', FLOW = '#7a2bab', sig = z => 1 / (1 + Math.exp(-z));
  const n = (v, d = 2) => { const t = Math.abs(v).toFixed(d); return (v < 0 && +t ? '−' : '') + t; }, signed = (v, d) => (v < 0 ? '− ' : '+ ') + n(Math.abs(v), d);
  // An SVG that is redrawn at its real width, so text keeps its size on a phone.
  function pic(label, height, paint) {
    const svg = s('svg', { role: 'img', 'aria-label': label }), box = h('div', {}, svg); let W = 0;
    const draw = () => { if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${height}`); svg.style.height = height + 'px'; fill(svg, paint(W).flat(Infinity)); };
    new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== W) { W = w; draw(); } }).observe(box);
    return { box, draw, label: t => svg.setAttribute('aria-label', t) };
  }
  const text = (x, y, t, cls, anchor = 'middle') => s('text', { x, y, 'text-anchor': anchor, class: cls }, t);
  const node = (x, y, t, on) => [s('circle', { cx: x, cy: y, r: 22, fill: on ? NAVY : '#fff', stroke: NAVY, 'stroke-width': 2 }), text(x, y + 5, t, on ? 'inv' : '')];
  const line = (a, b, w, k = 1.6) => s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: w >= 0 ? POS : NEG, 'stroke-width': .8 + k * Math.abs(w), 'stroke-opacity': .75 });
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const KEY = 'Blue lines are positive weights, orange lines are negative. Thicker means stronger.';

  UI.FIGURES['nn-example'] = () => {
    const FACTS = ['Paid before', 'Large amount', 'Late at night'], W1 = [[-3, 3, 1], [-1, 2, 2]], B1 = [-1.5, -2.5], W2 = [4, 3], B2 = -3.5, x = [0, 1, 1], ans = h('p', { class: 'answer', 'aria-live': 'polite' });
    const run = () => { const H = W1.map((w, i) => sig(w.reduce((t, v, j) => t + v * x[j], B1[i]))); return [H, sig(H.reduce((t, v, i) => t + v * W2[i], B2))]; };
    const p = pic('', 316, W => {
      const [H, o] = run(), X = [54, W / 2, W - 54], I = [96, 180, 264].map(y => [X[0], y]), M = [130, 230].map(y => [X[1], y]), O = [X[2], 180], tag = along(M[0], O, .5);
      return [['Input layer', 'Hidden layer', 'Output layer'].map((t, i) => text(X[i], 18, t, 'ttl')), ['the facts', 'finds patterns', 'the answer'].map((t, i) => text(X[i], 37, t, 'cap')),
        W1.map((w, i) => w.map((v, j) => line(I[j], M[i], v))), W2.map((v, i) => line(M[i], O, v)),
        I.map((q, i) => [node(...q, x[i], x[i]), text(q[0], q[1] + (i ? 40 : -30), FACTS[i], 'halo')]), M.map((q, i) => [node(...q, n(H[i]), H[i] >= .5), text(q[0], q[1] + (i ? 40 : -30), 'bias ' + n(B1[i], 1), 'cap halo')]),
        node(...O, UI.pct(Math.round(o * 100) / 100), o >= .5), text(O[0], O[1] + 40, 'Chance', 'halo'), text(O[0], O[1] + 57, 'of fraud', 'halo'), text(tag[0], tag[1] - 12, 'weight', 'cap halo')];
    });
    const show = () => {
      const o = run()[1], pc = Math.round(o * 100) + '%'; p.draw(); p.label(`Neural network with three inputs (${FACTS.map((f, i) => f + ' ' + x[i]).join(', ')}), two hidden neurons and one output: chance of fraud ${pc}.`);
      fill(ans, h('b', {}, `Chance of fraud: ${pc}. `), o >= .5 ? 'The app holds the payment and asks you to confirm.' : 'The payment goes through.');
    };
    show();
    return h('div', { class: 'fig' }, h('div', { class: 'checks', role: 'group', 'aria-label': 'Facts about the payment' }, FACTS.map((f, i) => h('label', {}, h('input', { type: 'checkbox', checked: !!x[i], onchange: e => { x[i] = +e.target.checked; show(); } }), ['You have paid this person before', 'The amount is far above your usual', 'It is late at night'][i]))), p.box, ans,
      h('p', { class: 'hint' }, 'Each circle is a neuron. Each line is a weight. ' + KEY + ' A filled circle is switched on (0.5 or more). We set these weights by hand to keep the example small. A real system learns its weights from a very large number of past payments and uses many more facts.'),
      h('h4', {}, 'Summary of this example'), h('dl', { class: 'terms' }, [['Inputs', 'Three facts about the payment, written as 1 (yes) or 0 (no).'], ['Weights', 'How much each fact matters. A large amount raises the risk. Having paid the person before lowers it.'], ['Hidden layer', 'Two neurons that combine the facts, such as a large amount sent to a new person.'], ['Output', 'One number from 0% to 100%: the chance of fraud.'], ['Learning', 'The network compares its answers with past payments that were really fraud or genuine, and corrects its weights.']].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))));
  };

  UI.FIGURES['nn-weights'] = () => {
    const w = [2, -1.5], names = ['Large amount', 'Paid before'], say = h('p', { class: 'answer', 'aria-live': 'polite' });
    const p = pic('Two inputs, both 1, joined to one neuron by two weights', 210, W => {
      const I = [[54, 58], [54, 154]], N = [W - 60, 106];
      return [w.map((v, i) => line(I[i], N, v, 2.6)), I.map((q, i) => [node(...q, '1'), text(q[0], q[1] + (i ? 40 : -30), names[i], 'halo')]), w.map((v, i) => { const q = along(I[i], N, .47); return text(q[0], q[1] + (i ? 30 : -18), `1 × ${n(v, 1)} = ${n(v, 1)}`, 'halo'); }),
        node(...N, n(w[0] + w[1], 1), w[0] + w[1] > 0), text(N[0], N[1] + 40, 'Total', 'halo')];
    });
    const word = v => Math.abs(v) < .25 ? 'is almost ignored' : v > 0 ? 'pushes the total up' : 'pulls the total down', show = () => { p.draw(); say.textContent = `"${names[0]}" ${word(w[0])}. "${names[1]}" ${word(w[1])}. Total: ${n(w[0] + w[1], 1)}.`; };
    const sl = names.map((t, i) => UI.slider({ id: 'nnw' + i, label: `Weight of "${t}"`, min: -3, max: 3, step: .1, value: w[i], fmt: v => n(v, 1), on: v => { w[i] = v; show(); } }).el); show();
    return h('div', { class: 'fig' }, p.box, h('div', { class: 'two' }, sl), say, h('p', { class: 'hint' }, 'Both inputs are 1 here. ' + KEY));
  };

  // One small graph: x from -5 to 5, curves drawn from functions.
  function graph(W, H, lo, hi, curves, dot, yl) {
    const l = 30, r = 8, t = 10, b = 24, X = v => l + (v + 5) / 10 * (W - l - r), Y = v => t + (hi - v) / (hi - lo) * (H - t - b), path = f => 'M' + Array.from({ length: 101 }, (_, i) => { const v = -5 + i / 10; return X(v).toFixed(1) + ' ' + Y(Math.min(hi, f(v))).toFixed(1); }).join('L');
    return { X, Y, els: [yl.map(v => [s('line', { x1: l, x2: W - r, y1: Y(v), y2: Y(v), stroke: '#dcd3e3' }), text(l - 6, Y(v) + 5, n(v, Number.isInteger(v) ? 0 : 1), 'cap', 'end')]), [-4, 0, 4].map(v => text(X(v), H - 6, n(v, 0), 'cap')), s('line', { x1: X(0), x2: X(0), y1: t, y2: H - b, stroke: '#dcd3e3' }),
      curves.map(([f, c, dash]) => s('path', { d: path(f), fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-dasharray': dash })), dot != null && s('circle', { cx: X(dot), cy: Y(Math.min(hi, curves[0][0](dot))), r: 7, fill: '#fec901', stroke: NAVY, 'stroke-width': 2.5 })] };
  }

  UI.FIGURES['nn-bias'] = () => {
    let b = -2; const say = h('p', { class: 'answer', 'aria-live': 'polite' });
    const p = pic('Output of a neuron against the weighted inputs. Changing the bias slides the curve left or right.', 230, W => {
      const g = graph(W, 210, 0, 1, [[z => sig(2 * (z + b)), FLOW], [z => sig(2 * z), '#94859f', '5 5']], -b, [0, .5, 1]);
      return [g.els, text(W / 2, 226, 'Weighted inputs, before the bias is added', 'cap')];
    });
    const show = () => { p.draw(); say.textContent = !b ? 'With bias 0, the neuron switches on when the weighted inputs go above 0.' : `With bias ${n(b, 1)}, the neuron switches on when the weighted inputs go above ${n(-b, 1)}. It is ${b < 0 ? 'harder' : 'easier'} to switch on than with bias 0.`; };
    const sl = UI.slider({ id: 'nnb', label: 'Bias', min: -4, max: 4, step: .5, value: b, fmt: v => n(v, 1), on: v => { b = v; show(); } }); show();
    return h('div', { class: 'fig' }, h('p', {}, h('b', {}, 'Output of the neuron')), p.box, sl.el, say, h('p', { class: 'hint' }, 'The purple curve uses your bias. The dashed grey curve has bias 0. The yellow dot is the switching point, where the output is 0.5.'));
  };

  UI.FIGURES['nn-activation'] = () => {
    let z = 1.5; const F = [['tanh', Math.tanh, -1, 1, [-1, 0, 1], 'Outputs from −1 to 1. A good first choice for small networks.'], ['ReLU', v => Math.max(0, v), 0, 5, [0, 5], 'Negative totals become 0. Positive totals pass unchanged. Common in deep networks.'], ['sigmoid', sig, 0, 1, [0, .5, 1], 'Outputs from 0 to 1, so it can be read as a probability.']];
    const P = F.map(([name, f, lo, hi, yl]) => ({ out: h('b'), p: pic(`Curve of the ${name} function`, 150, W => graph(W, 150, lo, hi, [[f, FLOW]], z, yl).els) }));
    const show = () => P.forEach((q, i) => { q.p.draw(); q.out.textContent = n(F[i][1](z)); });
    const sl = UI.slider({ id: 'nnz', label: 'Total going in', min: -5, max: 5, step: .1, value: z, fmt: v => n(v, 1), on: v => { z = v; show(); } }); show();
    return h('div', { class: 'fig' }, sl.el, h('div', { class: 'curves' }, F.map((f, i) => h('div', {}, h('h4', {}, f[0]), P[i].p.box, h('p', {}, 'Output: ', P[i].out), h('p', { class: 'hint' }, f[5])))), h('p', { class: 'hint' }, 'The yellow dot shows the same total going through each function.'));
  };

  // One payment through an untrained 2-2-1 network, forwards and then backwards.
  const X = [1, .8], RATE = .5, START = { W: [[.6, .4], [-.5, .3]], B: [0, 0], V: [.5, -.8], C: -.4 };
  const pass = q => { const z = q.W.map((w, i) => w[0] * X[0] + w[1] * X[1] + q.B[i]), H = z.map(sig), t = q.V[0] * H[0] + q.V[1] * H[1] + q.C, o = sig(t); return { z, H, t, o, loss: -Math.log(o) }; };
  const A = pass(START), err = A.o - 1, G = { V: A.H.map(v => err * v), C: err }; // the right answer is 1 (fraud)
  G.B = A.H.map((v, i) => err * START.V[i] * v * (1 - v)); G.W = G.B.map(e => X.map(v => e * v));
  const NEW = { W: START.W.map((w, i) => w.map((v, j) => v - RATE * G.W[i][j])), B: START.B.map((v, i) => v - RATE * G.B[i]), V: START.V.map((v, i) => v - RATE * G.V[i]), C: START.C - RATE * G.C }, Z = pass(NEW);

  // flow: which set of lines is active (1 = input to hidden, 2 = hidden to output, 3 = both); back: direction; lab: numbers on the lines
  function stepper(name, steps) {
    let at = 0; const cap = h('div', { class: 'step', 'aria-live': 'polite' });
    const p = pic('', 238, W => {
      const q = steps[at], slim = W < 420, xs = slim ? [38, W * .53, W - 36] : [50, W / 2, W - 50], I = [[xs[0], 78], [xs[0], 182]], M = [[xs[1], 78], [xs[1], 182]], O = [xs[2], 130], els = [], labs = [], k = q.net || START, L = q.lab || k;
      const edge = (a, b, w, v, set, t) => {
        const on = q.flow & set, e = q.back ? [b, a] : [a, b];
        els.push(on ? s('line', { x1: e[0][0], y1: e[0][1], x2: e[1][0], y2: e[1][1], stroke: FLOW, 'stroke-width': 4, class: 'flow' }) : line(a, b, w, 2.4));
        if (on) { const c = along(e[0], e[1], set === 1 && slim ? (q.back ? .3 : .7) : q.back ? .4 : .62), d = Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]) * 180 / Math.PI; els.push(s('path', { d: 'M-8 -8L9 0L-8 8Z', fill: FLOW, transform: `translate(${c}) rotate(${d})` })); }
        const c = along(a, b, t); labs.push(text(c[0], c[1] + 5, n(v), 'halo'));
      };
      k.W.forEach((w, i) => w.forEach((v, j) => edge(I[j], M[i], v, L.W[i][j], 1, slim && i === j ? .44 : .34))); k.V.forEach((v, i) => edge(M[i], O, v, L.V[i], 2, .4));
      const bias = q.lab === G ? '' : 'bias ';
      return [['Inputs', 'Hidden', 'Output'].map((t, i) => text(xs[i], 18, t, 'ttl')), els, labs, I.map((c, i) => [node(...c, n(X[i], 1), q.on[0]), text(c[0], c[1] + (i ? 40 : -30), ['New payee', 'Amount'][i], 'halo')]),
        M.map((c, i) => [node(...c, q.h ? n(q.h[i]) : '?', q.on[1]), text(c[0], c[1] + (i ? 40 : -30), bias + n(L.B[i]), 'cap halo')]), node(...O, q.o == null ? '?' : n(q.o), q.on[2]), text(O[0], O[1] + 40, bias + n(L.C), 'cap halo')];
    });
    const back = UI.btn('Back', () => { at--; show(); }), fwd = UI.btn('Next', () => { at = (at + 1) % steps.length; show(); }, 'main');
    const show = () => { const q = steps[at]; p.draw(); p.label(`${name}, step ${at + 1} of ${steps.length}: ${q.t}`); back.disabled = !at; fwd.textContent = at === steps.length - 1 ? 'Start again' : 'Next'; fill(cap, h('h4', {}, `Step ${at + 1} of ${steps.length}: ${q.t}`), h('p', {}, q.p), (q.c || []).map(t => h('p', { class: 'calc' }, t))); };
    show(); return h('div', { class: 'fig' }, p.box, h('div', { class: 'row' }, back, fwd), cap);
  }
  UI.FIGURES['nn-forward'] = () => stepper('Forward propagation', [
    { t: 'Inputs enter', p: 'The payee is new (1) and the amount is high (0.8 on a scale from 0 to 1). The number on each line is its weight.', on: [1, 0, 0], flow: 0 },
    { t: 'Hidden layer', p: 'Each hidden neuron multiplies the inputs by its weights, adds its bias, and applies the activation function (sigmoid here).', c: A.H.map((v, i) => `sigmoid(${START.W[i].map((w, j) => `${n(w, 1)} × ${n(X[j], 1)}`).join(' + ')} + ${n(START.B[i], 0)}) = ${n(v)}`), on: [1, 1, 0], flow: 1, h: A.H },
    { t: 'Output layer', p: 'The output neuron does the same with the two hidden values.', c: [`sigmoid(${START.V.map((w, i) => `${i && w < 0 ? `(${n(w, 1)})` : n(w, 1)} × ${n(A.H[i])}`).join(' + ')} ${signed(START.C, 1)}) = ${n(A.o)}`], on: [0, 1, 1], flow: 2, h: A.H, o: A.o },
    { t: 'Prediction and loss', p: `The network says ${Math.round(A.o * 100)}% chance of fraud. The payment really was fraud, so the right answer is 1. The loss measures how wrong the network is.`, c: [`loss = −ln(${n(A.o)}) = ${n(A.loss)}`], on: [0, 0, 1], flow: 0, h: A.H, o: A.o }]);
  UI.FIGURES['nn-backward'] = () => stepper('Backpropagation', [
    { t: 'Start from the error', p: 'Compare the prediction with the right answer, which is 1 (fraud).', c: [`error = ${n(A.o)} − 1 = ${n(err)}`], on: [0, 0, 1], flow: 0, h: A.H, o: A.o },
    { t: 'Error goes back to the output weights', p: 'Each purple line now shows the gradient of its weight: the error multiplied by the value that came along that line. A larger gradient means the weight had more effect on the loss.', c: A.H.map((v, i) => `${n(err)} × ${n(v)} = ${n(G.V[i])}`), on: [0, 1, 1], flow: 2, back: 1, lab: Object.assign({}, START, { V: G.V }), h: A.H, o: A.o },
    { t: 'Error goes back to the input weights', p: 'The error is passed on through the output weights, so every earlier weight gets its own gradient too. The number beside each hidden and output circle is now the gradient of that bias.', on: [1, 1, 0], flow: 3, back: 1, lab: G, h: A.H, o: A.o },
    { t: 'Update the weights', p: `Each weight takes a small step against its gradient. The learning rate, ${RATE} here, sets the size of the step. The lines show the new weights.`, c: ['new weight = old weight − learning rate × gradient', `${n(START.V[0])} − ${RATE} × (${n(G.V[0])}) = ${n(NEW.V[0])}`], on: [0, 0, 0], flow: 0, net: NEW },
    { t: 'Try again', p: 'Run the same payment forward with the new weights. The prediction is closer to 1, so the loss is lower. This is learning.', c: [`prediction: ${n(A.o)} before, ${n(Z.o)} after`, `loss: ${n(A.loss)} before, ${n(Z.loss)} after`], on: [0, 0, 1], flow: 3, net: NEW, h: Z.H, o: Z.o }]);
})();
