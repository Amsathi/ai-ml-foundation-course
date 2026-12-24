/* Experiment 3: fit a line by hand, by formula and by gradient descent. */
SIMS['linear-regression'] = host => {
  const { h, fill } = UI, R = DATASETS.REGRESSION; let key = 'marks', pts = [], line = { m: 0, b: 0 }, how = 'By hand', gd = null, hist = [], raf = 0, lossChart, rate = .1, blown = false, wide = null, past = [];
  const cv = h('canvas', { role: 'img', 'aria-label': 'Data points and the fitted line' }), lc = h('canvas', { role: 'img', 'aria-label': 'Error during gradient descent' });
  const lossBox = h('div', { class: 'chart small', hidden: true }, lc), pred = h('p', { class: 'answer', 'aria-live': 'polite' });
  const text = h('textarea', { id: 'x3data', rows: 6, spellcheck: 'false' }), err = h('p', { class: 'error', role: 'alert' });
  const box = h('details', { open: innerWidth > 820 }, h('summary', {}, 'Edit the data'), h('div', { class: 'field' }, h('label', { for: 'x3data' }, 'One x, y pair per line'), text, err), h('div', { class: 'row' }, UI.btn('Use this data', () => parse())));
  const eq = h('p', { class: 'eq' }), val = { mse: h('span'), rmse: h('span'), r2: h('span'), how: h('span'), steps: h('span') }, msg = h('div');
  const result = h('div', { class: 'part' }, eq, UI.stats([
    [UI.tip('MSE', 'Average squared gap between the points and the line. Lower is better.'), val.mse],
    [UI.tip('RMSE', 'Square root of MSE: the typical error, in the same unit as y.'), val.rmse, 'in units of y'],
    [UI.tip('R²', '1 is a perfect fit. 0 is no better than guessing the average.'), val.r2],
    ['Method', val.how, val.steps]]), msg);
  const none = h('p', {}, 'No data yet. Type pairs in the box or tap the chart to add points.'), out = h('div', { 'aria-live': 'polite' }, result, none);
  const undoBtn = UI.btn('Undo', undo), runBtn = UI.btn('Run gradient descent', descend);
  const xs = () => pts.map(p => p[0]), ys = () => pts.map(p => p[1]);
  const m = UI.slider({ id: 'x3m', label: 'Slope m', min: -10, max: 10, step: .1, value: 0, fmt: v => UI.num(v), on: hand });
  const b = UI.slider({ id: 'x3b', label: 'Intercept b', min: -50, max: 100, step: .5, value: 0, fmt: v => UI.num(v), on: hand });
  const lr = UI.slider({ id: 'x3lr', label: 'Learning rate', min: .01, max: 1.1, step: .01, value: .1 });
  const at = h('input', { id: 'x3x', type: 'number', step: 'any', oninput: () => predict() });
  const sel = UI.select({ id: 'x3d', label: 'Dataset', options: Object.entries(R).map(([k, v]) => [k, v.name]), value: key, on: v => { key = v; past = []; load(); } });
  const chart = UI.chart(cv, {
    data: { datasets: [
      { type: 'scatter', label: 'Data', data: [], pointRadius: 5, backgroundColor: UI.COLORS[0] },
      { type: 'line', label: 'Line', data: [], borderColor: '#e0700b', borderWidth: 3, pointRadius: 0 },
      { type: 'line', label: 'Residuals', data: [], borderColor: '#c2247a', borderWidth: 1.5, borderDash: [4, 3], pointRadius: 0, spanGaps: false },
      { type: 'scatter', label: 'Prediction', data: [], pointRadius: 8, backgroundColor: '#fec901', borderColor: '#400063', borderWidth: 2 }] },
    options: { parsing: false, normalized: true, scales: { x: { type: 'linear', title: { display: true } }, y: { title: { display: true } } }, plugins: { legend: { labels: { usePointStyle: true, boxHeight: 7 } } },
      onClick: (e, _, c) => { const p = [c.scales.x.getValueForPixel(e.x), c.scales.y.getValueForPixel(e.y)].map(v => +v.toFixed(2)); keep(); pts.push(p); write(); changed(); } }
  });
  const stop = () => { cancelAnimationFrame(raf); raf = 0; runBtn.textContent = 'Run gradient descent'; out.setAttribute('aria-live', 'polite'); };
  const keep = () => { past.push({ pts: pts.map(p => p.slice()), line, how }); if (past.length > 50) past.shift(); };
  function undo() { const q = past.pop(); if (!q) return; pts = q.pts; line = q.line; how = q.how; write(); changed(); m.set(line.m); b.set(line.b); }
  function reset() { keep(); lr.set(.1); load(); UI.toast('Experiment reset. Press Undo to go back.'); }
  const write = () => { text.value = pts.map(p => p.join(', ')).join('\n'); err.textContent = ''; };
  function parse() {
    const bad = [], got = [];
    text.value.split('\n').forEach((l, i) => { if (!l.trim()) return; const v = l.trim().split(/[\s,;\t]+/).map(Number); if (v.length === 2 && v.every(isFinite)) got.push(v); else bad.push(i + 1); });
    err.textContent = bad.length ? `Line ${bad.join(', ')} is not a pair of numbers. Use the form: 3, 42` : got.length > 200 ? 'Please use at most 200 points.' : '';
    if (!err.textContent) { keep(); pts = got; changed(); }
  }
  function changed() { // new data: slider limits follow the data
    stop(); gd = null; hist = []; wide = null; blown = false; undoBtn.disabled = !past.length; lossBox.hidden = true;
    if (pts.length > 1) {
      const f = ML.linearFit(xs(), ys()), sx = ML.std(xs()), sy = ML.std(ys()), big = Math.max(Math.abs(f ? f.m : 1), sy / sx) * 2.5, bb = Math.max(...ys().map(Math.abs), f ? Math.abs(f.b) : 0, 1) * 1.6;
      const nice = v => +v.toPrecision(2); m.range(-nice(big), nice(big), nice(big / 200)); b.range(-nice(bb), nice(bb), nice(bb / 200));
    }
    draw();
  }
  function hand() { stop(); gd = null; wide = null; blown = false; line = { m: m.value, b: b.value }; how = 'By hand'; draw(); }
  function ready() {
    if (pts.length < 2) { UI.toast('Add at least two points first.'); return false; }
    if (!ML.linearFit(xs(), ys())) { UI.toast('All x values are the same, so no line can be fitted.'); return false; }
    return true;
  }
  function best() { if (!ready()) return; stop(); gd = null; wide = null; blown = false; line = ML.linearFit(xs(), ys()); how = 'Least squares'; draw(); }
  // Gradient descent plays one step at a time, slowly at first, so the error can be seen falling or growing.
  const STEPS = 100, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function descend() {
    if (raf) { while (!gdStep()); finish(); return; } // the button reads "Skip to the end" during a run
    if (!ready()) return; stop(); wide = null; blown = false; gd = new ML.LinearGD(xs(), ys()); line = gd.line(); rate = lr.value; hist = [mse()]; how = 'Gradient descent, rate ' + rate; lossBox.hidden = false;
    if (!lossChart) lossChart = UI.chart(lc, { type: 'line', data: { datasets: [{ label: 'MSE', data: [], borderColor: '#400063', backgroundColor: '#e0700b', borderWidth: 2.5, clip: false, pointRadius: c => c.dataIndex === hist.length - 1 ? 5 : 0 }] }, options: { parsing: false, scales: { x: { type: 'linear', min: 0, title: { display: true, text: 'Step' } }, y: { min: 0, title: { display: true, text: 'MSE' } } }, plugins: { legend: { display: false }, title: { display: true } } } });
    if (calm) { while (!gdStep()); finish(); return; }
    runBtn.textContent = 'Skip to the end'; out.setAttribute('aria-live', 'off'); draw();
    const top = cv.getBoundingClientRect().top, end = lossBox.getBoundingClientRect().bottom; // on a phone the button is far below the charts
    if (top < 0 || end > innerHeight) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    let next = performance.now() + 500;
    raf = requestAnimationFrame(function go(now) {
      if (now >= next) { if (gdStep()) { finish(); return; } draw(); next = now + (gd.epoch < 25 ? 200 : 40); }
      raf = requestAnimationFrame(go);
    });
  }
  const mse = () => ML.regressionMetrics(xs(), ys(), line.m, line.b).mse;
  function gdStep() { line = gd.step(rate); const e = mse(); hist.push(e); blown = !isFinite(e) || e > hist[0] * 100; return blown || gd.epoch >= STEPS; }
  function finish() { stop(); if (!blown && hist[hist.length - 1] <= hist[0]) wide = null; draw(); }
  function predict() {
    const x = parseFloat(at.value), ok = isFinite(x) && at.value !== '', y = line.m * x + line.b;
    chart.data.datasets[3].data = ok && isFinite(y) ? [{ x, y }] : [];
    const xx = xs(); pred.textContent = ok ? `Prediction for x = ${x}: y = ${UI.num(y)}` + (xx.length && (x < Math.min(...xx) || x > Math.max(...xx)) ? '. This x is outside your data, so treat the answer with care.' : '') : 'Enter an x value.';
    chart.update();
  }
  function draw() {
    const r = R[key], q = pts.length ? ML.regressionMetrics(xs(), ys(), line.m, line.b) : null, o = chart.options.scales;
    o.x.title.text = r.x; o.y.title.text = r.y;
    const X = xs().length ? xs() : [0, 10], Y = ys().length ? ys() : [0, 10], px = (Math.max(...X) - Math.min(...X) || 2) * .1, py = (Math.max(...Y) - Math.min(...Y) || 2) * .25, D = chart.data.datasets;
    o.x.min = +(Math.min(...X) - px).toPrecision(3); o.x.max = +(Math.max(...X) + px).toPrecision(3); o.y.min = +(Math.min(...Y) - py).toPrecision(3); o.y.max = +(Math.max(...Y) + py).toPrecision(3);
    if (gd) { // when the line leaves the chart, zoom out so that its swings stay visible
      let [lo, hi] = wide || [o.y.min, o.y.max]; const ends = [o.x.min, o.x.max].map(x => line.m * x + line.b);
      while (Math.min(...ends) < lo || Math.max(...ends) > hi) { const d = (hi - lo) / 2; lo -= d; hi += d; wide = [lo, hi]; }
      if (wide) [o.y.min, o.y.max] = wide;
    }
    D[0].data = pts.map(p => ({ x: p[0], y: p[1] })); D[1].data = pts.length ? [o.x.min, o.x.max].map(x => ({ x, y: line.m * x + line.b })) : [];
    D[2].data = pts.flatMap(p => [{ x: p[0], y: p[1] }, { x: p[0], y: line.m * p[0] + line.b }, { x: p[0], y: NaN }]);
    if (how !== 'By hand') { m.set(line.m); b.set(line.b); }
    predict();
    if (lossChart && gd) { lossChart.options.plugins.title.text = `Error (MSE) at each step, learning rate ${rate}`; lossChart.options.scales.x.max = Math.max(20, hist.length - 1); lossChart.data.datasets[0].data = hist.map((y, x) => ({ x, y })); lossChart.update(); }
    const base = how === 'By hand' && ML.linearFit(xs(), ys()), bq = base && ML.regressionMetrics(xs(), ys(), base.m, base.b);
    result.hidden = !q; none.hidden = !!q; if (!q) return;
    eq.textContent = `y = ${UI.num(line.m)}x ${line.b < 0 ? '−' : '+'} ${UI.num(Math.abs(line.b))}`;
    val.mse.textContent = UI.num(q.mse); val.rmse.textContent = UI.num(q.rmse); val.r2.textContent = q.r2 == null ? 'n/a' : UI.num(q.r2, 3); val.how.textContent = how; val.steps.textContent = gd ? `${gd.epoch} of ${STEPS} steps` : '';
    const from = gd && UI.num(hist[0]), to = UI.num(q.mse);
    fill(msg, blown ? h('p', { class: 'warn' }, `The error is growing: MSE went from ${from} to ${to} in ${gd.epoch} steps. The learning rate is too large, so gradient descent was stopped.`)
      : gd && !raf ? (from === to ? h('p', { class: 'warn' }, `After ${gd.epoch} steps the MSE is still ${to}. The line jumps from side to side without getting closer.`) : q.mse > hist[0] ? h('p', { class: 'warn' }, `The error grew from ${from} to ${to}. The learning rate is too large.`) : h('p', { class: 'good' }, `The error fell from ${from} to ${to} in ${gd.epoch} steps.`))
      : bq && h('p', { class: 'hint' }, `The lowest possible MSE for this data is ${UI.num(bq.mse)}.`));
  }
  function load() { const r = R[key]; if (key === 'empty') box.open = true; pts = r.pts.map(p => p.slice()); at.value = r.at; write(); how = 'By hand'; const my = pts.length ? ML.mean(ys()) : 0; line = { m: 0, b: my }; changed(); m.set(0); b.set(my); }
  const stage = h('div', { class: 'stage' }, h('div', { class: 'chart' }, cv), h('div', { class: 'row tools' }, h('p', { class: 'hint' }, 'Tap the chart to add a point.'), undoBtn, UI.btn('Reset', reset)), lossBox, out);
  host.append(UI.badge('real', 'Every line and error value is calculated from the points on the chart.'), h('div', { class: 'bench flip' },
    h('div', { class: 'controls' }, m.el, b.el, h('div', { class: 'row' }, UI.btn('Best fit', best, 'main')), lr.el, h('div', { class: 'row' }, runBtn),
      h('div', { class: 'field' }, h('label', { for: 'x3x' }, 'Predict y for x ='), at), pred, sel.el, box), stage));
  load();
  return {
    ownReset: true,
    observe: () => pts.length > 1 && (() => { const q = ML.regressionMetrics(xs(), ys(), line.m, line.b); return { canvas: cv, row: { Dataset: R[key].name + ` (${pts.length} points)`, Method: how, Line: `y = ${UI.num(line.m)}x + ${UI.num(line.b)}`, MSE: UI.num(q.mse), 'R²': q.r2 == null ? 'n/a' : UI.num(q.r2, 3) } }; })(),
    destroy() { stop(); chart.destroy(); lossChart && lossChart.destroy(); }
  };
};
