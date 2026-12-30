/* Experiment 2: nearest-centroid classifier (with labels) and K-means (without labels).
   The page is a guided flow: Part 1 the idea, Part 2 the dataset, Part 3 the test share or K, Part 4 the experiment. */
SIMS['ml-simulator'] = host => {
  const { h, s: svg, fill } = UI; let mode = 'sup', key = 'fruits', model = null, sp = null, ev = null, km = null, probe = null, timer = null, seed = 1;
  const KEYS = ['fruits', 'irisPetal', 'irisSepal', 'students', 'moons'], opts = KEYS.map(k => [k, DATASETS.DATA[k].name]);
  const d = () => DATASETS.DATA[key], count = c => d().y.filter(v => v === c).length;

  // ---------- what each dataset means ----------
  // one = one dot, many = several dots, about = the story, x and y = the two features, sup / uns = what to expect
  const ABOUT = {
    fruits: { one: 'fruit', many: 'fruits', about: 'A fruit seller weighs 90 fruits and rates how sweet each one is. We want a computer to recognise the fruit from these two numbers.', x: 'How heavy the fruit is, in grams.', y: 'How sweet it tastes. 0 is sour and 10 is very sweet.',
      sup: 'An easy dataset. Lemons are light and sour, mangoes are heavy and sweet, and apples are in between, so the classes hardly overlap. Start here.', uns: 'The dots form three clear clumps, so K = 3 should work well. Try other values to see what goes wrong.' },
    irisPetal: { one: 'flower', many: 'flowers', about: 'Iris is a garden flower with several species. The petals of 150 real flowers were measured, 50 from each of three species. This is one of the most used practice datasets in machine learning.', x: 'Length of the petal (the coloured inner leaf), in cm.', y: 'Width of the petal, in cm.',
      sup: 'Setosa has tiny petals and stands alone. Versicolor and Virginica touch each other, so expect a few mistakes between those two.', uns: 'You will see one separate clump and one long clump. The long clump is really two species. Can K-means split it?' },
    irisSepal: { one: 'flower', many: 'flowers', about: 'These are the same 150 iris flowers, but now we use the sepals (the green outer leaves) instead of the petals. It shows that the choice of measurement matters.', x: 'Length of the sepal, in cm.', y: 'Width of the sepal, in cm.',
      sup: 'A harder dataset. Versicolor and Virginica have similar sepals, so their dots mix. Accuracy will be lower even though the flowers and the method are the same.', uns: 'There is no clear gap between two of the species, so the groups will not match the species well.' },
    students: { one: 'student', many: 'students', about: 'A college wants to find students who may need extra support before the exam. It has two numbers for each of 120 students.', x: 'Hours of self-study in a week.', y: 'Percentage of classes attended.',
      sup: 'There are only two classes. Some students near the middle could go either way, so the model cannot be perfect.', uns: 'There is no sharp gap, only a gradual change from low to high. K = 2 gives a natural split.' },
    moons: { one: 'point', many: 'points', about: 'This is an artificial dataset with two curved groups, shaped like two moons that hook into each other. It has no real-life meaning. Engineers use it to find the weakness of a method.', x: 'Horizontal position. It has no unit.', y: 'Vertical position. It has no unit.',
      sup: 'This method keeps only one centre for each class, so it cannot follow a curve. Expect mistakes at the tips of the moons.', uns: 'K-means looks for round groups. It will cut across the moons instead of following them, even with the correct K.' }
  };

  // ---------- controls: each one appears beside its explanation and again beside the plot ----------
  const pair = (make, on) => { const all = [0, 1].map(i => make(i, v => { all.forEach(c => c.set ? c.set(v) : (c.input.value = v)); on(v); })); return all; };
  const MODES = [['sup', 'Supervised'], ['uns', 'Unsupervised']];
  const segs = pair((i, on) => UI.seg({ label: 'Learning type', value: mode, options: MODES, on }), v => { mode = v; reset(); });
  const sets = pair((i, on) => UI.select({ id: 'x2d' + (i || ''), label: i ? 'Dataset' : 'Choose a dataset', options: opts, value: key, on }), v => { key = v; reset(); });
  const shares = pair((i, on) => UI.slider({ id: 'x2t' + (i || ''), label: 'Data kept for testing', min: 10, max: 50, step: 5, value: 30, fmt: v => v + '%', on }), () => reset());
  const ks = pair((i, on) => UI.slider({ id: 'x2k' + (i || ''), label: 'Number of groups, K', min: 2, max: 6, step: 1, value: 3, on }), () => reset());
  const share = shares[1], k = ks[1];

  // Redraws a box but never removes a control that stays, so a slider keeps its grip while it is being dragged.
  const refill = (box, ...kids) => {
    const next = kids.flat(3).filter(q => q); [...box.childNodes].forEach(q => next.includes(q) || q.remove());
    let at = box.firstChild; next.forEach(q => { if (q === at) at = at.nextSibling; else box.insertBefore(q, at); });
  };

  // ---------- the guide ----------
  const part = title => { const t = h('span', {}, title), box = h('div', { class: 'gbody' }); return { t, box, el: h('details', { class: 'guide', open: true }, h('summary', {}, t), box) }; };
  const P1 = part('Part 1. What are you going to do?'), P2 = part('Part 2. Understand the dataset'), P3 = part('');
  const terms = rows => h('dl', { class: 'terms' }, rows.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));
  const ps = (...t) => t.map(q => h('p', {}, q));

  function guide1() {
    const sup = mode === 'sup';
    refill(P1.box, ps('Machine learning finds patterns in data. There are two main ways to do it, and you will try both on the same data. Choose one here. You can switch at any time.'), segs[0].el,
      h('h4', {}, sup ? 'Supervised learning: learning with answers' : 'Unsupervised learning: finding groups without answers'),
      sup ? ps('Think of a teacher showing a child many fruits and naming each one: "this is a lemon, this is an apple". Later the child can name a new fruit alone. The names given by the teacher are called labels.',
        'You will give the computer labelled examples. It will find the centre (the average position) of each class. To name a new point, it picks the class whose centre is closest. This method is called the nearest-centroid classifier.')
        : ps('Now nobody names the fruits. A child is given a mixed basket and told only "make 3 piles of similar fruits". The child can do it, but cannot say what each pile is called.',
          'You will hide the labels and ask the computer to make K groups of dots that lie close together. This method is called K-means clustering. A company uses the same idea to group customers when nobody has defined the groups in advance.'),
      h('h4', {}, 'Words you will meet'),
      terms(sup ? [['Feature', 'A measured value that describes an item, such as weight.'], ['Label or class', 'The correct answer for an item, such as "Apple".'], ['Training', 'The computer studies examples and finds the pattern.'], ['Testing', 'We check the computer on examples it has not seen.'], ['Centre (centroid)', 'The average position of a set of dots. It is drawn as a cross.'], ['Accuracy', 'Correct predictions divided by all predictions.']]
        : [['Feature', 'A measured value that describes an item, such as weight.'], ['Cluster or group', 'A set of dots that lie close together.'], ['K', 'How many groups you ask for. You choose it.'], ['Centre (centroid)', 'The average position of a group. It is drawn as a cross.'], ['Round', 'One repeat of: move the centres, then regroup the dots.'], ['Inertia', 'How spread out the groups are. A lower value means tighter groups.']]));
  }

  function guide2() {
    const s = d(), a = ABOUT[key], sup = mode === 'sup', rows = s.classes.flatMap((c, i) => s.y.map((v, j) => (v === i ? j : -1)).filter(j => j >= 0).slice(0, 2));
    refill(P2.box, sets[0].el, ps(a.about),
      terms([['One dot', `One ${a.one}. There are ${s.y.length} dots, so ${s.y.length} ${a.many}.`], ['Left to right: ' + s.features[0], a.x], ['Bottom to top: ' + s.features[1], a.y],
        sup ? ['Colour: the label', s.classes.map((c, i) => `${c} (${count(i)})`).join(', ') + '. This is what the model learns to predict.'] : ['Labels', 'They exist, but we hide them. K-means sees only the two numbers for each dot. That is why every dot is grey at the start.']]),
      h('h4', {}, `A few rows of the data (${rows.length} of ${s.y.length})`),
      UI.table([...s.features, sup ? 'Label' : 'Label (hidden)'], rows.map(j => [s.X[j][0], s.X[j][1], sup ? s.classes[s.y[j]] : '?'])),
      h('p', { class: 'hint' }, `Each row becomes one dot. The first row is the dot at ${s.X[rows[0]][0]} across and ${s.X[rows[0]][1]} up. ${s.source}.`),
      h('p', { class: 'answer' }, h('b', {}, 'What to expect: '), a[sup ? 'sup' : 'uns']));
  }

  // Part 3, supervised: why hold back test data, and what the share changes
  const sweeps = {}, sweep = () => sweeps[key] = sweeps[key] || [10, 20, 30, 40, 50].map(t => {
    const s = d(), a = Array.from({ length: 50 }, (_, r) => { const q = ML.split(s.X, s.y, t / 100, r + 1); return ML.evaluate(new ML.NearestCentroid().fit(q.train.X, q.train.y, s.classes.length), q.test.X, q.test.y, s.classes.length).accuracy; });
    return { t, n: ML.split(s.X, s.y, t / 100, 1).test.y.length, avg: ML.mean(a), lo: Math.min(...a), hi: Math.max(...a) };
  });
  let swept = false, tried = false;
  function guideSplit() {
    const s = d(), n = s.y.length, te = ML.split(s.X, s.y, share.value / 100, 1).test.y.length, tr = n - te, a = ABOUT[key], res = h('div', { class: 'gbody', 'aria-live': 'polite' });
    const show = () => {
      swept = true; const R = sweep(), lo = Math.min(...R.map(r => r.lo)), base = Math.max(0, Math.floor(lo * 10 - .5) / 10), x = v => (v - base) / (1 - base) * 100, A = R[0], B = R[4], w = r => Math.round((r.hi - r.lo) * 100);
      fill(res, h('p', {}, 'Each row is 50 real runs, and each run hides a different random set. The bar goes from the worst score to the best score. The dark line is the average.'),
        h('div', { class: 'ranges' }, R.map(r => h('div', { class: r.t === share.value ? 'now' : '' }, h('b', {}, `${r.t}% test`), h('div', { class: 'rbar', 'aria-hidden': 'true' }, h('i', { style: `left:${x(r.lo)}%;width:${Math.max(1, x(r.hi) - x(r.lo))}%` }), h('u', { style: `left:${x(r.avg)}%` })), h('span', {}, `${UI.pct(r.lo)} to ${UI.pct(r.hi)}, average ${UI.pct(r.avg)}`)))),
        h('p', { class: 'hint' }, `The left edge of the bars is ${UI.pct(base)} and the right edge is 100%.`),
        h('p', { class: 'answer' }, h('b', {}, 'What this shows: '), `With only ${A.n} test ${a.many}, the score changed by up to ${w(A)} percentage points depending on luck. With ${B.n} test ${a.many}, it changed by up to ${w(B)}. The average moved much less, because this simple method needs few examples to find a centre. Larger models, such as neural networks, usually lose accuracy when training data is cut.`));
    };
    fill(P3.t, 'Part 3. Why keep some data for testing?');
    refill(P3.box, ps('Suppose a teacher gives students 10 questions with answers, and then sets the same 10 questions in the exam. Full marks would not prove that they understood. They may have memorised the answers. A fair exam uses new questions.',
      'A model is the same. If we test it on the examples it studied, the score can look better than it really is. So we hide some data before training and use it only for the exam. This hidden part is the test set. The rest is the training set.'),
      shares[0].el,
      h('div', { class: 'split', role: 'img', 'aria-label': `${tr} for training, ${te} for testing` }, h('div', { style: `flex:${tr}` }, h('b', {}, tr), ' to learn from'), h('div', { class: 'te', style: `flex:${te}` }, h('b', {}, te), ' to test')),
      h('p', {}, `With ${share.value}%, the lab hides ${te} of the ${n} ${a.many}. They are picked at random, with the same share taken from every class so that no class is left out.`),
      h('h4', {}, 'Why 30%?'), ps('It is a common starting point, not a fixed rule. We want two things that pull against each other: plenty of data to learn from, and enough data to give a score we can trust. For small datasets like these, engineers often test with 20% to 30%. With millions of examples, even 1% can be enough, because 1% is still thousands of items.'),
      h('h4', {}, 'What happens if you change it?'),
      UI.table(['Test share', 'Benefit', 'Problem'], [['Small (10%)', 'More examples to learn from', 'The exam is very short. One lucky or unlucky point changes the score a lot.'], ['Medium (20% to 30%)', 'A good balance for small datasets', 'No serious problem in most cases'], ['Large (50%)', 'The score is steadier', 'Fewer examples to learn from, so a complex model may learn poorly.']]),
      h('div', { class: 'row' }, UI.btn('Test it: run all five sizes', show)), res);
    if (swept) show();
  }

  // Part 3, unsupervised: what K is and how to choose it
  const elbows = {}, elbow = () => elbows[key] = elbows[key] || [1, 2, 3, 4, 5, 6].map(K => { // best of 12 random starts for each K
    let best = null; for (let r = 1; r <= 12; r++) { const m = new ML.KMeans(d().X, K, r); let i = 0; while (!m.done && i++ < 200) m.step(); if (!best || m.inertia < best.inertia) best = m; } return best;
  });
  function thumb(m) {
    const W = 220, H = 150, c = h('canvas', { width: W * 2, height: H * 2, 'aria-hidden': 'true' }), g = c.getContext('2d'), X = d().X, lim = j => { const v = X.map(p => p[j]); return [Math.min(...v), Math.max(...v)]; }, bx = lim(0), by = lim(1);
    const px = p => [12 + (p[0] - bx[0]) / (bx[1] - bx[0]) * (W - 24), H - 12 - (p[1] - by[0]) / (by[1] - by[0]) * (H - 24)];
    g.scale(2, 2); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    X.forEach((p, i) => { UI.mark(g, ...px(p), m.labels[i], 3); g.fillStyle = UI.COLORS[m.labels[i]]; g.fill(); });
    m.centres().forEach(p => { const [x, y] = px(p); [['#fff', 6], ['#400063', 3]].forEach(([q, w]) => { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5); g.stroke(); }); });
    return c;
  }
  function elbowChart(E, bend) {
    const W = 460, H = 240, x = i => 50 + i * 76, top = E[0].inertia, y = v => 196 - v / top * 170;
    return svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'elbow', role: 'img', 'aria-label': 'Inertia for K from 1 to 6: ' + E.map(m => UI.num(m.inertia, 0)).join(', ') },
      svg('path', { d: 'M36 14V196H448', class: 'ax' }), svg('path', { d: 'M' + E.map((m, i) => `${x(i)} ${y(m.inertia)}`).join('L'), class: 'ln' }),
      E.map((m, i) => [svg('circle', { cx: x(i), cy: y(m.inertia), r: i + 1 === bend ? 9 : 5, class: i + 1 === bend ? 'on' : '' }), svg('text', { x: x(i) + 6, y: y(m.inertia) - 13, 'text-anchor': i ? 'middle' : 'start' }, UI.num(m.inertia, 1)), svg('text', { x: x(i), y: 215, 'text-anchor': 'middle' }, i + 1)]),
      svg('text', { x: 240, y: 235, 'text-anchor': 'middle' }, 'K, the number of groups'), svg('text', { x: 14, y: 105, 'text-anchor': 'middle', transform: 'rotate(-90 14 105)' }, 'Inertia'));
  }
  function guideK() {
    const a = ABOUT[key], n = d().y.length, res = h('div', { class: 'gbody', 'aria-live': 'polite' });
    const show = () => {
      tried = true; const E = elbow(), drop = i => 1 - E[i].inertia / E[i - 1].inertia, whole = v => Math.round(v * 100) + '%'; // drop(i): going from K = i to K = i + 1
      const bend = [2, 3, 4, 5].reduce((b, K) => (drop(K - 1) - drop(K) > drop(b - 1) - drop(b) ? K : b), 2);
      fill(res, h('p', {}, `The same ${n} ${a.many}, grouped with six values of K. Look at each picture and ask: do these groups look natural?`),
        h('div', { class: 'tries' }, E.map((m, i) => h('figure', { class: i + 1 === k.value ? 'now' : '' }, thumb(m), h('figcaption', {}, h('b', {}, 'K = ' + (i + 1)), ` Inertia ${UI.num(m.inertia, 1)}`)))),
        h('h4', {}, 'The elbow method'), h('p', {}, 'Now draw the inertia for each K. Inertia always gets smaller when K grows, so the lowest value is not the answer. Look for the bend, like an elbow in an arm. Before the bend, each new group helps a lot. After it, a new group helps only a little.'),
        elbowChart(E, bend),
        h('p', { class: 'answer' }, h('b', {}, `For this dataset the bend is near K = ${bend}. `), `Going from ${bend - 1} to ${bend} groups cut the inertia by ${whole(drop(bend - 1))}. Going from ${bend} to ${bend + 1} cut it by only ${whole(drop(bend))}. ${key === 'moons' ? 'But look at the picture for K = 2: the groups still cut across the two moons. The elbow helps you choose K. It does not tell you whether K-means suits the shape of the data.' : 'The bend is a guide, not a proof. Always look at the groups too.'}`));
    };
    fill(P3.t, 'Part 3. What is K, and why do you have to choose it?');
    refill(P3.box, ps('K is the number of groups you want K-means to make. If K = 3, it makes exactly 3 groups. If K = 5, it makes exactly 5, even if the data really has only 3.'),
      h('h4', {}, 'Why can the computer not decide?'), ps('Because there are no labels, nobody has told the computer how many kinds exist. Think of a company making college T-shirts. It can make 2 sizes, 3 sizes or 6 sizes. With 2 sizes, many students get a poor fit. With 20 sizes, everyone fits well, but it costs too much to make and stock. The number of sizes is a decision, and so is K.'),
      ks[0].el,
      h('h4', {}, 'What happens if K is wrong?'),
      UI.table(['Choice', 'What happens', 'T-shirt example'], [['K too small', 'Different kinds of items are forced into one group.', 'Small and medium students get the same shirt.'], ['K about right', 'Items inside a group are alike, and the groups differ from each other.', 'S, M and L'], ['K too large', 'One natural group is cut into pieces that mean nothing.', 'Two sizes that are almost the same']]),
      h('h4', {}, 'How do you choose K?'),
      h('ul', {}, ['Use what you know. If the seller has 3 kinds of fruit, start with K = 3.', 'Use the purpose. If a college can run only 2 support batches, K = 2 makes sense.', 'Look at the plot and count the clumps you can see.', 'Use the elbow method: try several values of K and compare the inertia.'].map(t => h('li', {}, t))),
      h('div', { class: 'row' }, UI.btn('Test it: try K from 1 to 6', show)), res,
      h('h4', {}, 'How K-means works, step by step'),
      h('ol', {}, [`It picks ${k.value} dots as the first centres, because K = ${k.value}.`, 'Every dot joins the group of its nearest centre.', 'Each centre moves to the average position of its group.', 'The dots choose their nearest centre again. Some may change group.', 'It repeats the last two steps until no dot changes group. Then it stops.'].map(t => h('li', {}, t))),
      h('p', { class: 'hint' }, 'Do not confuse this K with the K in KNN (Experiment 4). There, K is the number of nearest neighbours that vote on an answer.'));
    if (tried) show();
  }

  // ---------- Part 4: the experiment ----------
  const stage = h('div', { class: 'stage' }), out = h('div', { 'aria-live': 'polite' }), panel = h('div', { class: 'controls' }), badge = h('div');
  const plot = new UI.Plot(stage, { label: 'Scatter plot of the selected dataset', onTap: p => { if (mode !== 'sup') return; if (!model) UI.toast('Train the model first.'); else probe = p; draw(); } });
  stage.append(out);
  const stop = () => { clearInterval(timer); timer = null; };
  function reset() {
    stop(); model = ev = km = probe = null; const sup = mode === 'sup';
    guide1(); guide2(); (sup ? guideSplit : guideK)();
    refill(panel, segs[1].el, sets[1].el, sup ? [share.el, h('div', { class: 'row' }, UI.btn('Train model', train, 'main'))]
      : [k.el, h('div', { class: 'row' }, UI.btn('Step', () => { stop(); step(); }, 'main'), UI.btn('Run to the end', run), UI.btn('New start', () => { seed++; reset(); step(); })),
        h('p', { class: 'hint' }, 'Step shows one round at a time. New start picks different first centres, which can sometimes give different groups.')], h('p', { class: 'hint' }, d().source));
    fill(badge, UI.badge('real', sup ? 'The model is trained and tested in your browser. Accuracy is counted from the test points.' : 'K-means runs in your browser. The labels stay hidden from it.'));
    draw();
  }
  function train() {
    const s = d(); sp = ML.split(s.X, s.y, share.value / 100, 1); model = new ML.NearestCentroid().fit(sp.train.X, sp.train.y, s.classes.length);
    ev = ML.evaluate(model, sp.test.X, sp.test.y, s.classes.length); draw();
  }
  function step() { if (!km) km = new ML.KMeans(d().X, k.value, seed); else if (!km.step()) stop(); draw(); }
  function run() { stop(); if (!km || km.done) { km = null; } step(); timer = setInterval(step, 450); }
  function readSup() {
    const s = d(), a = ABOUT[key], wrong = ev.cm.flatMap((r, i) => r.map((n, j) => [n, i, j]).filter(([n, i2, j2]) => n && i2 !== j2)).sort((p, q) => q[0] - p[0]);
    return h('div', { class: 'gbody' }, h('h4', {}, 'How to read this result'),
      h('ul', {}, h('li', {}, 'The coloured areas show what the model would answer at each place. The border lies where two centres are equally near.'),
        h('li', {}, `Hollow dots are the ${ev.total} test ${a.many} that were hidden during training. Filled dots were used for training.`),
        h('li', {}, `Accuracy = ${ev.correct} correct ÷ ${ev.total} tested = ${UI.pct(ev.accuracy)}.`),
        h('li', {}, wrong.length ? 'Mistakes: ' + wrong.map(([n, i, j]) => `${n} ${s.classes[i]} called ${s.classes[j]}`).join('; ') + '. They happen where the classes overlap.' : `No mistakes on these ${ev.total} test ${a.many}. It does not mean the model can never be wrong.`)),
      h('p', { class: 'answer' }, probe ? `New point (${UI.num(probe[0], 1)}, ${UI.num(probe[1], 1)}): the closest centre is ${s.classes[model.predict(probe)]}, so that is the prediction.` : `Now tap anywhere on the plot. The model will predict the class of a new ${a.one} at that place.`));
  }
  function readUns() {
    const s = d(), a = ABOUT[key], K = k.value;
    if (!km.done) return h('p', {}, km.iter ? 'Each centre moved to the middle of its group, and the dots chose their nearest centre again. Some dots changed group, so press Step again.' : `The first ${K} centres are ${K} dots picked from the data. Every dot has joined its nearest centre. Press Step to move each centre to the middle of its group.`);
    const mix = Array.from({ length: K }, (_, g) => s.classes.map((_, c) => s.y.filter((v, i) => v === c && km.labels[i] === g).length));
    return h('div', { class: 'gbody' }, h('p', {}, 'Finished. No dot changed group in the last round.'), h('h4', {}, 'Now let us reveal the hidden labels'),
      UI.table(['Group', ...s.classes], mix.map((r, g) => ['Group ' + (g + 1), ...r])),
      h('p', {}, `K-means never saw these names. A good result has one large number in each row, which means the group holds mostly one kind of ${a.one}. "Match with real labels" is the share of ${a.many} that belong to the most common class of their group. In real projects there are usually no labels to check against.`),
      K === s.classes.length ? null : h('p', { class: 'answer' }, `You asked for ${K} groups, but the data has ${s.classes.length} real classes. ` + (K < s.classes.length ? 'So at least one group must hold more than one class.' : 'So at least one class has been cut into pieces. The match can stay high even then, so compare it only for equal K.')));
  }
  function draw() {
    const s = d();
    if (mode === 'sup') {
      plot.set({ X: s.X, y: s.y, classes: s.classes, features: s.features, region: model && (x => model.proba(x)), hollow: model && new Set(sp.test.ids), centres: model && model.centroids, probe: model && probe });
      fill(out, model ? [UI.stats([['Test accuracy', UI.pct(ev.accuracy), `${ev.correct} of ${ev.total} test points correct`], ['Training points', sp.train.y.length], ['Test points', ev.total]]), readSup()]
        : h('p', {}, `These are your ${s.y.length} ${ABOUT[key].many}. Press Train model. The model will find the centre of each class.`));
    } else {
      plot.set({ X: s.X, y: km ? km.labels : s.y, classes: Array.from({ length: k.value }, (_, i) => 'Group ' + (i + 1)), features: s.features, plain: !km, centres: km && km.centres() });
      fill(out, km ? [UI.stats([['Round', km.iter], ['Inertia', UI.num(km.inertia, 1), 'lower = tighter groups'], ['Match with real labels', km.done ? UI.pct(ML.purity(km.labels, s.y, k.value)) : 'after it stops']]), readUns()]
        : h('p', {}, `Labels are hidden, so every dot is grey. Press Step to place ${k.value} centres and form the first groups.`));
    }
  }
  host.append(P1.el, P2.el, P3.el, h('section', { class: 'part' }, h('h3', {}, 'Part 4. Run the experiment'), badge, h('div', { class: 'bench' }, panel, stage))); reset();
  return {
    observe: () => mode === 'sup' ? (model && { canvas: plot.c, row: { Method: 'Supervised (nearest centroid)', Dataset: d().name, Setting: share.value + '% test', Result: `Accuracy ${UI.pct(ev.accuracy)} (${ev.correct}/${ev.total})` } })
      : (km && { canvas: plot.c, row: { Method: 'Unsupervised (K-means)', Dataset: d().name, Setting: 'K = ' + k.value, Result: `Inertia ${UI.num(km.inertia, 1)} after ${km.iter} rounds` + (km.done ? `, match ${UI.pct(ML.purity(km.labels, d().y, k.value))}` : ' (not finished)') } }),
    destroy() { stop(); plot.destroy(); }
  };
};
