/* Lesson 1.3: an AI that knows three shapes and nothing else. */
SIMS['one-job'] = host => {
  const { h, fill, btn } = UI, L = 340, OTHER = 'Something else';
  let net = null, strokes = [], cur = null, truth = 'Circle', last = null, job = 0; const tally = { in: [0, 0], out: [0, 0] };
  const pad = h('canvas', { class: 'pad', width: L * 2, height: L * 2, role: 'img', 'aria-label': 'Drawing board. Draw with a finger or a mouse, or use the ready-made drawings below.' }), g = pad.getContext('2d');
  const seen = h('canvas', { class: 'seen', width: M1.GRID, height: M1.GRID, role: 'img', 'aria-label': 'The small picture the AI receives' }), res = h('div', { 'aria-live': 'polite' }), count = h('div'), status = h('p', { 'aria-live': 'polite' });
  const work = h('div', { class: 'bench', hidden: true });

  function paint() { g.fillStyle = '#fff'; g.fillRect(0, 0, L * 2, L * 2); g.strokeStyle = '#400063'; g.lineWidth = 18; g.lineCap = g.lineJoin = 'round'; strokes.forEach(s => { g.beginPath(); s.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * L * 2, p[1] * L * 2)); g.stroke(); }); }
  const at = e => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); cur = [at(e)]; strokes.push(cur); paint(); });
  pad.addEventListener('pointermove', e => { if (cur) { cur.push(at(e)); paint(); } });
  ['pointerup', 'pointercancel'].forEach(k => pad.addEventListener(k, () => { cur = null; }));
  const clear = () => { strokes = []; paint(); fill(res); seen.getContext('2d').clearRect(0, 0, M1.GRID, M1.GRID); };
  const place = s => { strokes = s.map(l => l.map(([x, y]) => [.5 + x * .36, .5 + y * .36])); paint(); };

  function ask() {
    const x = M1.raster(strokes); if (!x) { UI.toast('Draw something first.'); return; }
    const sg = seen.getContext('2d'), im = sg.createImageData(M1.GRID, M1.GRID); x.forEach((v, i) => { im.data.set([255 - v * 191, 255 - v * 255, 255 - v * 156, 255], i * 4); }); sg.putImageData(im, 0, 0);
    const p = net.proba(x), k = ML.argmax(p), inside = truth !== OTHER, right = M1.SHAPES[k] === truth, t = tally[inside ? 'in' : 'out']; t[1]++; t[0] += +(inside && right);
    last = { 'I drew': truth, 'The AI said': M1.SHAPES[k], 'How sure': UI.pct(p[k]) };
    fill(res, h('h4', {}, `The AI says: ${M1.SHAPES[k]}, ${UI.pct(p[k])} sure`), h('div', { class: 'bars' }, p.map((v, i) => h('div', { class: 'bar' }, h('span', {}, M1.SHAPES[i]), h('div', { class: 'track' }, h('i', { style: `width:${v * 100}%` })), h('span', {}, UI.pct(v))))),
      h('p', { class: inside && right ? 'good' : 'warn' }, inside ? (right ? 'Correct. This is the job it was trained for.' : 'Wrong this time. Even inside its job, an AI makes mistakes.') : 'It had to pick one of its three shapes. It has no way to say "I do not know this".'));
    fill(count, UI.stats([['Inside its job', `${tally.in[0]} of ${tally.in[1]}`, 'correct'], ['Outside its job', `${tally.out[1]}`, 'tries, and no correct answer is possible']]));
  }
  const kind = UI.seg({ label: 'What are you drawing?', value: truth, options: [...M1.SHAPES, OTHER].map(t => [t, t]), on: v => { truth = v; } });
  fill(work, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('span', { class: 'label' }, 'I am drawing a'), kind.el), pad, h('div', { class: 'row' }, btn('Ask the AI', ask, 'main'), btn('Clear', clear))),
    h('div', { class: 'stage' }, res, h('div', {}, h('p', { class: 'label' }, 'What the AI receives'), seen, h('p', { class: 'hint' }, `Your drawing becomes ${M1.GRID} × ${M1.GRID} = ${M1.GRID ** 2} numbers.`)), count,
      h('div', {}, h('p', { class: 'label' }, 'Ready-made drawings outside its job'), h('div', { class: 'row' }, Object.entries(M1.ODD).map(([n, s]) => btn(n, () => { truth = OTHER; kind.set(OTHER); place(s); ask(); last['I drew'] = n; }, 'chip'))))));
  const start = btn('Train the AI on 600 drawings', () => {
    const me = ++job, set = M1.shapeSet(600, 1), test = M1.shapeSet(150, 2), n = M1.shapeNet(); start.disabled = true;
    (function loop() { if (me !== job) return; n.trainEpoch(set.X, set.y, .05, 12); status.textContent = `Training: round ${n.epoch} of 15`; if (n.epoch < 15) { requestAnimationFrame(loop); return; }
      net = n; start.hidden = true; status.textContent = `Ready. It named ${UI.pct(n.accuracy(test.X, test.y))} of 150 new circles, squares and triangles correctly. Now you try.`; work.hidden = false; paint(); })();
  }, 'main');
  host.append(UI.badge('real', 'A small neural network trains in your browser on circles, squares and triangles drawn by the computer. Your drawing stays on this device.'), h('div', { class: 'row' }, start), status, work);
  return { observe: () => last && { row: last, canvas: pad }, missing: 'Train the AI, draw something and press Ask the AI first.', destroy() { job++; } };
};
