/* Lesson 1.4: (A) data quality with mangoes, (B) reinforcement learning with a robot arm. */
SIMS['mango-arm'] = host => {
  const { h, s, fill, btn } = UI; let last = null;

  // ----- A: mango sorter -----
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), skin = m => `rgb(${mix([70, 128, 48], [250, 186, 40], m.yellow / 100)})`;
  const picture = m => { const r = ML.rng(m.yellow * 101 + m.speckle), dots = Array.from({ length: Math.round(m.speckle / 4) }, () => { const a = r() * 6.3, q = Math.sqrt(r()); return s('circle', { cx: 50 + 27 * q * Math.cos(a), cy: 47 + 23 * q * Math.sin(a), r: 1.7, fill: '#5b4312' }); }); const long = m.variety === 'Langra';
    return s('svg', { viewBox: '0 0 100 86', 'aria-hidden': 'true' }, s('path', { d: 'M52 14q-1-7 4-11', stroke: '#5b4312', 'stroke-width': 3, fill: 'none' }), s('ellipse', { cx: 50, cy: 47, rx: long ? 39 : 34, ry: long ? 29 : 32, fill: skin(m), transform: 'rotate(-14 50 47)' }), dots); };
  const chosen = new Set(), all = M1.mangoTrain; let wrong = 0; const out = h('div', { 'aria-live': 'polite' }), info = h('p', { class: 'label' });
  const cards = all.map((m, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { chosen.has(i) ? chosen.delete(i) : chosen.add(i); sync(); } }, picture(m), h('b', {}, m.ripe ? 'Ripe' : 'Not ripe'), m.variety));
  const sync = () => { cards.forEach((c, i) => c.setAttribute('aria-pressed', String(chosen.has(i)))); info.textContent = `${chosen.size} of ${all.length} photos chosen for training`; };
  const pick = f => { chosen.clear(); all.forEach((m, i) => { if (f(m)) chosen.add(i); }); sync(); };
  function trainMango() {
    const list = all.filter((_, i) => chosen.has(i)), has = v => list.filter(m => m.variety === v).length;
    const model = new Set(list.map(m => m.ripe)).size > 1 && M1.trainMango(list, wrong); if (!model) { UI.toast('Choose at least one ripe and one unripe mango.'); return; }
    const t = M1.testMango(model, M1.mangoTest), q = v => `${t.by[v].right} of ${t.by[v].n}`, lan = t.by.Langra.right / t.by.Langra.n, tot = t.right / t.n;
    last = { Experiment: 'Mango sorter', 'Training photos': `${has('Alphonso')} Alphonso, ${has('Langra')} Langra`, Labels: wrong ? `${model.wrong} wrong` : 'All correct', 'Alphonso test': q('Alphonso'), 'Langra test': q('Langra') };
    const miss = M1.mangoTest.filter(m => (model.ripe(m) >= .5) !== !!m.ripe);
    fill(out, h('div', { class: 'pair' }, [['Alphonso', 'New Alphonso mangoes'], ['Langra', 'New Langra mangoes']].map(([v, n]) => h('div', { class: 'score' + (t.by[v].right / t.by[v].n < .75 ? ' low' : '') }, h('h4', {}, n), h('strong', {}, q(v)), h('p', {}, 'sorted correctly')))),
      h('p', { class: tot >= .9 ? 'good' : 'warn' }, tot >= .9 ? 'This model works on both kinds. Its training photos looked like the mangoes it met later.' : wrong ? 'Wrong labels taught the AI wrong lessons. The method did not change, only the data did.' : lan < .75 && !has('Langra') ? 'The AI never saw a Langra, so it treats green skin as "not ripe".' : 'Not good enough yet. Which kind of mango is missing or rare in your training photos?'),
      miss.length ? h('details', {}, h('summary', {}, `See the ${miss.length} mistakes`), h('div', { class: 'mangoes' }, miss.map(m => h('div', { style: 'text-align:center;font-size:13px' }, picture(m), h('b', {}, m.variety), `${m.ripe ? 'Ripe' : 'Not ripe'}, AI said ${m.ripe ? 'not ripe' : 'ripe'}`)))) : null);
  }

  // ----- B: robot arm -----
  let arm, seed = 1, penalty = 0, curiosity = .2; const ROW = M1.GRIPS, view = s('svg', { viewBox: '0 0 460 210', class: 'armview', role: 'img' }), grid = h('div'), astat = h('div', { 'aria-live': 'polite' }), tries = UI.badge('simulated', 'The arm is a simulation. The learning is real: it keeps an average reward for each of its 15 moves.');
  const drawArm = t => {
    const x = t ? 70 + t.pos * 80 : 230, up = t && t.lift ? 50 : 0, w = t ? [40, 32, 25][t.grip] : 44, y = 120 - up, held = t && t.lift, ox = held ? x : 230, oy = 165 - up;
    view.setAttribute('aria-label', t ? `The arm tried position ${t.pos + 1} with a ${ROW[t.grip].toLowerCase()} grip. ${t.broke ? 'The part broke.' : t.lift ? 'It lifted the part.' : 'It missed the part.'}` : 'A robot arm above a part');
    fill(view, s('path', { d: 'M20 190h420', stroke: '#94859f', 'stroke-width': 3 }), [0, 1, 2, 3, 4].map(i => s('text', { x: 70 + i * 80, y: 207, 'text-anchor': 'middle' }, i + 1)),
      s('circle', { cx: ox, cy: oy, r: 23, fill: '#fec901', stroke: '#400063', 'stroke-width': 2 }), t && t.broke ? s('path', { d: `M${ox - 4} ${oy - 22}l8 13-9 9 10 10-6 12`, stroke: '#a3261a', 'stroke-width': 4, fill: 'none' }) : null,
      s('path', { d: `M${x} 0V${y}M${x - w} ${y}h${w * 2}M${x - w} ${y}v52M${x + w} ${y}v52`, stroke: '#400063', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }));
  };
  const drawGrid = () => { const fav = arm.favourite(), top = Math.max(.01, ...arm.q.map(Math.abs)); fill(grid, h('table', { class: 'grid15' }, h('caption', { class: 'label' }, 'Average reward the arm has found for each move'), h('thead', {}, h('tr', {}, h('th', {}, 'Grip'), [1, 2, 3, 4, 5].map(i => h('th', { scope: 'col' }, 'Pos ' + i)))),
    h('tbody', {}, ROW.map((n, j) => h('tr', {}, h('th', { scope: 'row' }, n), [0, 1, 2, 3, 4].map(i => { const a = j * 5 + i, v = arm.q[a]; return h('td', { class: a === fav ? 'fav' : '', style: arm.n[a] ? `background:${v >= 0 ? `rgba(10,107,82,${.08 + .42 * v / top})` : `rgba(163,38,26,${.08 + .35 * -v / top})`}` : 'background:#f3f0f5' }, arm.n[a] ? v.toFixed(2) : '–'); })))))); };
  const reset = () => { arm = new M1.Arm({ seed: seed++, curiosity, penalty }); drawArm(); drawGrid(); fill(astat, h('p', { class: 'hint' }, 'The arm knows nothing yet.')); };
  function run(n) {
    let t; for (let i = 0; i < n; i++) t = arm.step(); drawArm(t); drawGrid(); const q = arm.recent(100), f = arm.favourite(), fav = f < 0 ? 'None yet' : `Position ${f % 5 + 1}, ${ROW[Math.floor(f / 5)].toLowerCase()} grip`;
    last = { Experiment: 'Robot arm', Tries: arm.log.length, 'Penalty for breaking': penalty || 'None', Curiosity: UI.pct(curiosity), 'Favourite move': fav, [`Good picks in last ${q.n}`]: UI.pct(q.good), [`Broken in last ${q.n}`]: UI.pct(q.broke) };
    fill(astat, h('p', {}, h('b', {}, `Try ${arm.log.length}: `), `${t.explore ? 'an experiment' : 'its best guess'}. ${t.broke ? 'The part broke' : t.lift ? 'Lifted safely' : 'It missed'}, reward ${t.reward > 0 ? '+' : ''}${t.reward}.`),
      UI.stats([['Tries', arm.log.length], ['Good picks', UI.pct(q.good), `in the last ${q.n}`], ['Broken parts', UI.pct(q.broke), `in the last ${q.n}`], ['Favourite move', fav]]),
      arm.log.length >= 300 ? h('p', { class: f === 7 ? 'good' : 'warn' }, f === 12 ? 'The arm learned to squeeze hard. That earns the most reward, because nothing tells it that breaking parts is bad.' : f === 7 ? 'The arm found a careful, reliable grip by trial and error.' : 'The arm is stuck on a weak move. With too little curiosity it stops looking for something better.') : null);
  }
  const penal = UI.seg({ label: 'Penalty for breaking a part', value: 0, options: [[0, 'No penalty'], [2, 'Lose 2 points']], on: v => { penalty = v; reset(); } }), cur = UI.seg({ label: 'Curiosity', value: .2, options: [[0, 'None'], [.2, 'Some'], [.6, 'A lot']], on: v => { curiosity = v; reset(); } });

  host.append(
    h('section', { class: 'sim' }, h('h3', {}, 'Part A: Mango sorter'), h('p', {}, 'Choose the photos your AI will learn from. A ripe Alphonso turns yellow. A ripe Langra stays green, and in this lab it gets more speckles.'), UI.badge('real', 'A real model trains in your browser. The mangoes are drawings with made-up numbers. The AI sees only two things: how yellow and how speckled the skin is.'),
      h('div', { class: 'row' }, btn('Only Alphonso', () => pick(m => m.variety === 'Alphonso'), 'chip'), btn('Both kinds', () => pick(() => true), 'chip'), btn('Clear', () => pick(() => false), 'chip')), h('div', { class: 'mangoes' }, cards), info,
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Ripe / not ripe labels'), UI.seg({ label: 'Labels', value: 0, options: [[0, 'All correct'], [.4, '4 in 10 are wrong']], on: v => { wrong = v; } }).el), h('div', { class: 'row' }, btn('Train and test on 32 new mangoes', trainMango, 'main')), out),
    h('section', { class: 'part' }, h('h3', {}, 'Part B: Robot arm'), h('p', {}, 'Nobody shows the arm what to do. It tries a position and a grip, and gets 1 point each time it lifts the part.'), tries,
      h('div', { class: 'two' }, h('div', { class: 'field' }, h('span', { class: 'label' }, 'If the part breaks'), penal.el), h('div', { class: 'field' }, h('span', { class: 'label' }, 'Curiosity: how often it tries something random'), cur.el)),
      h('p', { class: 'hint' }, 'Changing a setting starts a new arm with no memory.'), h('div', { class: 'row' }, btn('1 try', () => run(1)), btn('10 tries', () => run(10)), btn('300 tries', () => run(300), 'main'), btn('Start again', reset)), h('div', { class: 'two' }, view, grid), astat));
  pick(m => m.variety === 'Alphonso'); reset();
  return { observe: () => last && { row: last, noGuess: last.Experiment === 'Robot arm' } /* the prediction is about mangoes */, missing: 'Train the mango sorter or run the robot arm first.' };
};
