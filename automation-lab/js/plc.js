/* plc.js - a small PLC. It scans a ladder program from top to bottom, like a real controller:
   read inputs, solve the rungs in order, write outputs.
   Language elements follow the ladder diagram (LD) part of IEC 61131-3. No DOM code here; see tests/.

   Rung:    { c: 'comment', in: [node, ...], out: {...} }     nodes in series
   Node:    { t: 'NO'|'NC'|'P', v: 'Start' }                  normally open, normally closed, rising edge
            { t: 'CMP', v: 'T1.ET', op: '>=', k: 6 }          compare (time in seconds)
            { or: [[node, ...], [node, ...]] }                parallel branches
   Output:  { t: 'COIL'|'S'|'R', v: 'K1' }
            { t: 'TON'|'TOF'|'TP', v: 'T1', pt: 3 }           pt in seconds
            { t: 'CTU', v: 'C1', pv: 5, r: 'Reset' }  */
(function (root) {
  'use strict';
  class PLC {
    constructor(prog) { this.prog = prog; this.v = {}; this.fb = {}; this.edge = new Map(); this.flow = new Map(); this.scans = 0; prog.forEach(r => { const o = r.out; if (o && ['TON', 'TOF', 'TP', 'CTU'].includes(o.t)) this.fb[o.v] = { q: false, et: 0, cv: 0, prev: false, run: false }; }); }
    get(name) {
      if (!name) return false; const [b, p] = String(name).split('.');
      if (p && this.fb[b]) return { Q: this.fb[b].q, ET: this.fb[b].et, CV: this.fb[b].cv }[p];
      return this.v[name] || false;
    }
    node(n, power) { // returns power after the node; remembers it for the display
      let on;
      if (n.or) { on = false; n.or.forEach(b => { if (this.series(b, power)) on = true; }); this.flow.set(n, on); return on; }
      const x = this.get(n.v);
      if (!n.v) on = false; // an empty contact does not conduct
      else if (n.t === 'NO') on = !!x; else if (n.t === 'NC') on = !x;
      else if (n.t === 'P') { on = !!x && !this.edge.get(n); this.edge.set(n, !!x); }
      else if (n.t === 'CMP') { const a = +x, k = +n.k; on = { '>=': a >= k, '<': a < k, '>': a > k, '<=': a <= k, '=': a === k, '<>': a !== k }[n.op]; }
      this.flow.set(n, power && on); return power && on;
    }
    series(list, power) { list.forEach(n => { power = this.node(n, power); }); return power; }
    scan(inputs, dt) { // dt in seconds
      Object.assign(this.v, inputs);
      this.prog.forEach(r => {
        const p = r.in.length ? this.series(r.in, true) : false, o = r.out; this.flow.set(r, p); if (!o || !o.v) return;
        if (o.t === 'COIL') this.v[o.v] = p; else if (o.t === 'S') { if (p) this.v[o.v] = true; } else if (o.t === 'R') { if (p) this.v[o.v] = false; }
        else {
          const f = this.fb[o.v], pt = +o.pt || 0, up = p && !f.prev;
          if (o.t === 'TON') { if (!p) { f.et = 0; f.q = false; } else { if (!up) f.et = Math.min(pt, f.et + dt); f.q = f.et >= pt - 1e-9; } }
          else if (o.t === 'TOF') { if (p) { f.q = true; f.et = 0; f.run = true; } else if (f.run) { if (!f.prev) f.et = Math.min(pt, f.et + dt); if (f.et >= pt - 1e-9) { f.q = false; f.run = false; } } }
          else if (o.t === 'TP') { if (f.run) { f.et = Math.min(pt, f.et + dt); if (f.et >= pt - 1e-9) { f.run = false; f.q = false; } } else if (up) { f.run = f.q = true; f.et = 0; } else if (!p) f.et = 0; }
          else if (o.t === 'CTU') { if (o.r && this.get(o.r)) f.cv = 0; else if (up) f.cv++; f.q = f.cv >= (+o.pv || 0); }
          f.prev = p;
        }
      });
      this.scans++;
    }
  }

  const each = (list, f) => list.forEach(n => { if (n.or) n.or.forEach(b => each(b, f)); else f(n); });
  function check(prog) { // warnings a real programming tool would give
    const w = [], coils = {};
    prog.forEach((r, i) => {
      const o = r.out || {}; if (!o.v) w.push(`Rung ${i + 1}: the output has no variable.`); if (!r.in.length) w.push(`Rung ${i + 1}: there is no contact, so the output stays off.`);
      each(r.in, n => { if (!n.v) w.push(`Rung ${i + 1}: a contact has no variable.`); });
      if (o.v && !['S', 'R'].includes(o.t)) { if (coils[o.v]) w.push(`${o.v} is written on rungs ${coils[o.v]} and ${i + 1}. Only the last one has effect.`); coils[o.v] = coils[o.v] || i + 1; }
    });
    return [...new Set(w)];
  }

  // The same program in Structured Text (ST).
  function toST(prog) {
    const head = [], out = []; let trig = 0;
    const term = n => {
      if (n.or) { const b = n.or.map(q => ser(q)); return b.length > 1 ? '(' + b.join(' OR ') + ')' : b[0]; }
      if (!n.v) return 'FALSE'; if (n.t === 'NC') return 'NOT ' + n.v;
      if (n.t === 'P') { const t = 'R' + ++trig; head.push(`  ${t} : R_TRIG;`); out.push(`${t}(CLK := ${n.v});`); return t + '.Q'; }
      if (n.t === 'CMP') return `(${n.v} ${n.op} ${/ET$/.test(n.v) ? 'T#' + n.k + 's' : n.k})`; return n.v;
    };
    const ser = l => (l.length ? l.map(term).join(' AND ') : 'TRUE');
    prog.forEach(r => {
      const o = r.out || {}; if (r.c) out.push(`(* ${r.c} *)`); const e = r.in.length ? ser(r.in) : 'FALSE', v = o.v || '???';
      if (o.t === 'S' || o.t === 'R') out.push(`IF ${e} THEN ${v} := ${o.t === 'S' ? 'TRUE' : 'FALSE'}; END_IF;`);
      else if (['TON', 'TOF', 'TP'].includes(o.t)) { head.push(`  ${v} : ${o.t};`); out.push(`${v}(IN := ${e}, PT := T#${o.pt}s);`); }
      else if (o.t === 'CTU') { head.push(`  ${v} : CTU;`); out.push(`${v}(CU := ${e}, R := ${o.r || 'FALSE'}, PV := ${o.pv});`); }
      else out.push(`${v} := ${e};`);
    });
    return (head.length ? 'VAR\n' + head.join('\n') + '\nEND_VAR\n\n' : '') + out.join('\n');
  }
  const api = { PLC, check, toST, each }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LD = api;
})(typeof self !== 'undefined' ? self : this);
