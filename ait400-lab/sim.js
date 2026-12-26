// Physics of a launch and the models that learn from it. No page code in here, so it can be tested alone.
// Masses, friction and force limits are ASSUMED: they were chosen so the runs described in the
// Practice Manual come out the same way. Replace them with values fitted to real launches.
const SIM = (() => {
  const W = { B: 45, b: 30, M: 45, m: 30, P: 45, p: 30 }, H = 30;                 // mm
  const RHO = { b: 1.4, m: 2.7, p: 1.2 }, MU = { b: .21, m: .17, p: .24, stage: .34 };
  const D = 550, G = 9810, DYN = .5, M_CAR = 6, C_FRIC = 14, F_MAX = 22, PX = 10; // travel mm, camera px per mm
  const kind = c => c.toLowerCase();
  const mass = c => RHO[kind(c)] * W[c] * W[c] * H;

  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  // highest acceleration each joint can take: the pieces above it either slide or tip
  function joints(t) {
    return t.map((c, k) => {
      const above = t.slice(k), m = above.reduce((s, p) => s + mass(p), 0);
      const h = above.reduce((s, p, i) => s + mass(p) * (i + .5) * H, 0) / m;
      const half = Math.min(W[c], k ? W[t[k - 1]] : 75) / 2;
      const mu = k ? (MU[kind(c)] + MU[kind(t[k - 1])]) / 2 : (MU[kind(c)] + MU.stage) / 2;
      return Math.min(mu * G * .95, DYN * G * half / h);
    });
  }
  const limit = t => Math.min(...joints(t));

  function motion(speed, acc, dec, brake = 0, drag = 1) {
    const dt = .003, t = [], x = [], v = [], f = []; let X = 0, V = 0, n = 0, stop = false;
    while (n < 4000) {
      // the brake: high, uneven friction up to about 500 mm/s, then less once it slides (Practice Manual, NOCODE_06, question 3)
      const ms = V / 1000, fric = C_FRIC * drag * ms + (brake ? (V < 500 ? 11 : 5.5) + 1.1 * Math.sin(X / 9) + .7 * Math.sin(X / 3.7) : 0);
      if (!stop && V * V / (2 * dec) >= D - X) stop = true;
      let a = stop ? -(V * V) / (2 * Math.max(.5, D - X)) : V >= speed ? 0 : acc, F = M_CAR * a / 1000 + fric;
      if (F > F_MAX) { F = F_MAX; a = (F - fric) / M_CAR * 1000; }
      t.push(+(n * dt).toFixed(3)); x.push(X); v.push(V); f.push(F);
      if (stop && (V < 4 || D - X < .05)) break;
      V = Math.max(0, stop ? V + a * dt : Math.min(speed, V + a * dt)); X += V * dt; n++;
    }
    const T = n * dt; x[x.length - 1] = D; v[v.length - 1] = 0; return { t, x, v, f, T };
  }

  function launch(tower, speed, acc, dec, seed, brake = 0) {
    const r = rng(seed), run = motion(speed, acc, dec, brake, 1 + .02 * gauss(rng(seed + 7))), J = joints(tower).map(l => l * (1 + .035 * gauss(r)));
    if (brake) { let top = 0; for (let i = 6; i < run.v.length; i++) top = Math.max(top, (run.v[i] - run.v[i - 6]) / .018); acc = Math.min(acc, top); } // a braked actuator cannot reach the acceleration it was asked for
    const worst = Math.max(acc, dec), dir = acc >= dec ? 1 : -1; // + is right: moving left, pieces lag to the right
    let k = 0; J.forEach((l, i) => { if (l < J[k]) k = i; });
    const ratio = worst / J[k];
    run.fail = ratio > 1.06 ? { from: k, dir, at: dir > 0 ? .03 + .05 / ratio : run.v.indexOf(Math.max(...run.v)) * .003 + .03 } : null;
    let sum = 0;
    run.shift = tower.map((c, i) => { const q = worst / J[i]; sum += (1 + 3 * r() + (q > .7 ? 42 * ((q - .7) / .3) ** 2 : 0)) * (i ? 1 : .6); return dir * sum / PX; });
    run.px = run.shift.map((s, i) => run.fail && i >= run.fail.from ? null : Math.round(s * PX)); // null = the camera cannot measure it
    run.valid = run.px.map(p => p !== null && Math.abs(p) < 50);
    run.success = run.valid.every(Boolean);
    return run;
  }

  // what the two recognisers read from the photo; shiny metal is what fools them
  function recognise(tower, seed) {
    const r = rng(seed), wrong = p => tower.map(c => kind(c) === 'm' && r() < p ? (c === 'M' ? 'P' : 'p') : c);
    return { camera: wrong(.45), ai: wrong(.08) };
  }

  // ---- learning
  const KINDS = 'BbMmPp';
  function features(tower, s, a, d) {
    const x = []; for (let i = 0; i < 5; i++) for (const k of KINDS) x.push(tower[i] === k ? 1 : 0);
    x.push(s, a, d); return x;
  }
  function trainForest(X, y, seed, trees = 100) {
    const r = rng(seed), nf = X[0].length, mtry = Math.round(Math.sqrt(nf));
    const grow = idx => {
      const p = idx.reduce((s, i) => s + y[i], 0) / idx.length; if (p === 0 || p === 1) return p;
      const order = [...Array(nf).keys()]; for (let i = nf - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      let best = null, seen = 0;
      for (const f of order) {
        const vals = [...new Set(idx.map(i => X[i][f]))].sort((a, b) => a - b); if (++seen > mtry && best) break;
        for (let q = 1; q < vals.length; q++) {
          const c = (vals[q] + vals[q - 1]) / 2, L = idx.filter(i => X[i][f] <= c), R = idx.filter(i => X[i][f] > c);
          const gi = S => { const u = S.reduce((s, i) => s + y[i], 0) / S.length; return S.length * u * (1 - u); }, g = gi(L) + gi(R);
          if (!best || g < best.g) best = { g, f, c, L, R };
        }
      }
      return best ? [best.f, best.c, grow(best.L), grow(best.R)] : p;
    };
    return { type: 'ML', trees: Array.from({ length: trees }, () => grow(X.map(() => Math.floor(r() * X.length)))) };
  }
  const scale = x => [...x.slice(0, 30), (x[30] - 800) / 400, (x[31] - 2000) / 1000, (x[32] - 2000) / 1000];
  const net = (m, x) => { let a = x; m.w.forEach((L, l) => { a = L.map(n => { let s = n[n.length - 1]; for (let i = 0; i < a.length; i++) s += n[i] * a[i]; return l === m.w.length - 1 ? 1 / (1 + Math.exp(-s)) : Math.tanh(s); }); }); return a[0]; };
  function trainNet(X, y, seed, epochs = 250) {
    const r = rng(seed), dims = [33, 16, 8, 1], xs = X.map(scale);
    const w = dims.slice(1).map((n, l) => Array.from({ length: n }, () => Array.from({ length: dims[l] + 1 }, (_, i) => i === dims[l] ? 0 : gauss(r) * 1.3 / Math.sqrt(l ? dims[l] : 8))));
    const lr = .12;
    for (let e = 0; e < epochs; e++) for (let q = 0; q < xs.length; q++) {
      const i = Math.floor(r() * xs.length), acts = [xs[i]];
      w.forEach((L, l) => { const a = acts[l]; acts.push(L.map(n => { let s = n[n.length - 1]; for (let j = 0; j < a.length; j++) s += n[j] * a[j]; return l === 2 ? 1 / (1 + Math.exp(-s)) : Math.tanh(s); })); });
      let del = [acts[3][0] - y[i]];
      for (let l = 2; l >= 0; l--) {
        const a = acts[l], next = l ? a.map((v, j) => (1 - v * v) * w[l].reduce((s, n, k) => s + n[j] * del[k], 0)) : null;
        w[l].forEach((n, k) => { for (let j = 0; j < a.length; j++) n[j] -= lr * del[k] * a[j]; n[a.length] -= lr * del[k]; });
        del = next;
      }
    }
    return { type: 'DL', w };
  }
  // chance of success, 0 to 1
  function predict(m, tower, s, a, d) {
    if (m.type === 'factory') return 1 / (1 + Math.exp(-(limit(tower) - Math.max(a, d)) / 110)); // stand-in for the supplied model
    const x = features(tower, s, a, d);
    if (m.type === 'DL') return net(m, scale(x));
    return m.trees.reduce((t, n) => { while (Array.isArray(n)) n = x[n[0]] <= n[1] ? n[2] : n[3]; return t + n; }, 0) / m.trees.length;
  }
  const suggest = t => Math.max(500, Math.min(3500, Math.round(limit(t) * .92 / 10) * 10));
  // scores of a yes/no model: list of [chance, truth], and the chance above which it says yes
  const div = (a, b) => b ? a / b : null;
  function judge(sc, cut) {
    let tp = 0, fp = 0, tn = 0, fn = 0; for (const [p, y] of sc) p >= cut ? y ? tp++ : fp++ : y ? fn++ : tn++;
    return { tp, fp, tn, fn, accuracy: div(tp + tn, sc.length), precision: div(tp, tp + fp), recall: div(tp, tp + fn), f1: div(2 * tp, 2 * tp + fp + fn) };
  }
  const auc = sc => { const P = sc.filter(q => q[1]), N = sc.filter(q => !q[1]); return P.length && N.length ? P.reduce((s, a) => s + N.reduce((t, b) => t + (a[0] > b[0] ? 1 : a[0] === b[0] ? .5 : 0), 0), 0) / P.length / N.length : null; };
  const roc = sc => { const n = sc.filter(q => q[1]).length, o = sc.length - n; return [[0, 0], ...[...new Set(sc.map(q => q[0]))].sort((a, b) => b - a).map(c => { const j = judge(sc, c); return [o ? j.fp / o : 0, n ? j.tp / n : 0]; })]; };
  const mix = (n, r) => { const o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  function train(type, runs, test, seed) {
    const X = runs.map(u => features(u.tower, u.speed, u.acc, u.dec)), y = runs.map(u => u.success ? 1 : 0), r = rng(seed);
    const ord = runs.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    const nt = Math.round(runs.length * test), te = nt ? ord.slice(0, nt) : ord, tr = ord.slice(nt);
    const model = (type === 'ML' ? trainForest : trainNet)(tr.map(i => X[i]), tr.map(i => y[i]), seed + 1);
    const sc = te.map(i => [+predict(model, runs[i].tower, runs[i].speed, runs[i].acc, runs[i].dec).toFixed(3), y[i]]);
    return { model, metrics: { ...judge(sc, .5), auc: auc(sc), sc, trained: tr.length, tested: te.length, same: !nt } };
  }

  // ---- acceleration prediction: a number, learned from the best successful launch of each tower
  const best = runs => { const o = {}; for (const u of runs) { const k = u.tower.join(''); if (u.success && (!o[k] || u.acc > o[k].acc)) o[k] = u; } return Object.values(o); };
  // what the regression sees: how many of each kind, and what stands at each level
  function regForest(X, y, seed, trees = 80) {
    const r = rng(seed), nf = X[0].length, mean = S => S.reduce((s, i) => s + y[i], 0) / S.length;
    const grow = S => {
      const mu = mean(S); if (S.length < 3) return mu; let b = null; const o = mix(nf, r).slice(0, Math.ceil(nf / 2));
      for (const f of o) { const v = [...new Set(S.map(i => X[i][f]))].sort((a, c) => a - c); for (let q = 1; q < v.length; q++) { const c = (v[q] + v[q - 1]) / 2, L = S.filter(i => X[i][f] <= c), R = S.filter(i => X[i][f] > c), e = Z => { const u = mean(Z); return Z.reduce((s, i) => s + (y[i] - u) ** 2, 0); }, g = e(L) + e(R); if (!b || g < b.g) b = { g, f, c, L, R }; } }
      return b ? [b.f, +b.c.toFixed(3), grow(b.L), grow(b.R)] : mu;
    };
    return { type: 'ML', trees: Array.from({ length: trees }, () => grow(X.map(() => Math.floor(r() * X.length)))) };
  }
  const regX = t => [...features(t, 0, 0, 0).slice(0, 30), t.length];
  // ---- a small neural network, used for numbers (one output) and for pictures (one output per class)
  function mlpInit(dims, r) { return dims.slice(1).map((n, l) => Array.from({ length: n }, () => Float32Array.from({ length: dims[l] + 1 }, (_, i) => i === dims[l] ? 0 : gauss(r) / Math.sqrt(dims[l])))); }
  function mlpRun(w, x, keep) {
    let a = x; const all = [x]; for (let l = 0; l < w.length; l++) { const n = a.length, o = new Float32Array(w[l].length); for (let k = 0; k < o.length; k++) { const q = w[l][k]; let s = q[n]; for (let j = 0; j < n; j++) s += q[j] * a[j]; o[k] = l === w.length - 1 ? s : Math.tanh(s); } a = o; all.push(a); } return keep ? all : a;
  }
  const soft = z => { const m = Math.max(...z), e = [...z].map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map(v => v / s); };
  // kind: 'class' (y = class number) or 'number' (y = value)
  function mlpFit(w, X, y, { epochs, lr, kind, r, decay = 0 }) {
    const lr0 = lr; for (let e = 0; e < epochs; e++) for (const i of ((lr = lr0 * (1 - .85 * e / epochs)), mix(X.length, r))) { // smaller steps towards the end
      const A = mlpRun(w, X[i], true), out = A[A.length - 1]; let d = kind === 'class' ? soft(out).map((p, k) => p - (k === y[i] ? 1 : 0)) : [Math.max(-1, Math.min(1, out[0] - y[i]))];
      for (let l = w.length - 1; l >= 0; l--) {
        const a = A[l], n = a.length, nx = l ? new Float32Array(n) : null;
        for (let k = 0; k < w[l].length; k++) { const q = w[l][k], g = d[k]; if (nx) for (let j = 0; j < n; j++) nx[j] += q[j] * g; const t = lr * g; for (let j = 0; j < n; j++) q[j] -= t * a[j] + lr * decay * q[j]; q[n] -= t; }
        if (nx) for (let j = 0; j < n; j++) nx[j] *= 1 - a[j] * a[j]; d = nx;
      }
    }
    return w;
  }
  const slim = w => w.map(L => L.map(n => Array.from(n, v => +v.toFixed(3)))), fat = w => w.map(L => L.map(n => Float32Array.from(n)));
  const predictAcc = (q, t) => q.type === 'factory' ? suggest(t) : q.type === 'DL' ? 2000 + 600 * mlpRun(q.w, regX(t))[0] : q.trees.reduce((s, n) => { const x = regX(t); while (Array.isArray(n)) n = x[n[0]] <= n[1] ? n[2] : n[3]; return s + n; }, 0) / q.trees.length;
  function errors(pairs) { // [predicted, true]
    const n = pairs.length, mu = pairs.reduce((s, p) => s + p[1], 0) / n, se = pairs.reduce((s, p) => s + (p[0] - p[1]) ** 2, 0), v = pairs.reduce((s, p) => s + (p[1] - mu) ** 2, 0);
    return { mae: pairs.reduce((s, p) => s + Math.abs(p[0] - p[1]), 0) / n, mse: se / n, rmse: Math.sqrt(se / n), r2: v ? 1 - se / v : null };
  }
  function trainAcc(type, runs, test, seed, filter = true) {
    const use = filter ? best(runs) : runs, r = rng(seed), top = best(runs), o = mix(top.length, r), nt = Math.round(top.length * test), held = new Set(o.slice(0, nt).map(i => top[i].tower.join('')));
    const tr = use.filter(u => !held.has(u.tower.join(''))), te = nt ? o.slice(0, nt).map(i => top[i]) : top, X = tr.map(u => regX(u.tower)), y = tr.map(u => u.acc); // always judged on the best launch of towers it has not seen
    const model = type === 'ML' ? regForest(X, y, seed + 1) : { type: 'DL', w: slim(mlpFit(mlpInit([31, 12, 1], rng(seed + 2)), X, y.map(v => (v - 2000) / 600), { epochs: Math.min(400, Math.ceil(24000 / X.length)), lr: .02, kind: 'number', r, decay: .002 })) };
    const pairs = te.map(u => [Math.round(predictAcc(model, u.tower)), u.acc]); return { model, metrics: { ...errors(pairs), pairs, trained: tr.length, tested: te.length, used: use.length, all: runs.length, same: !nt } };
  }

  // ---- pictures: each level of the photo becomes one small tile (see machine.js), and one network reads any tile
  const TILE = 288, LABELS = [...KINDS, '-'];
  const tiles = feat => { const b = atob(feat), out = []; for (let i = 0; i < 5; i++) out.push(Float32Array.from({ length: TILE }, (_, j) => b.charCodeAt(i * TILE + j) / 128 - .5)); return out; };
  const readTower = (q, feat) => tiles(feat).map(x => { const p = soft(mlpRun(q.w, x)), k = p.indexOf(Math.max(...p)); return { c: LABELS[k], p: p[k] }; });
  // the programmed camera: fixed colour limits in the middle of each level, as in the camera software. Limits in %.
  function readColour(feat, q) {
    return tiles(feat).map(t => {
      const px = (a, b) => { const c = [0, 0, 0]; for (let y = 1; y < 3; y++) for (let x = a; x <= b; x++) for (let k = 0; k < 3; k++) c[k] += (t[(y * 24 + x) * 3 + k] + .5) / 2 / (2 * (b - a + 1)); return c; };
      const mid = px(8, 15), V = Math.max(...mid) * 100, s = V ? (V - Math.min(...mid) * 100) / V * 100 : 0, edge = Math.max(...px(5, 6), ...px(17, 18)) * 100, k = s >= q.blue ? 'b' : V < q.empty ? '-' : V >= q.metal ? 'm' : 'p';
      return { c: k === '-' ? k : edge >= q.empty ? k.toUpperCase() : k, V, s };
    });
  }
  function trainSee(samples, seed, { epochs = 60, from = null, classes = 7, hidden = 20, lr = .015 } = {}) { // samples: [tile, class]
    const r = rng(seed), w = from ? fat(from) : mlpInit([TILE, hidden, classes], r); return { type: 'DL', w: slim(mlpFit(w, samples.map(q => q[0]), samples.map(q => q[1]), { epochs, lr, kind: 'class', r })) };
  }
  const chanceOK = (q, tile) => soft(mlpRun(q.w, tile))[1]; // final inspection: chance that the piece is in place

  // ---- anomaly detection: how far is this movement from the nearest normal one it has seen
  const VARS = [['mean force', 'N', 1.1], ['highest force', 'N', 2.2], ['target acceleration', 'mm/s²', 420], ['target speed', 'mm/s', 220], ['highest speed', 'mm/s', 150], ['time', 's', .16]];
  const signals = u => { const f = u.trace?.f || u.f, v = u.trace?.v || u.v; return [f.reduce((s, x) => s + Math.abs(x), 0) / f.length, Math.max(...f), Math.max(u.acc, u.dec), u.speed, Math.max(...v), u.T]; };
  const normal = (() => { const L = []; for (let a = 1100; a <= 2500; a += 100) { const q = motion(1100, a, a); L.push(signals({ f: q.f, v: q.v, acc: a, dec: a, speed: 1100, T: q.T })); } return L; })();
  function strange(q, u) {
    const x = signals(u), D = (q.type === 'factory' ? normal : q.set).map(n => { const z = x.map((v, i) => (v - n[i]) / VARS[i][2]); return { z, d: Math.sqrt(z.reduce((s, v) => s + v * v, 0)) }; }).sort((a, b) => a.d - b.d)[0];
    return { score: D.d, odd: D.d > 1, z: D.z.map((v, i) => [VARS[i][0], v]) };
  }
  const trainOdd = runs => ({ type: 'NN', set: runs.map(u => signals(u).map(v => +v.toFixed(3))) });
  return { launch, motion, limit, joints, recognise, train, predict, suggest, W, rng, KINDS, LABELS, judge, auc, roc, best, trainAcc, predictAcc, tiles, readTower, readColour, trainSee, chanceOK, strange, trainOdd, signals };
})();
if (typeof module !== 'undefined') module.exports = SIM;
