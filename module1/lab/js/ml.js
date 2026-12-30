/* ml.js - the machine-learning engine.
   Every algorithm here is really executed in the student's browser.
   No DOM code lives in this file, so it can be tested with Node (see tests/ml.test.js). */
(function (root) {
  'use strict';

  // ---------- helpers ----------
  function rng(seed) { // mulberry32: repeatable random numbers
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  }
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))) || 1; };
  const dist2 = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
  const argmax = a => a.reduce((b, v, i) => (v > a[b] ? i : b), 0);
  function softmax(z) {
    const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((x, y) => x + y, 0);
    return e.map(v => v / s);
  }
  function shuffle(a, r) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Stratified split: each class keeps the same share in train and test.
  function split(X, y, testShare, seed) {
    const r = rng(seed), train = [], test = [];
    [...new Set(y)].sort((a, b) => a - b).forEach(c => {
      const idx = shuffle(y.map((v, i) => (v === c ? i : -1)).filter(i => i >= 0), r);
      const n = Math.min(idx.length - 1, Math.max(1, Math.round(idx.length * testShare)));
      test.push(...idx.slice(0, n)); train.push(...idx.slice(n));
    });
    const pick = ids => ({ X: ids.map(i => X[i]), y: ids.map(i => y[i]), ids });
    return { train: pick(shuffle(train, r)), test: pick(test) };
  }

  // Standard scaling, learned from training data only.
  function scaler(X) {
    const d = X[0].length, m = [], s = [];
    for (let j = 0; j < d; j++) { const c = X.map(x => x[j]); m.push(mean(c)); s.push(std(c)); }
    return { mean: m, std: s, transform: x => x.map((v, j) => (v - m[j]) / s[j]) };
  }

  // ---------- regression ----------
  function linearFit(x, y) { // ordinary least squares
    const mx = mean(x), my = mean(y);
    let sxy = 0, sxx = 0;
    x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; });
    if (sxx === 0) return null; // vertical data: no line exists
    const m = sxy / sxx;
    return { m, b: my - m * mx };
  }
  function regressionMetrics(x, y, m, b) {
    const my = mean(y);
    let sse = 0, sst = 0, abs = 0;
    x.forEach((v, i) => { const e = y[i] - (m * v + b); sse += e * e; abs += Math.abs(e); sst += (y[i] - my) ** 2; });
    return { mse: sse / x.length, rmse: Math.sqrt(sse / x.length), mae: abs / x.length, r2: sst ? 1 - sse / sst : null };
  }
  // One gradient-descent step on z = (x - mean) / std. Returns the line in original units.
  class LinearGD {
    constructor(x, y) {
      this.y = y; this.mx = mean(x); this.sx = std(x); this.sy = std(y); this.my = mean(y);
      this.z = x.map(v => (v - this.mx) / this.sx); this.w = 0; this.c = -1; this.epoch = 0;
    }
    step(lr) {
      let gw = 0, gc = 0; const n = this.y.length;
      this.z.forEach((z, i) => {
        const e = this.w * z + this.c - (this.y[i] - this.my) / this.sy;
        gw += 2 * e * z / n; gc += 2 * e / n;
      });
      this.w -= lr * gw; this.c -= lr * gc; this.epoch++;
      return this.line();
    }
    line() {
      const m = this.w * this.sy / this.sx;
      return { m, b: this.c * this.sy + this.my - m * this.mx };
    }
  }

  // ---------- classifiers: all share fit(X, y, k), proba(x), predict(x) ----------
  class Base {
    predict(x) { return argmax(this.proba(x)); }
  }
  class NearestCentroid extends Base {
    fit(X, y, k) {
      this.s = scaler(X); this.k = k;
      const Z = X.map(this.s.transform);
      this.z = Array.from({ length: k }, (_, c) => {
        const m = Z.filter((_, i) => y[i] === c);
        return m[0].map((_, j) => mean(m.map(p => p[j])));
      });
      this.centroids = this.z.map(c => c.map((v, j) => v * this.s.std[j] + this.s.mean[j]));
      return this;
    }
    distances(x) { const z = this.s.transform(x); return this.z.map(c => Math.sqrt(dist2(z, c))); }
    proba(x) { const d = this.distances(x), i = d.indexOf(Math.min(...d)); return d.map((_, j) => +(i === j)); }
  }
  class KNN extends Base {
    constructor(o) { super(); this.n = o.k; }
    fit(X, y, k) { this.s = scaler(X); this.Z = X.map(this.s.transform); this.y = y; this.k = k; return this; }
    neighbours(x) {
      const z = this.s.transform(x);
      return this.Z.map((p, i) => [dist2(p, z), i]).sort((a, b) => a[0] - b[0]).slice(0, this.n).map(v => v[1]);
    }
    proba(x) {
      const p = Array(this.k).fill(0), nb = this.neighbours(x);
      nb.forEach(i => { p[this.y[i]] += 1 / nb.length; });
      p[this.y[nb[0]]] += 1e-9; // tie-break: the closest neighbour wins
      return p;
    }
  }
  class Logistic extends Base { // softmax regression trained with gradient descent
    constructor(o) { super(); this.lr = o.lr; this.epochs = o.epochs; }
    fit(X, y, k) {
      this.s = scaler(X); const Z = X.map(this.s.transform), n = X.length, d = X[0].length;
      this.W = Array.from({ length: k }, () => Array(d + 1).fill(0)); this.loss = [];
      for (let e = 0; e < this.epochs; e++) {
        const G = this.W.map(w => w.map(() => 0)); let L = 0;
        Z.forEach((z, i) => {
          const p = softmax(this.raw(z)); L -= Math.log(Math.max(p[y[i]], 1e-12)) / n;
          for (let c = 0; c < k; c++) {
            const g = (p[c] - (y[i] === c)) / n;
            for (let j = 0; j < d; j++) G[c][j] += g * z[j];
            G[c][d] += g;
          }
        });
        this.W.forEach((w, c) => w.forEach((_, j) => { w[j] -= this.lr * G[c][j]; }));
        this.loss.push(L);
      }
      return this;
    }
    raw(z) { return this.W.map(w => w.reduce((s, v, j) => s + v * (j < z.length ? z[j] : 1), 0)); }
    proba(x) { return softmax(this.raw(this.s.transform(x))); }
  }
  class DecisionTree extends Base { // CART with Gini impurity
    constructor(o) { super(); this.maxDepth = o.maxDepth; }
    fit(X, y, k) { this.k = k; this.leaves = 0; this.root = this.grow(X, y, 0); return this; }
    grow(X, y, depth) {
      const counts = Array(this.k).fill(0); y.forEach(c => counts[c]++);
      const n = y.length, gini = (c, t) => 1 - c.reduce((s, v) => s + (v / t) ** 2, 0), g = gini(counts, n);
      const node = { counts, n, gini: g };
      let best = null;
      if (depth < this.maxDepth && g > 0) {
        for (let f = 0; f < X[0].length; f++) {
          const o = X.map((x, i) => [x[f], y[i]]).sort((a, b) => a[0] - b[0]);
          const L = Array(this.k).fill(0), R = counts.slice();
          for (let i = 0; i < n - 1; i++) {
            L[o[i][1]]++; R[o[i][1]]--;
            if (o[i][0] === o[i + 1][0]) continue;
            const s = ((i + 1) * gini(L, i + 1) + (n - i - 1) * gini(R, n - i - 1)) / n;
            if (!best || s < best.s - 1e-12) best = { s, f, t: (o[i][0] + o[i + 1][0]) / 2 };
          }
        }
      }
      if (!best) { this.leaves++; return node; }
      node.f = best.f; node.t = best.t;
      const l = [], r = []; X.forEach((x, i) => (x[best.f] <= best.t ? l : r).push(i));
      node.left = this.grow(l.map(i => X[i]), l.map(i => y[i]), depth + 1);
      node.right = this.grow(r.map(i => X[i]), r.map(i => y[i]), depth + 1);
      return node;
    }
    proba(x) {
      let n = this.root;
      while (n.left) n = x[n.f] <= n.t ? n.left : n.right;
      return n.counts.map(c => c / n.n);
    }
  }

  function evaluate(model, X, y, k) {
    const cm = Array.from({ length: k }, () => Array(k).fill(0)); // rows actual, columns predicted
    X.forEach((x, i) => { cm[y[i]][model.predict(x)]++; });
    const correct = cm.reduce((s, r, i) => s + r[i], 0);
    const perClass = cm.map((r, c) => {
      const col = cm.reduce((s, q) => s + q[c], 0), row = r.reduce((s, v) => s + v, 0);
      return { precision: col ? r[c] / col : null, recall: row ? r[c] / row : null };
    });
    return { cm, correct, total: y.length, accuracy: correct / y.length, perClass };
  }

  // ---------- clustering ----------
  class KMeans {
    constructor(X, k, seed) {
      this.s = scaler(X); this.Z = X.map(this.s.transform); this.k = k; this.iter = 0; this.done = false;
      const r = rng(seed);
      // k-means++ start: spread the first centres apart
      this.c = [this.Z[Math.floor(r() * X.length)]];
      while (this.c.length < k) {
        const d = this.Z.map(z => Math.min(...this.c.map(c => dist2(z, c))));
        let t = r() * d.reduce((a, b) => a + b, 0), i = 0;
        while ((t -= d[i]) > 0 && i < d.length - 1) i++;
        this.c.push(this.Z[i]);
      }
      this.assign();
    }
    assign() {
      const old = this.labels;
      this.labels = this.Z.map(z => { const d = this.c.map(c => dist2(z, c)); return d.indexOf(Math.min(...d)); });
      this.inertia = this.Z.reduce((s, z, i) => s + dist2(z, this.c[this.labels[i]]), 0);
      return !old || old.some((v, i) => v !== this.labels[i]);
    }
    step() {
      if (this.done) return false;
      this.c = this.c.map((c, k) => {
        const m = this.Z.filter((_, i) => this.labels[i] === k);
        return m.length ? c.map((_, j) => mean(m.map(p => p[j]))) : c;
      });
      this.iter++; this.done = !this.assign();
      return !this.done;
    }
    centres() { return this.c.map(c => c.map((v, j) => v * this.s.std[j] + this.s.mean[j])); }
  }
  // Share of points whose cluster's most common true class matches their own.
  function purity(labels, y, k) {
    let ok = 0;
    for (let c = 0; c < k; c++) {
      const n = {}; labels.forEach((l, i) => { if (l === c) n[y[i]] = (n[y[i]] || 0) + 1; });
      ok += Math.max(0, ...Object.values(n));
    }
    return ok / y.length;
  }

  // ---------- neural network (fully connected, softmax output, plain mini-batch gradient descent) ----------
  const ACT = {
    tanh: [Math.tanh, a => 1 - a * a],
    relu: [z => (z > 0 ? z : 0), a => (a > 0 ? 1 : 0)],
    sigmoid: [z => 1 / (1 + Math.exp(-z)), a => a * (1 - a)]
  };
  class MLP extends Base {
    constructor(sizes, o) { // sizes e.g. [2, 4, 3, 2]
      super();
      this.sizes = sizes; this.act = o.activation || 'tanh'; this.r = rng(o.seed || 1); this.epoch = 0;
      this.W = []; this.B = [];
      for (let l = 1; l < sizes.length; l++) {
        const sc = Math.sqrt((this.act === 'relu' ? 2 : 1) / sizes[l - 1]);
        this.W.push(Array.from({ length: sizes[l] }, () => Array.from({ length: sizes[l - 1] }, () => gauss(this.r) * sc)));
        this.B.push(Array(sizes[l]).fill(0));
      }
    }
    forward(x) { // activations of every layer
      const A = [x], last = this.W.length - 1, f = ACT[this.act][0];
      this.W.forEach((W, l) => {
        const a = A[l], z = W.map((w, i) => { let s = this.B[l][i]; for (let j = 0; j < a.length; j++) s += w[j] * a[j]; return s; });
        A.push(l === last ? softmax(z) : z.map(f));
      });
      return A;
    }
    proba(x) { const A = this.forward(x); return A[A.length - 1]; }
    gradients(X, y) { // average gradient of cross-entropy, by backpropagation
      const gW = this.W.map(W => W.map(w => w.map(() => 0))), gB = this.B.map(b => b.map(() => 0));
      const d = ACT[this.act][1], n = X.length;
      X.forEach((x, s) => {
        const A = this.forward(x);
        let e = A[A.length - 1].map((p, c) => p - (c === y[s]));
        for (let l = this.W.length - 1; l >= 0; l--) {
          const a = A[l];
          for (let i = 0; i < e.length; i++) {
            gB[l][i] += e[i] / n;
            for (let j = 0; j < a.length; j++) gW[l][i][j] += e[i] * a[j] / n;
          }
          if (l) e = a.map((v, j) => { let t = 0; for (let i = 0; i < e.length; i++) t += this.W[l][i][j] * e[i]; return t * d(v); });
        }
      });
      return { gW, gB };
    }
    trainEpoch(X, y, lr, batch) {
      const order = shuffle(X.map((_, i) => i), this.r);
      for (let s = 0; s < order.length; s += batch) {
        const ids = order.slice(s, s + batch), g = this.gradients(ids.map(i => X[i]), ids.map(i => y[i]));
        this.W.forEach((W, l) => W.forEach((w, i) => { w.forEach((_, j) => { w[j] -= lr * g.gW[l][i][j]; }); this.B[l][i] -= lr * g.gB[l][i]; }));
      }
      this.epoch++;
    }
    loss(X, y) { return mean(X.map((x, i) => -Math.log(Math.max(this.proba(x)[y[i]], 1e-12)))); }
    accuracy(X, y) { return mean(X.map((x, i) => +(this.predict(x) === y[i]))); }
  }

  // ---------- text ----------
  const words = t => (t.toLowerCase().match(/[a-z0-9']+/g) || []);
  class NaiveBayes {
    fit(texts, y, k) {
      this.k = k; this.vocab = new Set(); this.n = Array(k).fill(0); this.docs = Array(k).fill(0);
      this.count = Array.from({ length: k }, () => ({}));
      texts.forEach((t, i) => { this.docs[y[i]]++; words(t).forEach(w => { this.vocab.add(w); this.n[y[i]]++; this.count[y[i]][w] = (this.count[y[i]][w] || 0) + 1; }); });
      return this;
    }
    wordP(w, c) { return ((this.count[c][w] || 0) + 1) / (this.n[c] + this.vocab.size); }
    proba(t) {
      const N = this.docs.reduce((a, b) => a + b, 0), known = words(t).filter(w => this.vocab.has(w));
      return softmax(this.docs.map((d, c) => known.reduce((s, w) => s + Math.log(this.wordP(w, c)), Math.log(d / N))));
    }
  }
  class NGram { // a very small language model: counts which word follows the last one or two
    fit(text) {
      this.next = {};
      text.toLowerCase().split(/[.\n]+/).map(words).filter(s => s.length).forEach(s => {
        const t = ['^', ...s, '.'];
        for (let i = 1; i < t.length; i++) {
          this.add(t[i - 1], t[i]);
          if (i > 1) this.add(t[i - 2] + ' ' + t[i - 1], t[i]);
        }
      });
      return this;
    }
    add(c, w) { (this.next[c] = this.next[c] || {})[w] = (this.next[c][w] || 0) + 1; }
    dist(text, temperature) { // null when the last word was never seen
      const w = words(text), last = w.slice(-2).join(' ');
      const c = w.length === 0 ? '^' : (w.length > 1 && this.next[last]) ? last : w[w.length - 1];
      const n = this.next[c]; if (!n) return null;
      const e = Object.entries(n), p = softmax(e.map(v => Math.log(v[1]) / temperature));
      return { context: c, seen: e.reduce((s, v) => s + v[1], 0), items: e.map((v, i) => ({ word: v[0], p: p[i], count: v[1] })).sort((a, b) => b.p - a.p) };
    }
    sample(d, r) { let t = r(); for (const i of d.items) if ((t -= i.p) <= 0) return i.word; return d.items[0].word; }
  }

  // ---------- image filter ----------
  function convolve(gray, w, h, k) { // 3x3 kernel on a grayscale image
    const o = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let s = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += gray[(y + j) * w + x + i] * k[(j + 1) * 3 + i + 1];
      o[y * w + x] = s;
    }
    return o;
  }

  const ML = { rng, gauss, mean, std, softmax, argmax, split, scaler, linearFit, regressionMetrics, LinearGD, NearestCentroid, KNN, Logistic, DecisionTree, evaluate, KMeans, purity, MLP, words, NaiveBayes, NGram, convolve };
  if (typeof module !== 'undefined' && module.exports) module.exports = ML; else root.ML = ML;
})(typeof self !== 'undefined' ? self : this);
