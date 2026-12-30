/* tasks.js - the five PLC jobs and the pneumatic job: I/O lists, starter programs, worked solutions,
   machine models and acceptance tests. The tests run the student's own program on the same PLC and machine model. */
(function (root) {
  'use strict';
  const LD = root.LD || require('./plc.js');
  const o = v => ({ t: 'NO', v }), n = v => ({ t: 'NC', v }), p = v => ({ t: 'P', v }), cmp = (v, op, k) => ({ t: 'CMP', v, op, k }), or = (...b) => ({ or: b }), coil = (v, t) => ({ t: t || 'COIL', v }), r = (c, i, out) => ({ c, in: i, out }), e = () => ({ t: 'NO', v: '' });
  const io = (label, addr, kind) => ({ label, addr, kind });

  // ---------- conveyor machine ----------
  const belt = () => ({ boxes: [], next: 0.4, n: 0, push: 0, good: 0, rejected: 0, missed: 0, wrong: 0 });
  function beltStep(s, out, inp, dt) {
    const L = 100; if (out.Belt) { s.next -= dt; if (s.next <= 0) { s.boxes.push({ x: 0, tall: [0, 1, 0, 0, 1, 0, 0, 0, 1, 0][s.n % 10] === 1, y: 0, id: s.n++ }); s.next = 2.4; } }
    s.push = Math.max(0, Math.min(1, s.push + (out.Pusher ? dt / .25 : -dt / .25)));
    s.boxes.forEach(b => {
      if (b.out) { b.y += dt * 60; return; }
      if (out.Belt) b.x += dt * 18; if (s.push > .6 && Math.abs(b.x - 52) < 6) { b.out = true; s.rejected++; if (!b.tall) s.wrong++; }
      if (!b.out && b.x > 80.5 && !b.c) { b.c = true; if (b.tall) s.missed++; else s.good++; }
    });
    s.boxes = s.boxes.filter(b => b.x < L + 4 && b.y < 46);
    const at = (x, w, f) => s.boxes.some(b => !b.out && Math.abs(b.x - x) < w && (!f || f(b)));
    inp.TallEye = at(50, 3.5, b => b.tall); inp.CountEye = at(84, 3.5);
  }
  // ---------- two double-acting cylinders with 5/2 double-solenoid valves ----------
  const cyl = () => ({ a: 0, b: 0, va: false, vb: false, log: [] });
  function cylStep(s, q, inp, dt) {
    const v = (cur, plus, minus) => (plus && !minus ? true : minus && !plus ? false : cur); s.va = v(s.va, q.Y1, q.Y2); s.vb = v(s.vb, q.Y3, q.Y4);
    const mv = (x, on, name) => { const m = Math.max(0, Math.min(1, x + (on ? dt : -dt) / .9)); if (m === 1 && x < 1) s.log.push(name + '+'); if (m === 0 && x > 0) s.log.push(name + '−'); return m; };
    s.a = mv(s.a, s.va, 'A'); s.b = mv(s.b, s.vb, 'B');
    inp.a0 = s.a <= .02; inp.a1 = s.a >= .98; inp.b0 = s.b <= .02; inp.b1 = s.b >= .98;
  }

  const TASKS = {
    gates: {
      inputs: { A: io('Switch A', '%I0.0', 'switch'), B: io('Switch B', '%I0.1', 'switch') },
      outputs: { H1: io('Lamp A AND B', '%Q0.0'), H2: io('Lamp A OR B', '%Q0.1'), H3: io('Lamp NOT A', '%Q0.2'), H4: io('Lamp A XOR B', '%Q0.3') }, mem: ['M1', 'M2'],
      start: [r('AND: both switches on', [o('A'), o('B')], coil('H1')), r('OR: either switch on', [o('A')], coil('H2')), r('NOT: lamp on when A is off', [e()], coil('H3')), r('XOR: only one switch on', [e()], coil('H4'))],
      solution: [r('AND: both switches on', [o('A'), o('B')], coil('H1')), r('OR: either switch on', [or([o('A')], [o('B')])], coil('H2')), r('NOT: lamp on when A is off', [n('A')], coil('H3')), r('XOR: only one switch on', [or([o('A'), n('B')], [n('A'), o('B')])], coil('H4'))],
      tests: [['H1', 'AND', (a, b) => a && b], ['H2', 'OR', (a, b) => a || b], ['H3', 'NOT', a => !a], ['H4', 'XOR', (a, b) => a !== b]].map(([q, name, f]) => ({ name: `${q} follows the ${name} truth table for all four input states`, run: T => [[0, 0], [0, 1], [1, 0], [1, 1]].every(([a, b]) => { T.set('A', !!a); T.set('B', !!b); T.run(.3); return T.get(q) === !!f(!!a, !!b); }) }))
    },
    motor: {
      inputs: { StartF: io('Start forward (NO)', '%I0.0', 'push'), StartR: io('Start reverse (NO)', '%I0.1', 'push'), Stop: io('Stop (NC contact)', '%I0.2', 'nc'), OL: io('Overload relay (NC contact)', '%I0.3', 'trip') },
      outputs: { K1: io('Forward contactor', '%Q0.0'), K2: io('Reverse contactor', '%Q0.1'), H1: io('Overload lamp', '%Q0.2') }, mem: ['M1', 'M2'],
      start: [r('Forward', [o('StartF'), o('Stop')], coil('K1')), r('Reverse', [o('StartR'), o('Stop')], coil('K2')), r('Overload lamp', [e()], coil('H1'))],
      solution: [r('Forward: seal-in, stop, overload, interlock', [or([o('StartF')], [o('K1')]), o('Stop'), o('OL'), n('K2')], coil('K1')), r('Reverse: seal-in, stop, overload, interlock', [or([o('StartR')], [o('K2')]), o('Stop'), o('OL'), n('K1')], coil('K2')), r('Overload lamp: on when the NC contact opens', [n('OL')], coil('H1'))],
      tests: [
        { name: 'Motor keeps running forward after the start button is released', run: T => { T.pulse('StartF'); return T.get('K1') && !T.get('K2'); } },
        { name: 'Motor keeps running in reverse after the start button is released', run: T => { T.pulse('StartR'); return T.get('K2') && !T.get('K1'); } },
        { name: 'Stop button stops the motor, and it stays stopped', run: T => { T.pulse('StartF'); const was = T.get('K1'); T.pulse('Stop'); return was && !T.get('K1'); } },
        { name: 'Overload trip stops the motor in both directions and lights the lamp', run: T => { T.run(.2); if (T.get('H1')) return false; return [['StartF', 'K1'], ['StartR', 'K2']].every(([b, k]) => { T.pulse(b); const was = T.get(k); T.set('OL', false); T.run(.3); const ok = was && !T.get(k) && T.get('H1'); T.set('OL', true); T.run(.3); return ok; }); } },
        { name: 'After the overload is reset, the motor does not restart by itself', run: T => { T.pulse('StartF'); const was = T.get('K1'); T.set('OL', false); T.run(.3); T.set('OL', true); T.run(.3); return was && !T.get('K1') && !T.get('K2'); } },
        { name: 'Contactors are never on together, and the direction changes only after a stop', run: T => { let bad = false; T.watch(() => { if (T.get('K1') && T.get('K2')) bad = true; }); T.pulse('StartF'); T.pulse('StartR'); let was = T.get('K1') && !T.get('K2'); T.pulse('Stop'); T.pulse('StartR'); T.pulse('StartF'); was = was && T.get('K2') && !T.get('K1'); T.pulse('Stop'); T.set('StartF', true); T.set('StartR', true); T.run(.5); return was && !bad; } }]
    },
    timers: {
      inputs: { Switch: io('Machine switch', '%I0.0', 'switch'), Part: io('Part sensor', '%I0.1', 'push'), Reset: io('Reset counter', '%I0.2', 'push') },
      outputs: { Motor: io('Motor (3 s delay)', '%Q0.0'), Fan: io('Cooling fan (runs on 4 s)', '%Q0.1'), Full: io('Tray full lamp (5 parts)', '%Q0.2') }, mem: ['M1', 'M2'],
      start: [r('On-delay timer', [o('Switch')], { t: 'TON', v: 'T1', pt: 1 }), r('Motor starts when T1 has finished', [o('T1.Q')], coil('Motor')), r('Fan', [o('Motor')], coil('Fan'))],
      solution: [r('On-delay timer', [o('Switch')], { t: 'TON', v: 'T1', pt: 3 }), r('Motor starts when T1 has finished', [o('T1.Q')], coil('Motor')), r('Off-delay timer started by the motor', [o('Motor')], { t: 'TOF', v: 'T2', pt: 4 }), r('Fan runs with the motor and 4 s longer', [o('T2.Q')], coil('Fan')), r('Count the parts', [o('Part')], { t: 'CTU', v: 'C1', pv: 5, r: 'Reset' }), r('Tray full', [o('C1.Q')], coil('Full'))],
      tests: [
        { name: 'Motor starts 3 s after the switch is turned on', run: T => { T.set('Switch', true); T.run(2.7); const early = T.get('Motor'); T.run(.6); return !early && T.get('Motor'); } },
        { name: 'Fan runs with the motor and stops 4 s after it', run: T => { T.set('Switch', true); T.run(3.6); const a = T.get('Fan') && T.get('Motor'); T.set('Switch', false); T.run(3.6); const b = T.get('Fan') && !T.get('Motor'); T.run(.9); return a && b && !T.get('Fan'); } },
        { name: 'Lamp turns on at the 5th part, not at the 4th', run: T => { for (let i = 0; i < 4; i++) T.pulse('Part'); const four = T.get('Full'); T.pulse('Part'); return !four && T.get('Full'); } },
        { name: 'Reset clears the count', run: T => { for (let i = 0; i < 5; i++) T.pulse('Part'); const was = T.get('Full'); T.pulse('Reset'); return was && !T.get('Full'); } }]
    },
    traffic: {
      inputs: { Auto: io('Auto mode', '%I0.0', 'switch') },
      outputs: { NR: io('North-south red', '%Q0.0'), NY: io('North-south yellow', '%Q0.1'), NG: io('North-south green', '%Q0.2'), ER: io('East-west red', '%Q0.3'), EY: io('East-west yellow', '%Q0.4'), EG: io('East-west green', '%Q0.5') }, mem: ['M1', 'M2'],
      start: [r('Cycle timer, 16 s, restarts itself', [o('Auto'), n('T1.Q')], { t: 'TON', v: 'T1', pt: 16 }), r('NS green: 0 to 6 s', [o('Auto'), cmp('T1.ET', '<', 6)], coil('NG')), r('NS yellow: 6 to 8 s', [e()], coil('NY')), r('NS red', [e()], coil('NR'))],
      solution: [r('Cycle timer, 16 s, restarts itself', [o('Auto'), n('T1.Q')], { t: 'TON', v: 'T1', pt: 16 }), r('NS green: 0 to 6 s', [o('Auto'), cmp('T1.ET', '<', 6)], coil('NG')), r('NS yellow: 6 to 8 s', [o('Auto'), cmp('T1.ET', '>=', 6), cmp('T1.ET', '<', 8)], coil('NY')), r('NS red: when not green or yellow', [n('NG'), n('NY')], coil('NR')), r('EW green: 8 to 14 s', [o('Auto'), cmp('T1.ET', '>=', 8), cmp('T1.ET', '<', 14)], coil('EG')), r('EW yellow: 14 to 16 s', [o('Auto'), cmp('T1.ET', '>=', 14)], coil('EY')), r('EW red: when not green or yellow', [n('EG'), n('EY')], coil('ER'))],
      tests: [
        { name: 'North-south: green 6 s, yellow 2 s, then red', run: T => { T.set('Auto', true); T.run(.1); const c = T.time(16, ['NG', 'NY', 'NR']); return Math.abs(c.NG - 6) < .4 && Math.abs(c.NY - 2) < .4 && Math.abs(c.NR - 8) < .5; } },
        { name: 'East-west: green 6 s, yellow 2 s, red the rest', run: T => { T.set('Auto', true); T.run(.1); const c = T.time(16, ['EG', 'EY', 'ER']); return Math.abs(c.EG - 6) < .4 && Math.abs(c.EY - 2) < .4 && Math.abs(c.ER - 8) < .5; } },
        { name: 'One road is always red (checked for 40 s)', run: T => { T.set('Auto', true); T.run(.1); let ok = true, g = false; T.watch(() => { if (!T.get('NR') && !T.get('ER')) ok = false; g = g || T.get('EG'); }); T.run(40); return ok && g; } },
        { name: 'Each road shows exactly one colour at a time', run: T => { T.set('Auto', true); T.run(.1); let ok = true; T.watch(() => { if (T.get('NR') + T.get('NY') + T.get('NG') !== 1 || T.get('ER') + T.get('EY') + T.get('EG') !== 1) ok = false; }); T.run(34); return ok; } },
        { name: 'Auto off: both roads show red', run: T => { T.set('Auto', true); T.run(3); T.set('Auto', false); T.run(.3); return T.get('NR') && T.get('ER') && !T.get('NG') && !T.get('EG'); } }]
    },
    conveyor: {
      inputs: { Start: io('Start (NO)', '%I0.0', 'push'), Stop: io('Stop (NC contact)', '%I0.1', 'nc'), Reset: io('Reset batch', '%I0.2', 'push'), TallEye: io('Height sensor at pusher', '%I0.3', 'auto'), CountEye: io('Counting sensor at exit', '%I0.4', 'auto') },
      outputs: { Belt: io('Conveyor motor', '%Q0.0'), Pusher: io('Reject pusher', '%Q0.1'), Done: io('Batch complete lamp', '%Q0.2') }, mem: ['M1', 'M2'], plant: { make: belt, step: beltStep },
      start: [r('Conveyor start and stop', [or([o('Start')], [o('Belt')]), o('Stop')], coil('Belt')), r('Pusher for tall boxes', [e()], coil('Pusher'))],
      solution: [r('Conveyor runs until stop or batch complete', [or([o('Start')], [o('Belt')]), o('Stop'), n('C1.Q')], coil('Belt')), r('Pulse for the pusher when a tall box arrives', [o('TallEye')], { t: 'TP', v: 'T1', pt: 0.6 }), r('Pusher', [o('T1.Q')], coil('Pusher')), r('Count good boxes', [o('CountEye')], { t: 'CTU', v: 'C1', pv: 5, r: 'Reset' }), r('Batch complete', [o('C1.Q')], coil('Done'))],
      tests: [
        { name: 'Conveyor starts, holds, and stops with the stop button', run: T => { T.pulse('Start'); const on = T.get('Belt'); T.pulse('Stop'); return on && !T.get('Belt'); } },
        { name: 'Every tall box is pushed off, and no good box is pushed off', run: T => { T.pulse('Start'); T.run(22); const s = T.state; return s.rejected >= 2 && s.missed === 0 && s.wrong === 0; } },
        { name: 'Conveyor stops by itself after 5 good boxes', run: T => { T.pulse('Start'); T.run(45); return T.state.good === 5 && !T.get('Belt'); } },
        { name: 'Batch lamp turns on at 5 and turns off with reset', run: T => { T.pulse('Start'); T.run(45); const a = T.get('Done') && T.state.good >= 5; T.pulse('Reset'); return a && !T.get('Done'); } },
        { name: 'After reset, a new batch of 5 can be run', run: T => { T.pulse('Start'); T.run(45); const a = T.state.good === 5; T.pulse('Reset'); T.pulse('Start'); T.run(45); return a && T.state.good === 10 && !T.get('Belt'); } }]
    },
    pneumatic: {
      inputs: { Start: io('Start cycle (NO)', '%I0.0', 'push'), a0: io('Cylinder A home', '%I0.1', 'auto'), a1: io('Cylinder A extended', '%I0.2', 'auto'), b0: io('Cylinder B home', '%I0.3', 'auto'), b1: io('Cylinder B extended', '%I0.4', 'auto') },
      outputs: { Y1: io('A+ extend (clamp)', '%Q0.0'), Y2: io('A− retract', '%Q0.1'), Y3: io('B+ extend (stamp)', '%Q0.2'), Y4: io('B− retract', '%Q0.3') }, mem: ['M1', 'M2', 'M3', 'M4'], plant: { make: cyl, step: cylStep },
      start: [r('Step 1 begins', [o('Start'), o('a0'), o('b0'), n('M1'), n('M2'), n('M3'), n('M4')], coil('M1', 'S')), r('Step 1 done: go to step 2', [o('M1'), o('a1')], coil('M2', 'S')), r('Clear step 1', [o('M2')], coil('M1', 'R')), r('Step 1: A+', [o('M1')], coil('Y1')), r('Step 2: B+', [o('M2')], coil('Y3'))],
      solution: [r('Step 1 begins', [o('Start'), o('a0'), o('b0'), n('M1'), n('M2'), n('M3'), n('M4')], coil('M1', 'S')), r('Step 1 done: go to step 2', [o('M1'), o('a1')], coil('M2', 'S')), r('Clear step 1', [o('M2')], coil('M1', 'R')), r('Step 2 done: go to step 3', [o('M2'), o('b1')], coil('M3', 'S')), r('Clear step 2', [o('M3')], coil('M2', 'R')), r('Step 3 done: go to step 4', [o('M3'), o('b0')], coil('M4', 'S')), r('Clear step 3', [o('M4')], coil('M3', 'R')), r('Step 4 done: end of cycle', [o('M4'), o('a0')], coil('M4', 'R')), r('Step 1: A+', [o('M1')], coil('Y1')), r('Step 2: B+', [o('M2')], coil('Y3')), r('Step 3: B−', [o('M3')], coil('Y4')), r('Step 4: A−', [o('M4')], coil('Y2'))],
      tests: [
        { name: 'The order is A+, B+, B−, A−', run: T => { T.pulse('Start'); T.run(8); return T.state.log.join() === 'A+,B+,B−,A−'; } },
        { name: 'One press gives one cycle only', run: T => { T.pulse('Start'); T.run(14); return T.state.log.length === 4; } },
        { name: 'The cycle can be repeated', run: T => { T.pulse('Start'); T.run(8); T.pulse('Start'); T.run(8); return T.state.log.join() === 'A+,B+,B−,A−,A+,B+,B−,A−'; } },
        { name: 'The two solenoids of one valve are never on together', run: T => { let bad = false; T.watch(() => { if ((T.get('Y1') && T.get('Y2')) || (T.get('Y3') && T.get('Y4'))) bad = true; }); T.pulse('Start'); T.run(8); return !bad && T.state.log.length === 4; } },
        { name: 'Both cylinders are home at the end', run: T => { T.pulse('Start'); T.run(8); return T.state.log.length >= 4 && T.state.a === 0 && T.state.b === 0; } }]
    }
  };
  TASKS.timers.tests.splice(1, 0, { name: 'A short 1.5 s signal does not start the motor', run: T => { let on = false; T.watch(() => { on = on || T.get('Motor'); }); T.set('Switch', true); T.run(1.5); T.set('Switch', false); T.run(4); const short = on; T.set('Switch', true); T.run(3.5); return !short && T.get('Motor'); } });

  const rest = task => Object.fromEntries(Object.entries(task.inputs).map(([k, v]) => [k, v.kind === 'nc' || v.kind === 'trip']));
  class Rig { // one PLC connected to one machine
    constructor(task, prog) { this.task = task; this.plc = new LD.PLC(prog); this.inp = rest(task); this.state = task.plant ? task.plant.make() : {}; this.eyes = []; this.t = 0; if (task.plant) task.plant.step(this.state, {}, this.inp, 0); }
    step(dt) { this.plc.scan(this.inp, dt); if (this.task.plant) { const q = {}; Object.keys(this.task.outputs).forEach(k => { q[k] = this.plc.get(k); }); this.task.plant.step(this.state, q, this.inp, dt); } this.t += dt; this.eyes.forEach(f => f()); }
    run(sec) { for (let i = Math.round(sec / .05); i > 0; i--) this.step(.05); }
    set(k, v) { this.inp[k] = v; } get(k) { return this.plc.get(k); } watch(f) { this.eyes.push(f); }
    pulse(k) { const d = this.inp[k]; this.set(k, !d); this.run(.25); this.set(k, d); this.run(.25); }
    time(sec, names) { const c = Object.fromEntries(names.map(k => [k, 0])); for (let i = Math.round(sec / .05); i > 0; i--) { this.step(.05); names.forEach(k => { if (this.get(k)) c[k] += .05; }); } return c; }
  }
  const copy = v => JSON.parse(JSON.stringify(v));
  const accept = (task, prog) => task.tests.map(t => { let ok = false; try { ok = !!t.run(new Rig(task, copy(prog))); } catch (x) { ok = false; } return { name: t.name, ok }; });
  const api = { TASKS, Rig, accept, copy }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TASKS = api;
})(typeof self !== 'undefined' ? self : this);
