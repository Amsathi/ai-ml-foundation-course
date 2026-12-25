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

  function motion(speed, acc, dec, brake = 0) {
    const dt = .003, t = [], x = [], v = [], f = []; let X = 0, V = 0, n = 0, stop = false;
    while (n < 4000) {
      const ms = V / 1000, fric = C_FRIC * ms;
      if (!stop && V * V / (2 * dec) >= D - X) stop = true;
      let a = stop ? -(V * V) / (2 * Math.max(.5, D - X)) : V >= speed ? 0 : acc, F = M_CAR * a / 1000 + fric;
      if (F > F_MAX) { F = F_MAX; a = (F - fric) / M_CAR * 1000; }
      t.push(+(n * dt).toFixed(3)); x.push(X); v.push(V); f.push(F);
      if (stop && (V < 4 || D - X < .05)) break;
      V = Math.max(0, stop ? V + a * dt : Math.min(speed, V + a * dt)); X += V * dt; n++;
    }
    const T = n * dt; x[x.length - 1] = D; v[v.length - 1] = 0; return { t, x, v, f, T };
  }

  function launch(tower, speed, acc, dec, seed) {
    const r = rng(seed), run = motion(speed, acc, dec), J = joints(tower).map(l => l * (1 + .035 * gauss(r)));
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
  function train(type, runs, test, seed) {
    const X = runs.map(u => features(u.tower, u.speed, u.acc, u.dec)), y = runs.map(u => u.success ? 1 : 0), r = rng(seed);
    const ord = runs.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    const nt = Math.round(runs.length * test), te = nt ? ord.slice(0, nt) : ord, tr = ord.slice(nt);
    const model = (type === 'ML' ? trainForest : trainNet)(tr.map(i => X[i]), tr.map(i => y[i]), seed + 1);
    let tp = 0, fp = 0, tn = 0, fn = 0;
    te.forEach(i => { const u = runs[i], p = predict(model, u.tower, u.speed, u.acc, u.dec) >= .5; p ? y[i] ? tp++ : fp++ : y[i] ? fn++ : tn++; });
    const div = (a, b) => b ? a / b : null, P = div(tp, tp + fp), R = div(tp, tp + fn);
    return { model, metrics: { accuracy: (tp + tn) / te.length, precision: P, recall: R, f1: div(2 * tp, 2 * tp + fp + fn), trained: tr.length, tested: te.length, same: !nt } };
  }
  return { launch, motion, limit, joints, recognise, train, predict, suggest, W };
})();
if (typeof module !== 'undefined') module.exports = SIM;
