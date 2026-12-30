/* ai.js - industrial AI engines. No DOM code; see tests/. General algorithms (trees, KNN, networks) are in ml.js. */
(function (root) {
  'use strict';
  const ML = root.ML || require('./ml.js'), { rng, gauss, mean, std } = ML;

  // ---------- binary logistic regression with a weight for the rare class ----------
  class Logit {
    fit(X, y, o = {}) {
      const { epochs = 400, lr = .5, weight = 1 } = o; this.s = ML.scaler(X); const Z = X.map(this.s.transform), d = X[0].length, n = X.length; this.w = Array(d + 1).fill(0);
      const W = y.map(v => (v ? weight : 1)), T = W.reduce((a, b) => a + b, 0);
      for (let e = 0; e < epochs; e++) { const g = Array(d + 1).fill(0); for (let i = 0; i < n; i++) { const r = (this.raw(Z[i]) - y[i]) * W[i] / T; for (let j = 0; j < d; j++) g[j] += r * Z[i][j]; g[d] += r; } for (let j = 0; j <= d; j++) this.w[j] -= lr * g[j]; }
      return this;
    }
    raw(z) { let s = this.w[z.length]; for (let j = 0; j < z.length; j++) s += this.w[j] * z[j]; return 1 / (1 + Math.exp(-s)); }
    p(x) { return this.raw(this.s.transform(x)); }
  }
  function confusion(p, y, t) { let tp = 0, fp = 0, fn = 0, tn = 0; p.forEach((v, i) => { if (v >= t) y[i] ? tp++ : fp++; else y[i] ? fn++ : tn++; }); return { tp, fp, fn, tn, accuracy: (tp + tn) / y.length, precision: tp + fp ? tp / (tp + fp) : null, recall: tp + fn ? tp / (tp + fn) : null }; }

  // ---------- cleaning of machine records: rows are [machine, date, temp, energy] ----------
  const CLEAN = {
    names: rows => rows.map(r => [r[0].charAt(0).toUpperCase() + r[0].slice(1).toLowerCase(), ...r.slice(1)]),
    dupes: rows => { const seen = new Set(); return rows.filter(r => { const k = r.join('|'); return seen.has(k) ? false : seen.add(k); }); },
    text: rows => rows.map(r => r.map((v, i) => (i > 1 && v !== '' && isNaN(v) ? '' : v))),
    range: rows => rows.map(r => r.map((v, i) => (i === 3 && v !== '' && !isNaN(v) && (+v < 0 || +v > 300) ? '' : v))),
    drop: rows => rows.filter(r => r[2] !== '' && r[3] !== ''),
    fill: rows => { const med = i => { const a = rows.map(r => r[i]).filter(v => v !== '' && !isNaN(v)).map(Number).sort((x, y) => x - y); return a.length ? String(a.length % 2 ? a[a.length >> 1] : +((a[a.length / 2 - 1] + a[a.length / 2]) / 2).toFixed(2)) : ''; }, t = med(2), e = med(3); return rows.map(r => [r[0], r[1], r[2] === '' ? t : r[2], r[3] === '' ? e : r[3]]); } };
  function quality(rows) {
    const names = new Set(rows.map(r => r[0])), low = new Set(rows.map(r => r[0].toLowerCase())), num = v => v !== '' && !isNaN(v);
    return { names: names.size - low.size, dupes: rows.length - CLEAN.dupes(rows).length, text: rows.filter(r => [r[2], r[3]].some(v => v !== '' && isNaN(v))).length, range: rows.filter(r => num(r[3]) && (+r[3] < 0 || +r[3] > 300)).length, missing: rows.filter(r => r[2] === '' || r[3] === '').length };
  }
  const energyMean = rows => { const a = rows.map(r => r[3]).filter(v => v !== '' && !isNaN(v)).map(Number); return a.length ? mean(a) : null; };

  // ---------- vibration: signal model, spectrum, features ----------
  const FS = 8192, N = 4096, BPFO = 3.585; // outer-race frequency of a 6205 bearing, in multiples of shaft speed
  const FAULTS = ['Healthy', 'Imbalance', 'Misalignment', 'Looseness', 'Bearing outer race'];
  function vibration(kind, seed, o = {}) { // acceleration-like signal in relative units
    const r = rng(seed), rpm = o.rpm || 1500 * (.96 + .08 * r()), f = rpm / 60, sev = o.sev == null ? .7 + .6 * r() : o.sev, noise = o.noise == null ? .16 + .1 * r() : o.noise, ph = [...Array(8)].map(() => 2 * Math.PI * r()), x = new Float64Array(N);
    const amp = { 0: [.35, .12, .05], 1: [.35 + 1.5 * sev, .14, .05], 2: [.5, .2 + 1.15 * sev, .12 + .3 * sev], 3: [.55, .3 + .3 * sev, .25 + .4 * sev, .2 + .35 * sev, .15 + .3 * sev, .12 + .25 * sev], 4: [.36, .13, .06] }[kind];
    for (let i = 0; i < N; i++) { const t = i / FS; let v = noise * gauss(r); amp.forEach((a, k) => { v += a * Math.sin(2 * Math.PI * f * (k + 1) * t + ph[k]); }); x[i] = v; }
    if (kind === 4) { const T = FS / (BPFO * f), start = r() * T; for (let k = 0; start + k * T < N; k++) { const c = start + k * T + gauss(r) * T * .01, a = 2.1 * sev * (.85 + .3 * r()); for (let j = 0; j < 90; j++) { const i = Math.floor(c) + j; if (i >= 0 && i < N) x[i] += a * Math.exp(-j / 16) * Math.sin(2 * Math.PI * 2100 * j / FS); } } }
    return { x, f, rpm };
  }
  function fft(re) { // radix-2; returns amplitude spectrum
    const n = re.length, a = Float64Array.from(re), b = new Float64Array(n);
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [a[i], a[j]] = [a[j], a[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const an = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(an * k), s = Math.sin(an * k), p = i + k, q = p + len / 2, u = a[q] * c - b[q] * s, v = a[q] * s + b[q] * c; a[q] = a[p] - u; b[q] = b[p] - v; a[p] += u; b[p] += v; } }
    const out = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) out[i] = Math.hypot(a[i], b[i]) * 2 / n; return out;
  }
  const spectrum = x => { const m = mean([...x]); return fft(x.map((v, i) => (v - m) * (1 - Math.cos(2 * Math.PI * i / (x.length - 1))))); }; // Hann window, amplitude corrected
  function envelope(x) { // high-pass (difference), rectify, smooth: shows repeated impacts
    const d = x.map((v, i) => (i > 1 ? v - 2 * x[i - 1] + x[i - 2] : 0)), o = new Float64Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s += (Math.abs(d[i]) - s) * .22; o[i] = s; } return spectrum(o);
  }
  const peakAt = (sp, hz, tol = 4) => { const df = FS / N; let m = 0; for (let k = Math.max(1, Math.round((hz - tol) / df)); k <= Math.round((hz + tol) / df); k++) m = Math.max(m, sp[k] || 0); return m; };
  const FEATURES = ['RMS', 'Crest factor', 'Kurtosis', '1× speed', '2× speed', '4× to 6× speed', 'Envelope at BPFO'];
  function features(sig) {
    const { x, f } = sig, a = [...x], m = mean(a), v = a.map(q => q - m), rms = Math.sqrt(mean(v.map(q => q * q))), pk = v.reduce((p, q) => Math.max(p, Math.abs(q)), 0), sp = spectrum(x), en = envelope(x);
    return [rms, pk / rms, mean(v.map(q => q ** 4)) / rms ** 4, peakAt(sp, f), peakAt(sp, 2 * f), (peakAt(sp, 4 * f) + peakAt(sp, 5 * f) + peakAt(sp, 6 * f)) / 3, peakAt(en, BPFO * f)];
  }

  // ---------- autoencoder: learns normal operation and reports how badly a new reading fits ----------
  class AutoEncoder {
    constructor(sizes, seed) { const r = this.r = rng(seed); this.W = []; this.B = []; for (let l = 1; l < sizes.length; l++) { const s = Math.sqrt(1 / sizes[l - 1]); this.W.push(Array.from({ length: sizes[l] }, () => Array.from({ length: sizes[l - 1] }, () => gauss(r) * s))); this.B.push(Array(sizes[l]).fill(0)); } this.epoch = 0; }
    forward(x) { const A = [x], L = this.W.length - 1; this.W.forEach((W, l) => { const a = A[l]; A.push(W.map((w, i) => { let s = this.B[l][i]; for (let j = 0; j < a.length; j++) s += w[j] * a[j]; return l === L ? s : Math.tanh(s); })); }); return A; }
    train(Z, lr, batch = 16) {
      const idx = Z.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      for (let s = 0; s < idx.length; s += batch) { const b = idx.slice(s, s + batch), G = this.W.map(W => W.map(w => w.map(() => 0))), H = this.B.map(q => q.map(() => 0)); b.forEach(i => { const A = this.forward(Z[i]); let e = A[A.length - 1].map((v, k) => (v - Z[i][k]) * 2 / Z[i].length); for (let l = this.W.length - 1; l >= 0; l--) { const a = A[l]; e.forEach((q, u) => { H[l][u] += q / b.length; a.forEach((v, j) => { G[l][u][j] += q * v / b.length; }); }); if (l) e = a.map((v, j) => { let t = 0; e.forEach((q, u) => { t += this.W[l][u][j] * q; }); return t * (1 - v * v); }); } }); this.W.forEach((W, l) => W.forEach((w, u) => { w.forEach((_, j) => { w[j] -= lr * G[l][u][j]; }); this.B[l][u] -= lr * H[l][u]; })); }
      this.epoch++;
    }
    error(z) { const A = this.forward(z), o = A[A.length - 1]; return mean(z.map((v, k) => (v - o[k]) ** 2)); }
    loss(Z) { return mean(Z.map(z => this.error(z))); }
  }
  const MOTOR = ['Load (%)', 'Current (A)', 'Temperature (°C)', 'Vibration (mm/s)'], LIMITS = [105, 15.5, 74, 4.5]; // fixed alarm limits
  function motorReading(r, load, fault, sev) { // fault: 0 none, 1 cooling fan blocked, 2 bearing wear, 3 current sensor stuck
    const o = [load + gauss(r) * 1.2, 4 + .1 * load + gauss(r) * .12, 34 + .32 * load + gauss(r) * .7, 1.3 + .014 * load + gauss(r) * .09];
    if (fault === 1) o[2] += 12 * sev; if (fault === 2) { o[3] += 1.1 * sev; o[2] += 2.5 * sev; } if (fault === 3 && sev > 0) o[1] = 9.2; return o;
  }
  const loadAt = (r, t) => Math.max(25, Math.min(98, 62 + 28 * Math.sin(t / 23) + 9 * Math.sin(t / 7)));
  function monitor(o) { // o: {epochs, train, quantile, fault, seed}
    const r = rng(o.seed || 7), normal = Array.from({ length: o.train }, () => motorReading(r, 25 + 73 * r(), 0, 0)), s = ML.scaler(normal), Z = normal.map(s.transform), ae = new AutoEncoder([4, 6, 1, 6, 4], 4); for (let i = 0; i < o.epochs; i++) ae.train(Z, .05);
    const check = Array.from({ length: 400 }, () => ae.error(s.transform(motorReading(r, 25 + 73 * r(), 0, 0)))).sort((a, b) => a - b), limit = check[Math.min(399, Math.floor(o.quantile * 400))], out = { rows: [], err: [], limit, loss: ae.loss(Z), aiAt: null, limAt: null, falseAI: 0, onset: 150 };
    let run = 0; for (let t = 0; t < 360; t++) { const sev = t < 150 ? 0 : o.fault === 3 ? 1 : Math.min(1, (t - 150) / 90), x = motorReading(r, loadAt(r, t), o.fault, sev), e = ae.error(s.transform(x)), hot = x.some((v, i) => v > LIMITS[i]); run = e > limit ? run + 1 : 0; out.rows.push(x); out.err.push(e); if (run >= 3) { if (t < 150 || !o.fault) { if (run === 3) out.falseAI++; } else if (out.aiAt == null) out.aiAt = t; } if (hot && out.limAt == null && t >= 150) out.limAt = t; }
    return out;
  }

  // ---------- demand forecast: linear model on earlier values ----------
  function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;[M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); }
  function leastSquares(X, y) { const d = X[0].length, A = Array.from({ length: d }, () => Array(d).fill(0)), b = Array(d).fill(0); X.forEach((x, i) => { for (let j = 0; j < d; j++) { b[j] += x[j] * y[i]; for (let k = 0; k < d; k++) A[j][k] += x[j] * x[k]; } }); for (let j = 0; j < d; j++) A[j][j] += 1e-6; return solve(A, b); }
  function forecast(D, o) { // o: {h: steps ahead (1 or 48), use: {last, day, week, trend}, trainWeeks}
    const start = 337 + 48, trainEnd = o.trainWeeks * 336, test = 9 * 336, row = t => { const x = [1]; if (o.use.last) x.push(D[t - o.h] / 1e4); if (o.use.trend) x.push((D[t - o.h] - D[t - o.h - 1]) / 1e4); if (o.use.day && o.h < 48) x.push(D[t - 48] / 1e4); if (o.use.day && o.h === 48) x.push(D[t - 96] / 1e4); if (o.use.week) x.push(D[t - 336] / 1e4); return x; };
    const X = [], y = []; for (let t = Math.max(start, test - trainEnd); t < test; t++) { X.push(row(t)); y.push(D[t] / 1e4); } const w = leastSquares(X, y), out = { t: [], real: [], pred: [], base: [], n: X.length }; for (let t = test; t < D.length; t++) { out.t.push(t); out.real.push(D[t]); out.pred.push(row(t).reduce((s, v, i) => s + v * w[i], 0) * 1e4); out.base.push(D[t - 48]); }
    const mape = p => mean(out.real.map((v, i) => Math.abs(p[i] - v) / v)) * 100; out.mape = mape(out.pred); out.baseMape = mape(out.base); return out;
  }

  // ---------- inspection images: 28 × 28 metal plates ----------
  const SIZE = 28, PARTS = ['Good', 'Scratch', 'Hole'];
  function plate(kind, seed, o = {}) { // o.light: 0 normal, 1 changed lighting
    const r = rng(seed), img = new Float32Array(SIZE * SIZE), L = o.light ? 1 : 0, base = L ? .28 + .14 * r() : .62 + .1 * r(), gx = (r() - .5) * (L ? .5 : .12), gy = (r() - .5) * (L ? .5 : .12), row = [...Array(SIZE)].map(() => (r() - .5) * .07);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) img[y * SIZE + x] = base + gx * (x / 27 - .5) + gy * (y / 27 - .5) + row[y] + gauss(r) * .028;
    const dab = (x, y, a, rad) => { for (let j = Math.floor(y - rad - 1); j <= y + rad + 1; j++) for (let i = Math.floor(x - rad - 1); i <= x + rad + 1; i++) if (i >= 0 && j >= 0 && i < SIZE && j < SIZE) { const d = Math.hypot(i - x, j - y), k = Math.max(0, Math.min(1, rad + .5 - d)); img[j * SIZE + i] += a * k; } };
    if (kind === 1) { const a = Math.PI * r(), len = 8 + 13 * r(), cx = 7 + 14 * r(), cy = 7 + 14 * r(), bend = (r() - .5) * .5, s = (.1 + .2 * r()) * (r() < .6 ? 1 : -1); for (let k = -len / 2; k <= len / 2; k += .5) dab(cx + k * Math.cos(a + bend * k / len), cy + k * Math.sin(a + bend * k / len), s * .5, .55); }
    if (kind === 2) dab(5 + 18 * r(), 5 + 18 * r(), -(.13 + .28 * r()), 1.5 + 2.3 * r());
    return img.map(v => Math.max(0, Math.min(1, v)));
  }
  function plates(n, seed, o) { const X = [], y = []; for (let i = 0; i < n * 3; i++) { X.push(plate(i % 3, seed + i * 7919, typeof o === 'function' ? o(i) : o)); y.push(i % 3); } return { X, y }; }
  // Runs a trained CNN: conv 3×3 (8), pool, conv 3×3 (16), pool, dense 24, dense 3. Weights use the TensorFlow.js layout.
  class CNN {
    constructor(w) { this.w = w; }
    conv(a, n, ci, k, b, co) { const m = n - 2, o = new Float32Array(m * m * co); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let c = 0; c < co; c++) { let s = b[c]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (let q = 0; q < ci; q++) s += a[((y + j) * n + x + i) * ci + q] * k[((j * 3 + i) * ci + q) * co + c]; o[(y * m + x) * co + c] = s > 0 ? s : 0; } return [o, m]; }
    pool(a, n, c) { const m = n >> 1, o = new Float32Array(m * m * c); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let q = 0; q < c; q++) o[(y * m + x) * c + q] = Math.max(a[(2 * y * n + 2 * x) * c + q], a[(2 * y * n + 2 * x + 1) * c + q], a[((2 * y + 1) * n + 2 * x) * c + q], a[((2 * y + 1) * n + 2 * x + 1) * c + q]); return [o, m]; }
    dense(a, k, b, relu) { const n = b.length, o = new Float32Array(n); for (let j = 0; j < n; j++) { let s = b[j]; for (let i = 0; i < a.length; i++) s += a[i] * k[i * n + j]; o[j] = relu && s < 0 ? 0 : s; } return o; }
    proba(img) { const w = this.w; let m = mean([...img]), a = img.map(v => v - m), n = SIZE; [a, n] = this.conv(a, n, 1, w[0], w[1], 8); [a, n] = this.pool(a, n, 8); [a, n] = this.conv(a, n, 8, w[2], w[3], 16); [a, n] = this.pool(a, n, 16); a = this.dense(a, w[4], w[5], true); return ML.softmax([...this.dense(a, w[6], w[7])]); }
  }
  function quantise(w, bits) { // same number of levels on both sides of zero, one scale per weight table (biases stay at 32 bits)
    if (bits === 32) return w; const top = 2 ** (bits - 1) - 1; return w.map((a, i) => { if (i % 2) return a; let m = 0; a.forEach(v => { m = Math.max(m, Math.abs(v)); }); const s = m / top; return a.map(v => Math.round(v / s) * s); });
  }
  const modelBytes = (w, bits) => w.reduce((s, a, i) => s + a.length * (i % 2 ? 32 : bits) / 8 + (i % 2 ? 0 : 4), 0);

  // ---------- learning controller: cold store in steps of 1 hour and 0.5 °C ----------
  const TARIFF = h => (h >= 17 && h < 22 ? 12 : h >= 23 || h < 6 ? 5 : 8), POWER = 20, LOW = 2, HIGH = 8; // Rs per kWh, kW, allowed °C
  const deg = i => 1.5 + i * .5, fine = i => i >= 1 && i <= 13; // 15 temperature levels, 1.5 to 8.5 °C
  const nextLevel = (i, h, on, r) => Math.max(0, Math.min(14, i + (h >= 9 && h < 21 ? 2 : 1) + (r() < .1 ? 1 : 0) - (on ? 3 : 0))); // warms 1 °C per hour by day, 0.5 by night; sometimes the door is open; cooling takes 1.5 °C away
  const guard = (i, a) => (deg(i) >= 7 ? 1 : deg(i) <= 3 ? 0 : a);
  class QStore {
    constructor(o) { this.o = o; this.r = rng(o.seed || 3); this.Q = new Float64Array(24 * 15 * 2); this.n = new Uint32Array(24 * 15 * 2); this.bad = 0; this.curve = []; }
    act(h, i) { const s = (h * 15 + i) * 2, a = this.Q[s + 1] > this.Q[s] ? 1 : 0; return this.o.guard ? guard(i, a) : a; }
    train() {
      let i = 7; const { days, penalty } = this.o, r = this.r; for (let d = 0; d < days; d++) { const eps = Math.max(.05, 1 - d / days / .9); let cost = 0; for (let h = 0; h < 24; h++) {
        let a = r() < eps ? (r() < .5 ? 1 : 0) : this.act(h, i); if (this.o.guard) a = guard(i, a); const j = nextLevel(i, h, a, r), c = a * POWER * TARIFF(h), h2 = (h + 1) % 24, s = (h * 15 + i) * 2 + a; if (!fine(j)) this.bad++; cost += c;
        this.Q[s] += Math.max(.004, 1 / (1 + .01 * ++this.n[s])) * (-c / 10 - (fine(j) ? 0 : penalty) + .98 * this.Q[(h2 * 15 + j) * 2 + this.act(h2, j)] - this.Q[s]); i = j; } this.curve.push(cost); } return this; }
  }
  function runStore(policy, days = 60) { const r = rng(99); let i = 7, cost = 0, bad = 0, on = 0; const log = { T: [], on: [] }; for (let q = 0; q < 24 * days; q++) { const h = q % 24; on = policy(h, i, on); if (q >= 24 * (days - 1)) { log.T.push(deg(i)); log.on.push(on); } cost += on * POWER * TARIFF(h); i = nextLevel(i, h, on, r); if (!fine(i)) bad++; } return { cost: cost / days, bad: bad / days, log }; }
  const thermostat = (h, i, on) => (deg(i) > 6 ? 1 : deg(i) < 4 ? 0 : on), guardOnly = (h, i) => guard(i, 0);

  // ---------- manual search for the maintenance assistant (TF-IDF) ----------
  const STOP = new Set('a an and are as at be before by can do does for from has have how i if in into is it its my not of on or should that the then there this to was what when where which why will with you your me we'.split(' ')), stem = w => w.replace(/(ings|ing|ed|es|s)$/, m => (w.length - m.length > 2 ? '' : m)), toks = t => ML.words(t).filter(w => !STOP.has(w)).map(stem);
  class Search {
    constructor(docs) { this.docs = docs; this.tf = docs.map(d => { const c = {}; toks(d.title + ' ' + d.text).forEach(w => { c[w] = (c[w] || 0) + 1; }); return c; }); this.df = {}; this.tf.forEach(c => Object.keys(c).forEach(w => { this.df[w] = (this.df[w] || 0) + 1; })); this.norm = this.tf.map(c => Math.sqrt(Object.entries(c).reduce((s, [w, n]) => s + ((1 + Math.log(n)) * this.idf(w)) ** 2, 0))); }
    idf(w) { return Math.log((this.docs.length + 1) / ((this.df[w] || 0) + 1)) + .2; }
    find(q, k) { const t = [...new Set(toks(q))], qn = Math.sqrt(t.reduce((s, w) => s + this.idf(w) ** 2, 0)) || 1; return this.docs.map((d, i) => ({ d, score: t.reduce((s, w) => s + (this.tf[i][w] ? (1 + Math.log(this.tf[i][w])) * this.idf(w) ** 2 : 0), 0) / qn / this.norm[i], hit: t.filter(w => this.tf[i][w]) })).sort((a, b) => b.score - a.score).slice(0, k); }
    sentences(q, hits, n) { const t = new Set(toks(q)), a = []; hits.forEach(h => h.d.text.split(/(?<=\.)\s+/).forEach((s, i) => { const w = toks(s); a.push({ s, id: h.d.id, i, v: [...new Set(w)].reduce((x, y) => x + (t.has(y) ? this.idf(y) : 0), 0) + h.score }); })); const best = a.sort((x, y) => y.v - x.v).slice(0, n); return best.sort((x, y) => (x.id === y.id ? x.i - y.i : 0)); }
  }

  // ---------- one month of a small factory ----------
  function factory(o) { // o: {policy: 'fail'|'time'|'ai', limit, days, speed, model, vision: [{p: [..], y}], reject, seed}
    const r = rng(o.seed || 11), H = 24 * 30, K = 5, M = Array.from({ length: K }, () => ({ wear: .3 * r(), hrs: Math.floor(400 * r()), rate: .0009 + .0011 * r(), down: 0 })), out = { breakdowns: 0, planned: 0, down: 0, made: 0, good: 0, escaped: 0, scrap: 0, wasted: 0, cost: 0, checks: 0 }; const ph = 60 * o.speed;
    for (let h = 0; h < H; h++) M.forEach(m => {
      if (m.down > 0) { m.down--; out.down++; return; } m.wear += m.rate * o.speed ** 2.2 * (.6 + .8 * r()); m.hrs++;
      if (r() < 1e-4 + .05 * Math.max(0, m.wear - .75) ** 2 * 6) { m.down = 30; out.breakdowns++; out.cost += 120000; m.wear = 0; m.hrs = 0; return; }
      const fix = () => { m.down = 3; out.planned++; out.cost += 9000; if (m.wear < .5) out.wasted++; m.wear = 0; m.hrs = 0; };
      if (o.policy === 'time' && m.hrs >= o.days * 24) return fix();
      if (o.policy === 'ai' && h % 4 === 0) { out.checks++; const load = 55 + 30 * r(), x = [58 + .09 * load + 11 * m.wear + gauss(r) * 2.5, 2.3 + .008 * load + 4.6 * m.wear + gauss(r) * .45, 1478 + gauss(r) * 20, load, Math.min(1999, m.hrs)]; if (o.model.p(x) >= o.limit) return fix(); }
      const bad = .03 + .1 * Math.max(0, m.wear - .4) + .3 * Math.max(0, o.speed - 1.1); out.made += ph; const n = Math.max(0, Math.round(ph * bad + gauss(r) * Math.sqrt(ph * bad))); for (let i = 0; i < n; i++) { const v = o.vision.bad[Math.floor(r() * o.vision.bad.length)]; if (v >= o.reject) out.scrap++; else { out.escaped++; out.cost += 900; } } const ok = ph - n, wrong = ok * o.vision.good.filter(v => v >= o.reject).length / o.vision.good.length; out.scrap += wrong; out.good += ok - wrong;
    });
    out.cost += out.scrap * 80; out.A = 1 - out.down / (H * K); out.P = o.speed; out.Q = out.good / out.made; out.oee = out.A * Math.min(1, out.P) * out.Q; out.profit = out.good * 14 - out.cost; return out;
  }
  const api = { Logit, confusion, CLEAN, quality, energyMean, FS, N, BPFO, FAULTS, FEATURES, vibration, spectrum, envelope, features, AutoEncoder, MOTOR, LIMITS, monitor, leastSquares, forecast, SIZE, PARTS, plate, plates, CNN, quantise, modelBytes, TARIFF, LOW, HIGH, QStore, runStore, thermostat, guardOnly, Search, factory };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AI = api;
})(typeof self !== 'undefined' ? self : this);
