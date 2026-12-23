/* process.js - calculation models for the other experiments. No DOM code; see tests/. */
(function (root) {
  'use strict';
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- instrument tags: identification letters after ISA-5.1 ----------
  const FIRST = { A: 'Analysis', E: 'Voltage', F: 'Flow', H: 'Hand (manual)', I: 'Current', J: 'Power', K: 'Time or schedule', L: 'Level', P: 'Pressure', Q: 'Quantity', S: 'Speed', T: 'Temperature', V: 'Vibration', W: 'Weight or force', Z: 'Position' };
  const NEXT = { A: 'alarm', C: 'controller', E: 'primary element (sensor)', G: 'gauge or sight glass', I: 'indicator', R: 'recorder', S: 'switch', T: 'transmitter', V: 'valve', W: 'well (thermowell)', Y: 'relay, converter or computing function', Z: 'final control element or actuator', H: 'high', L: 'low' };
  function decodeTag(tag) {
    const m = String(tag).toUpperCase().replace(/\s+/g, '').match(/^(\d{1,4}-?)?([A-Z]{2,5})-?(\d{1,5})([A-Z])?$/); if (!m) return { error: 'Use letters and a loop number, for example PT-101.' };
    let L = m[2], out = []; const f = FIRST[L[0]]; if (!f) return { error: `"${L[0]}" has no fixed meaning as a first letter. The user defines it.` };
    out.push([L[0], f]); let k = 1;
    if (L.length > 2 && 'DFQS'.includes(L[1]) && (L[1] !== 'S' || /^S[VE]/.test(L.slice(1)))) { out.push([L[1], { D: 'differential', F: 'ratio', Q: 'totalising', S: 'safety' }[L[1]]]); k = 2; }
    for (; k < L.length; k++) { let w = NEXT[L[k]]; if ('HL'.includes(L[k]) && L[k + 1] === L[k]) { w = { H: 'high-high', L: 'low-low' }[L[k]]; out.push([L[k] + L[k], w]); k++; continue; } if (!w) return { error: `"${L[k]}" has no fixed meaning in this position.` }; out.push([L[k], w]); }
    return { parts: out, text: out.map(p => p[1]).join(' ').replace(/^./, c => c.toUpperCase()), loop: m[3], suffix: m[4] || '' };
  }

  // ---------- 4-20 mA ----------
  const toMA = (v, lo, hi) => 4 + 16 * (v - lo) / (hi - lo), fromMA = (i, lo, hi) => lo + (i - 4) / 16 * (hi - lo);
  class Transmitter { // pressure transmitter with zero error, span error, small hysteresis and noise
    constructor(seed) { const r = this.r = rng(seed), sg = () => (r() < .5 ? -1 : 1); this.z = +(sg() * (.15 + .3 * r())).toFixed(3); this.s = +(sg() * (.012 + .025 * r())).toFixed(4); this.zt = 0; this.st = 0; this.p = 0; this.dir = 0; }
    apply(p) { if (p !== this.p) this.dir = p > this.p ? 1 : -1; this.p = p; }
    mA() { const x = this.p / 100, i = 4 + this.z + this.zt + 16 * x * (1 + this.s + this.st) - this.dir * .012 * Math.sin(Math.PI * x) + (this.r() - .5) * .006; return Math.max(3.8, Math.min(20.5, i)); }
  }
  const spanError = (mA, pct) => (mA - (4 + .16 * pct)) / 16 * 100;

  // ---------- process with dead time and PID controller (ISA standard form) ----------
  const PROCESSES = {
    temp: { name: 'Oven temperature', unit: '°C', K: 1.6, T: 60, L: 10, base: 25, load: -12, lo: 0, hi: 200, sp: 100, sp2: 110, u0: 46.9 },
    flow: { name: 'Water flow', unit: 'm³/h', K: .5, T: 4, L: 1, base: 0, load: -4, lo: 0, hi: 50, sp: 20, sp2: 25, u0: 40 },
    level: { name: 'Tank level', unit: '%', K: 1.2, T: 90, L: 5, base: 0, load: -10, lo: 0, hi: 100, sp: 50, sp2: 55, u0: 41.7 }
  };
  class Loop {
    constructor(key) { const p = this.p = PROCESSES[key]; this.dt = Math.min(.2, p.L / 10); this.x = p.K * p.u0; this.q = Array(Math.round(p.L / this.dt)).fill(p.u0); this.u = p.u0; this.sp = p.sp; this.t = 0; this.auto = true; this.I = p.u0; this.d = 0; this.dx = 0; this.df = 0; this.pv = this.meas(); this.last = this.pv; }
    meas() { return this.p.base + this.x + this.dx; }
    // error in % of measuring range, output in %
    step(c) {
      const p = this.p, dt = this.dt, span = p.hi - p.lo;
      if (this.auto) {
        const e = (this.sp - this.pv) / span * 100, Tf = Math.max(c.Td / 8, dt); this.df += dt / (Tf + dt) * (-(this.pv - this.last) / dt / span * 100 - this.df);
        const v = c.Kc * e + this.I + c.Kc * c.Td * this.df, u = Math.max(0, Math.min(100, v)); if (c.Ti > 0 && (u === v || (v > 100 && e < 0) || (v < 0 && e > 0))) this.I += c.Kc * e * dt / c.Ti; this.u = u;
      } else { this.u = Math.max(0, Math.min(100, c.man)); this.I = this.u - c.Kc * (this.sp - this.pv) / span * 100; }
      this.last = this.pv; this.q.push(this.u); const ud = this.q.shift();
      this.x += dt / p.T * (p.K * ud - this.x); this.dx += dt / (p.T / 2) * (this.d - this.dx); this.pv = this.meas(); this.t += dt; return this.pv;
    }
  }
  function stepMetrics(t, pv, from, to) { // after a set point change at t[0]
    const h = to - from, s = Math.sign(h); let peak = 0, settle = null, iae = 0;
    t.forEach((x, i) => { peak = Math.max(peak, s * (pv[i] - to)); if (Math.abs(pv[i] - to) > .05 * Math.abs(h)) settle = null; else if (settle === null) settle = x - t[0]; if (i) iae += Math.abs(to - pv[i]) * (x - t[i - 1]); });
    return { overshoot: peak / Math.abs(h) * 100, settle, iae };
  }
  // Kp = process gain in % of range per % of output
  const RULES = {
    zn: { name: 'Ziegler-Nichols reaction curve, PID', f: (K, T, L) => ({ Kc: 1.2 * T / (K * L), Ti: 2 * L, Td: .5 * L }) },
    lambda: { name: 'Lambda tuning, PI (lambda = 3 × dead time)', f: (K, T, L) => ({ Kc: T / (K * (3 * L + L)), Ti: T, Td: 0 }) }
  };

  // ---------- three-phase induction motor, per-phase equivalent circuit ----------
  const MOTOR = { kW: 7.5, V: 415, f: 50, poles: 4, R1: .6, R2: .5, X1: 1.1, X2: 1.3, Xm: 38, J: .35 };
  function motorPoint(rpm, V, f, M = MOTOR) { // V = line voltage of an equivalent star connection
    const ns = 120 * f / M.poles, ws = ns * 2 * Math.PI / 60, k = f / M.f, Vp = V / Math.sqrt(3); let s = (ns - rpm) / ns; if (Math.abs(s) < 1e-6) s = 1e-6;
    const X2 = M.X2 * k, X1 = M.X1 * k, Xm = M.Xm * k, a = M.R2 / s, d = a * a + (X2 + Xm) ** 2, Re = a * Xm * Xm / d, Xe = Xm * (a * a + X2 * (X2 + Xm)) / d; // rotor branch in parallel with Xm
    const Z = Math.hypot(M.R1 + Re, X1 + Xe), I = Vp / Z, T = 3 * I * I * Re / ws; return { T, I, ns, pf: (M.R1 + Re) / Z, Pin: 3 * I * I * (M.R1 + Re) };
  }
  const ratedSpeed = (() => { let r = 1499; const Tr = n => MOTOR.kW * 1000 / (n * 2 * Math.PI / 60); while (motorPoint(r, MOTOR.V, 50).T < Tr(r)) r -= .5; return r; })();
  const Trated = MOTOR.kW * 1000 / (ratedSpeed * 2 * Math.PI / 60), Irated = motorPoint(ratedSpeed, MOTOR.V, 50).I;
  const loadTorque = (kind, pct, rpm) => pct / 100 * Trated * (kind === 'fan' ? .05 + .95 * (rpm / ratedSpeed) ** 2 : 1);
  function runMotor(o) { // o: {method: 'dol'|'sd'|'vfd', load: 'fan'|'const', pct, change, freq, ramp}
    const dt = .002, out = { t: [], I: [], n: [], change: null }; let rpm = 0, peak = 0, steady = null, tEnd = o.method === 'vfd' ? o.ramp + 3 : 10, still = 0, last = null;
    for (let i = 0, t = 0; t <= tEnd; i++, t = i * dt) {
      let V = MOTOR.V, f = 50, on = true;
      if (o.method === 'sd') { if (t < o.change) V = MOTOR.V / Math.sqrt(3); else if (t < o.change + .06) on = false; if (out.change === null && t >= o.change) out.change = rpm; }
      if (o.method === 'vfd') { f = Math.max(1, Math.min(o.freq, o.freq * t / o.ramp)); V = Math.min(MOTOR.V, 14 + (MOTOR.V - 14) * f / 50); }
      const p = on ? motorPoint(rpm, V, f) : { T: 0, I: 0 }, TL = loadTorque(o.load, o.pct, rpm); let acc = (p.T - TL) / MOTOR.J; if (rpm <= 0 && acc < 0) acc = 0;
      rpm = Math.max(0, rpm + acc * dt * 60 / (2 * Math.PI)); const Iline = p.I; peak = Math.max(peak, Iline); last = { rpm, I: Iline, p };
      if (i % 10 === 0) { out.t.push(+t.toFixed(3)); out.I.push(Iline); out.n.push(rpm); }
      still = Math.abs(acc) < .05 ? still + dt : 0;
    }
    const nf = last.rpm; out.peak = peak; out.speed = nf; out.I2 = last.I; out.kW = last.p.Pin / 1000; out.stalled = nf < 100; const k = out.n.findIndex(v => v > .95 * nf); out.start = out.stalled ? null : out.t[k]; return out;
  }
  const curve = (V, f) => { const ns = 120 * f / MOTOR.poles, a = []; for (let n = 0; n < ns; n += ns / 120) { const p = motorPoint(n, V, f); a.push({ x: n, T: p.T, I: p.I }); } a.push({ x: ns, T: 0, I: motorPoint(ns, V, f).I }); return a; };

  // ---------- control circuit for fault finding: solved as a resistor network ----------
  const FAULTS = {
    fuse: 'Fuse F1 has blown', estop: 'Emergency stop S0 contact is open', ol: 'Overload relay F2 contact 95-96 is open', stop: 'Stop button S1 contact is open', start: 'Start button S2 does not close', aux: 'Auxiliary contact K1 13-14 does not close', coil: 'Contactor coil K1 is open circuit', neutral: 'Return wire to 0 V is broken' };
  // Test points: 0 = 24 V, 1 after fuse, 2 after S0, 3 after F2, 4 after S1, 5 after S2 (coil A1), 6 coil A2, 7 = 0 V
  class Circuit {
    constructor(fault) { this.fault = fault; this.power = true; this.press = false; this.k1 = false; }
    edges() { const F = this.fault, C = .02, O = 1e12, w = (ok) => (ok ? C : O); return [[0, 1, w(F !== 'fuse')], [1, 2, w(F !== 'estop')], [2, 3, w(F !== 'ol')], [3, 4, w(F !== 'stop')], [4, 5, w(this.press && F !== 'start')], [4, 5, w(this.k1 && F !== 'aux')], [5, 6, F === 'coil' ? O : 190], [6, 7, w(F !== 'neutral')]]; }
    solve(extra, fixed) { // node voltages, by Gaussian elimination
      const N = 8, A = Array.from({ length: N }, () => Array(N + 1).fill(0)); const add = (a, b, r) => { const g = 1 / r; A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g; };
      this.edges().concat(extra).forEach(q => add(...q)); for (let i = 0; i < N; i++) A[i][i] += 1e-13;
      Object.entries(fixed).forEach(([k, v]) => { A[k] = Array(N + 1).fill(0); A[k][k] = 1; A[k][N] = v; });
      for (let c = 0; c < N; c++) { let p = c; for (let r = c; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;[A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < N; r++) if (r !== c) { const m = A[r][c] / A[c][c]; for (let j = c; j <= N; j++) A[r][j] -= m * A[c][j]; } }
      return A.map((r, i) => r[N] / r[i]);
    }
    update() { for (let i = 0; i < 3; i++) { const v = this.power ? this.solve([], { 0: 24, 7: 0 }) : null; this.k1 = !!v && this.fault !== 'coil' && v[5] - v[6] > 16; } return this.k1; }
    volts(a, b) { this.update(); if (!this.power || a === b) return 0; const v = this.solve([[a, b, 1e7]], { 0: 24, 7: 0 }); return v[a] - v[b]; }
    ohms(a, b) { this.update(); if (this.power) return null; if (a === b) return 0; const v = this.solve([[a, b, 1e9]], { [b]: 0, [a]: 1 }); let i = 0; this.edges().forEach(([x, y, r]) => { if (x === a) i += (v[a] - v[y]) / r; else if (y === a) i += (v[a] - v[x]) / r; }); const R = 1 / i; return R > 4e7 ? Infinity : R; }
  }

  // ---------- alarm with limit, deadband and on-delay ----------
  class Alarm {
    constructor(o) { Object.assign(this, { deadband: 0, delay: 0 }, o); this.state = 'normal'; this.over = 0; this.count = 0; } // normal, unack, ack, rtn (returned, not acknowledged)
    scan(v, dt) {
      const hi = this.dir === 'hi', trip = hi ? v >= this.limit : v <= this.limit, clear = hi ? v < this.limit - this.deadband : v > this.limit + this.deadband, active = this.state === 'unack' || this.state === 'ack';
      this.over = trip ? this.over + dt : 0; if (!active && trip && this.over > this.delay - 1e-9) { this.state = 'unack'; this.count++; return 'raise'; }
      if (active && clear) { this.state = this.state === 'ack' ? 'normal' : 'rtn'; return 'clear'; } return null;
    }
    ack() { if (this.state === 'unack') this.state = 'ack'; else if (this.state === 'rtn') this.state = 'normal'; }
  }

  // ---------- Modbus RTU ----------
  function crc16(b) { let c = 0xFFFF; b.forEach(x => { c ^= x; for (let i = 0; i < 8; i++) c = c & 1 ? (c >> 1) ^ 0xA001 : c >> 1; }); return [c & 255, c >> 8]; }
  const w = v => [(v >> 8) & 255, v & 255], frame = b => [...b, ...crc16(b)];
  const request = (unit, fn, addr, val) => frame([unit, fn, ...w(addr), ...w(val)]);
  class Slave { // answers functions 03, 04 and 06
    constructor(unit, hold, input) { this.unit = unit; this.h = hold; this.i = input; }
    answer(b) {
      if (b.length < 8 || crc16(b.slice(0, -2)).some((x, i) => x !== b[b.length - 2 + i])) return { none: 'The CRC does not match, so the device ignores the frame. The master waits and then reports a timeout.' };
      if (b[0] !== this.unit) return { none: `No device has the address ${b[0]}. The master waits and then reports a timeout.` };
      const fn = b[1], a = b[2] << 8 | b[3], v = b[4] << 8 | b[5], ex = c => ({ bytes: frame([b[0], fn | 128, c]), ex: c });
      if (fn === 3 || fn === 4) { const t = fn === 3 ? this.h : this.i; if (v < 1 || v > 125) return ex(3); if (a + v > t.length) return ex(2); const d = t.slice(a, a + v); return { bytes: frame([b[0], fn, v * 2, ...d.flatMap(x => w(x.get()))]), regs: d.map((x, i) => ({ name: x.name, raw: x.get(), scale: x.scale, unit: x.unit, no: a + i })) }; }
      if (fn === 6) { const r = this.h[a]; if (!r) return ex(2); if (!r.set || v > r.max) return ex(r.set ? 3 : 2); r.set(v); return { bytes: b.slice(), wrote: { name: r.name, raw: v, scale: r.scale, unit: r.unit } }; }
      return ex(1);
    }
  }
  function topicMatch(filter, topic) { const f = filter.split('/'), t = topic.split('/'); for (let i = 0; i < f.length; i++) { if (f[i] === '#') return i === f.length - 1; if (i >= t.length || (f[i] !== '+' && f[i] !== t[i])) return false; } return f.length === t.length; }

  const api = { rng, decodeTag, FIRST, NEXT, toMA, fromMA, Transmitter, spanError, PROCESSES, Loop, stepMetrics, RULES, MOTOR, motorPoint, runMotor, curve, ratedSpeed, Trated, Irated, loadTorque, FAULTS, Circuit, Alarm, crc16, request, Slave, topicMatch };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PROC = api;
})(typeof self !== 'undefined' ? self : this);
