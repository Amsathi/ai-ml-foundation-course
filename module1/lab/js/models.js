/* models.js - the data makers and small models behind the six Module 1 experiments.
   There is no page code here, so it can be checked with Node. Needs ml.js. */
(function (root) {
  'use strict';
  const ML = root.ML || require('./ml.js'), M1 = {};
  const { rng, gauss, mean } = ML, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 1.1 scam messages ----------
  // A rule list calls a message a scam when it contains any of the words, exactly as typed.
  M1.ruleHit = (rules, text) => { const w = ML.words(text); return rules.find(r => w.includes(r)); };
  // counts: right, scams missed, normal messages blocked
  M1.score = (isScam, list) => {
    const r = { right: 0, missed: 0, blocked: 0, total: list.length, out: [] };
    list.forEach(([t, y]) => { const s = isScam(t) ? 1 : 0; r.out.push(s); if (s === y) r.right++; else if (y) r.missed++; else r.blocked++; });
    return r;
  };
  M1.trainText = list => new ML.NaiveBayes().fit(list.map(m => m[0]), list.map(m => m[1]), 2);

  // ---------- 1.2 two spirals, for the data / computing / algorithm experiment ----------
  M1.spiral = (n, seed) => {
    const r = rng(seed), X = [], y = [];
    for (let i = 0; i < n; i++) { const c = i % 2, t = .5 + Math.sqrt(r()) * 9.5, a = t + c * Math.PI, q = t / 10; X.push([q * Math.cos(a) + gauss(r) * .025, q * Math.sin(a) + gauss(r) * .025]); y.push(c); }
    return { X, y };
  };

  // ---------- 1.3 shapes drawn by hand ----------
  const N = M1.GRID = 14;
  // Turns pen strokes (lists of [x, y]) into a small picture: cut to the drawing, centre it, then draw it N x N.
  M1.raster = strokes => {
    const P = strokes.flat(); if (P.length < 2) return null;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), size = Math.max(x1 - x0, y1 - y0);
    if (size < 1e-6) return null;
    const k = (N - 3) / size, ox = (N - 1) / 2 - k * (x0 + x1) / 2, oy = (N - 1) / 2 - k * (y0 + y1) / 2, g = Array(N * N).fill(0);
    const dot = (x, y) => { for (let j = Math.floor(y) - 1; j <= y + 2; j++) for (let i = Math.floor(x) - 1; i <= x + 2; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const v = clamp(1.35 - Math.hypot(i - x, j - y), 0, 1); if (v > g[j * N + i]) g[j * N + i] = v; } };
    strokes.forEach(s => { for (let i = 0; i < s.length; i++) { const a = s[Math.max(0, i - 1)], b = s[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * k * 2)); for (let q = 0; q <= n; q++) dot((a[0] + (b[0] - a[0]) * q / n) * k + ox, (a[1] + (b[1] - a[1]) * q / n) * k + oy); } });
    return g;
  };
  M1.SHAPES = ['Circle', 'Square', 'Triangle'];
  // One wobbly shape, as a person might draw it.
  M1.shape = (c, r) => {
    const rot = gauss(r) * .12, sx = 1, sy = .72 + r() * .56, out = [], wob = .02 + r() * .05;
    const corners = c === 1 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[(r() - .5) * .9, -1], [1, 1], [-1, 1]];
    if (c === 0) { const s = r() * 7, over = 2 * Math.PI * (.93 + r() * .14), f = r() * 7; for (let i = 0; i <= 40; i++) { const a = s + over * i / 40, q = 1 + wob * 1.6 * Math.sin(2 * a + f) + wob * .8 * Math.sin(3 * a + f * 2); out.push([q * Math.cos(a), q * Math.sin(a)]); } }
    else { const C = corners.map(p => [p[0] + gauss(r) * wob * 1.8, p[1] + gauss(r) * wob * 1.8]), bend = C.map(() => gauss(r) * wob); C.push([C[0][0] + gauss(r) * wob * 1.6, C[0][1] + gauss(r) * wob * 1.6]); for (let e = 0; e < C.length - 1; e++) { const [a, b] = [C[e], C[e + 1]]; for (let i = 0; i <= 12; i++) { const t = i / 12, d = 4 * t * (1 - t) * bend[e]; out.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * d]); } } }
    return [out.map(([x, y]) => { x *= sx; y *= sy; return [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; })];
  };
  M1.shapeSet = (n, seed) => { const r = rng(seed), X = [], y = []; for (let i = 0; i < n; i++) { X.push(M1.raster(M1.shape(i % 3, r))); y.push(i % 3); } return { X, y }; };
  M1.shapeNet = () => new ML.MLP([N * N, 20, 3], { activation: 'tanh', seed: 4 });
  // Drawings outside the AI's job, on the same -1..1 board.
  const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  M1.ODD = {
    Star: [ring(10, t => { const i = Math.round(t * 10), q = i % 2 ? .42 : 1, a = -Math.PI / 2 + i * Math.PI / 5; return [q * Math.cos(a), q * Math.sin(a)]; })],
    'Letter A': [[[-.8, 1], [0, -1], [.8, 1]], [[-.42, .25], [.42, .25]]],
    Heart: [ring(40, t => { const a = t * 2 * Math.PI; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; })],
    'Number 7': [[[-.7, -1], [.7, -1], [-.2, 1]]],
    Spiral: [ring(60, t => { const a = t * 5 * Math.PI; return [t * Math.cos(a), t * Math.sin(a)]; })],
    'Smiling face': [ring(40, t => [Math.cos(t * 2 * Math.PI), Math.sin(t * 2 * Math.PI)]), ring(12, t => [-.5 + t, .3 + .25 * Math.sin(t * Math.PI)]), [[-.35, -.3], [-.33, -.2]], [[.35, -.3], [.33, -.2]]]
  };

  // ---------- 1.4a mangoes ----------
  // The AI sees two numbers for each photo: how yellow the skin is (0-100) and how speckled it is (0-100).
  M1.mango = (variety, ripe, r) => {
    const g = (m, s) => Math.round(clamp(m + gauss(r) * s, 2, 98));
    return variety === 'Alphonso' ? { variety, ripe, yellow: ripe ? g(82, 7) : g(24, 7), speckle: g(18, 7) } : { variety, ripe, yellow: ripe ? g(27, 6) : g(15, 5), speckle: ripe ? g(74, 8) : g(18, 7) };
  };
  const batch = (plan, seed) => { const r = rng(seed); return plan.flatMap(([v, ripe, n]) => Array.from({ length: n }, () => M1.mango(v, ripe, r))); };
  M1.mangoTrain = batch([['Alphonso', 1, 6], ['Alphonso', 0, 6], ['Langra', 1, 6], ['Langra', 0, 6]], 12);
  M1.mangoTest = batch([['Alphonso', 1, 8], ['Alphonso', 0, 8], ['Langra', 1, 8], ['Langra', 0, 8]], 77);
  const feat = m => [m.yellow, m.speckle];
  M1.trainMango = (list, wrongShare, seed) => { // wrongShare: part of the answer key that is wrong
    const y = list.map(m => m.ripe), n = Math.round(list.length * wrongShare), r = rng(seed || 3), ids = list.map((_, i) => i).sort(() => r() - .5).slice(0, n);
    ids.forEach(i => { y[i] = 1 - y[i]; });
    if (new Set(y).size < 2) return null;
    const m = new ML.Logistic({ lr: .5, epochs: 400 }).fit(list.map(feat), y, 2);
    return { ripe: q => m.proba(feat(q))[1], wrong: n };
  };
  M1.testMango = (model, list) => { const by = {}; list.forEach(m => { const b = by[m.variety] = by[m.variety] || { right: 0, n: 0 }; b.n++; b.right += +((model.ripe(m) >= .5) === !!m.ripe); }); const v = Object.values(by); return { by, right: v.reduce((s, b) => s + b.right, 0), n: list.length }; };

  // ---------- 1.4b robot arm: learns by reward ----------
  const LIFT_POS = [.08, .5, .97, .5, .08], LIFT_GRIP = [.4, .8, .99], BREAK = [0, .04, .6];
  M1.GRIPS = ['Gentle', 'Medium', 'Firm'];
  M1.Arm = class {
    constructor(o) { this.r = rng(o.seed); this.curiosity = o.curiosity; this.penalty = o.penalty; this.q = Array(15).fill(0); this.n = Array(15).fill(0); this.log = []; }
    best() { const m = Math.max(...this.q), c = this.q.map((v, i) => (v === m ? i : -1)).filter(i => i >= 0); return c[Math.floor(this.r() * c.length)]; }
    step() {
      const explore = this.r() < this.curiosity, a = explore ? Math.floor(this.r() * 15) : this.best(), pos = a % 5, grip = Math.floor(a / 5);
      const lift = this.r() < LIFT_POS[pos] * LIFT_GRIP[grip], broke = this.r() < BREAK[grip], reward = (lift ? 1 : 0) - (broke ? this.penalty : 0);
      this.n[a]++; this.q[a] += (reward - this.q[a]) / this.n[a]; // running average of the reward for this move
      const t = { a, pos, grip, explore, lift, broke, reward, good: lift && !broke }; this.log.push(t); return t;
    }
    recent(k) { const l = this.log.slice(-k); return l.length ? { good: mean(l.map(t => +t.good)), broke: mean(l.map(t => +t.broke)), n: l.length } : null; }
    favourite() { const m = Math.max(...this.q); return m > 0 ? this.q.indexOf(m) : -1; }
  };

  // ---------- 1.5 inspection ----------
  M1.S = 72; // picture size in pixels
  // Each branch draws its own item. t = strength of the fault, 0 when the item is good.
  // The pictures are arrays of grey levels, 0-255, so the AI measures the same pixels the learner sees.
  M1.item = (branch, r) => {
    const S = M1.S, a = new Float32Array(S * S), faulty = r() < .4 ? 1 : 0, t = faulty ? .06 + r() * .94 : 0, decoy = !faulty && r() < .4;
    const put = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < S && y < S) a[y * S + x] = v; }, add = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < S && y < S) a[y * S + x] += v; };
    const box = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, v); };
    const disc = (x, y, q, v) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q) add(x + i, y + j, v); };
    const line = (dark, len, wild) => { let x = 12 + r() * (S - 24), y = 12 + r() * (S - 24), d = r() * 6.3; for (let i = 0; i < len; i++) { add(x, y, -dark); add(x + 1, y, -dark * .6); d += (r() - .5) * wild; x += Math.cos(d); y += Math.sin(d); if (x < 3 || x > S - 4 || y < 3 || y > S - 4) d += 2; } };
    if (branch === 'civil') { // concrete: crack, or a harmless damp stain
      a.fill(172); if (faulty) line(22 + 90 * t, 20 + 50 * t, .4); if (decoy) disc(18 + r() * 36, 18 + r() * 36, 4 + r() * 7 | 0, -18 - r() * 26);
    } else if (branch === 'mechanical') { // machined ring: scratch on the face, or an oil spot
      a.fill(235); disc(36, 36, 31, -95); disc(36, 36, 11, 95); if (faulty) { const g = r() * 6.3; for (let i = -6 - 11 * t; i < 6 + 11 * t; i += .5) { const x = 36 + 21 * Math.cos(g) + i * Math.sin(g), y = 36 + 21 * Math.sin(g) - i * Math.cos(g); add(x, y, -12 - 45 * t); add(x + 1, y, -7 - 24 * t); } } if (decoy) { const g = r() * 6.3; disc(36 + 21 * Math.cos(g), 36 + 21 * Math.sin(g), 3 + r() * 3 | 0, -18 - r() * 30); }
    } else if (branch === 'electrical') { // solar panel: dead cell, or a passing shadow
      a.fill(215); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) box(3 + i * 17, 3 + j * 17, 15, 15, 104 + r() * 22); if (faulty) { const i = r() * 4 | 0, j = r() * 4 | 0; box(3 + i * 17, 3 + j * 17, 15, 15, 112 - 10 - 72 * t); } if (decoy) { const x = r() * 30 | 0, w = 22 + r() * 16 | 0, v = -14 - r() * 32; for (let j = 0; j < S; j++) for (let i = x; i < x + w; i++) add(i, j, v); }
    } else { // circuit board: missing or shifted chip, or a slightly pale chip
      a.fill(150); const hit = faulty ? r() * 9 | 0 : -1, pale = decoy ? r() * 9 | 0 : -1;
      for (let k = 0; k < 9; k++) { const x = 6 + (k % 3) * 22, y = 6 + (k / 3 | 0) * 22; for (let q = 0; q < 4; q++) { box(x - 2, y + 1 + q * 4, 20, 2, 215); } if (k === hit && t > .62) continue; const dx = k === hit ? Math.round(1 + 7 * t) : 0; box(x + dx, y, 16, 16, k === pale ? 95 + r() * 50 : 48); }
    }
    for (let i = 0; i < a.length; i++) a[i] = clamp(a[i] + gauss(r) * 8, 0, 255);
    return { px: a, faulty, t, decoy };
  };
  // What the AI measures. It compares the picture with a good example, so it looks at differences, not at the whole scene.
  const REF = {};
  M1.reference = branch => { if (REF[branch]) return REF[branch]; const r = rng(5), g = []; while (g.length < 24) { const q = M1.item(branch, r); if (!q.faulty && !q.decoy) g.push(q.px); } return REF[branch] = g[0].map((_, i) => mean(g.map(p => p[i]))); };
  M1.measure = (branch, px) => {
    const S = M1.S, ref = M1.reference(branch), d = px.map((v, i) => v - ref[i]), n = d.length; let dark = 0, very = 0, edge = 0, worst = 0;
    for (let i = 0; i < n; i++) { if (d[i] < -24) dark++; if (d[i] < -45) very++; if (d[i] > 45) edge++; }
    for (let j = 0; j + 9 <= S; j += 3) for (let i = 0; i + 9 <= S; i += 3) { let s = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) s += d[(j + y) * S + i + x]; worst = Math.max(worst, Math.abs(s) / 81); }
    return [Math.sqrt(dark), Math.sqrt(very), Math.sqrt(edge), worst];
  };
  // Payments, for Computer Science: three facts in place of a picture.
  M1.payment = r => {
    const faulty = r() < .4 ? 1 : 0, odd = !faulty && r() < .25, pick = a => a[Math.floor(r() * a.length)];
    const amount = Math.round(faulty ? Math.exp(7.9 + gauss(r) * 1) : Math.exp((odd ? 7.7 : 5.6) + gauss(r) * .9)), hour = faulty ? pick([0, 1, 2, 3, 4, 23, 13, 19]) : odd ? pick([22, 23, 0, 12]) : 8 + Math.floor(r() * 14), isNew = r() < (faulty ? .85 : odd ? .5 : .15), tries = faulty ? 1 + Math.floor(r() * 5) : 1 + +(r() < .12);
    return { faulty, amount, hour, isNew, tries };
  };
  M1.features = (branch, q) => branch === 'cs' ? [Math.log(q.amount), q.hour < 6 || q.hour > 22 ? 1 : 0, +q.isNew, q.tries] : M1.measure(branch, q.px);
  M1.make = (branch, n, seed) => { const r = rng(seed); return Array.from({ length: n }, () => branch === 'cs' ? M1.payment(r) : M1.item(branch, r)); };
  M1.trainInspector = branch => { const set = M1.make(branch, 160, 900), m = new ML.Logistic({ lr: .6, epochs: 250 }).fit(set.map(q => M1.features(branch, q)), set.map(q => q.faulty), 2); return q => m.proba(M1.features(branch, q))[1]; };
  // ans: 1 faulty, 0 good, null not answered in time (the item is passed as good)
  M1.judge = (items, ans) => { const r = { right: 0, missed: 0, alarms: 0, n: items.length }; items.forEach((q, i) => { const a = ans[i] || 0; if (a === q.faulty) r.right++; else if (q.faulty) r.missed++; else r.alarms++; }); return r; };

  // ---------- 1.6 hiring ----------
  M1.COLS = [['score', 'Test score'], ['exp', 'Projects done'], ['gender', 'Gender'], ['gap', 'Career break']];
  M1.people = (n, seed) => { // men and women get the same skills; only the career break differs
    const r = rng(seed); return Array.from({ length: n }, (_, i) => {
      const woman = i % 2, score = Math.round(clamp(62 + gauss(r) * 13, 20, 100)), exp = Math.round(clamp(4 + gauss(r) * 2, 0, 10)), gap = +(r() < (woman ? .6 : .08));
      const skill = (score - 62) / 13 + (exp - 4) / 2, fair = +(skill > .2), past = +(skill + gauss(r) * .35 - (woman ? 1.3 : 0) - (gap ? .5 : 0) > -.45);
      return { score, exp, gender: woman, gap, fair, past };
    });
  };
  M1.trainHiring = (list, cols, label) => { if (!cols.length) return null; const m = new ML.Logistic({ lr: .8, epochs: 300 }).fit(list.map(p => cols.map(c => p[c])), list.map(p => p[label]), 2); return p => m.proba(cols.map(c => p[c]))[1]; };
  M1.audit = (model, list) => {
    const rate = g => mean(list.filter(p => p.gender === g).map(p => +(model(p) >= .5)));
    return { men: rate(0), women: rate(1), gap: rate(0) - rate(1), skill: mean(list.map(p => +((model(p) >= .5) === !!p.fair))) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M1; else root.M1 = M1;
})(typeof self !== 'undefined' ? self : this);
