/* tasks.js - the AI inspection station and three programs to review: I/O lists, starter programs, worked solutions,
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
  // ---------- inspection station: camera with AI, reject pusher, review pusher ----------
  const PATTERN = [[0, 1], [1, 1], [0, 1], [1, 0], [0, 1], [0, 0], [1, 1], [0, 1]].map(([bad, sure]) => ({ bad: !!bad, says: !!bad, conf: sure ? .98 : .55 })); // used by the acceptance tests
  const vis = live => ({ list: (live && live.list) || PATTERN, thr: (live && live.thr) || .8, offline: !!(live && live.offline), parts: [], next: .4, n: 0, rej: 0, rev: 0, t: 0, due: null, done: false, bad: false, sure: false, trig: false, shots: 0, now: null, passed: 0, escaped: 0, rejected: 0, wrong: 0, review: 0, log: [] });
  function visStep(s, q, inp, dt) {
    s.t += dt; if (q.Belt) { s.next -= dt; if (s.next <= 0) { s.parts.push(Object.assign({ x: 0, y: 0, id: s.n }, s.list[s.n % s.list.length])); s.n++; s.next = 3.2; } }
    const mv = (v, on) => Math.max(0, Math.min(1, v + (on ? dt : -dt) / .25)), end = (p, lane) => { p.lane = lane; s.log.push({ id: p.id, lane, bad: p.bad, says: p.says, sure: p.conf >= s.thr, shot: p.shot || 0 }); if (lane === 'pass') p.bad ? s.escaped++ : s.passed++; else if (lane === 'reject') { s.rejected++; if (!p.bad) s.wrong++; } else s.review++; };
    s.rej = mv(s.rej, q.Reject); s.rev = mv(s.rev, q.Review);
    s.parts.forEach(p => {
      if (p.lane && p.lane !== 'pass') { p.y += dt * 60; return; } if (q.Belt) p.x += dt * 18; if (p.x >= 18 && !p.fresh) { p.fresh = true; s.done = s.bad = s.sure = false; s.due = null; }
      if (!p.lane && s.rej > .6 && Math.abs(p.x - 48) < 6) end(p, 'reject'); else if (!p.lane && s.rev > .6 && Math.abs(p.x - 68) < 6) end(p, 'review'); else if (!p.lane && p.x > 92) end(p, 'pass'); });
    if (q.Trigger && !s.trig) { const p = s.parts.find(p => !p.lane && Math.abs(p.x - 22) < 5); if (p) { s.shots++; p.shot = (p.shot || 0) + 1; if (!s.offline) { s.due = s.t + .3; s.look = p; } } } s.trig = !!q.Trigger;
    if (s.due !== null && s.t >= s.due) { s.due = null; s.now = s.look; s.done = true; s.bad = s.now.says; s.sure = s.now.conf >= s.thr; }
    s.parts = s.parts.filter(p => p.x < 104 && p.y < 46); const at = x => s.parts.some(p => !p.lane && Math.abs(p.x - x) < 3.5);
    Object.assign(inp, { PartEye: at(22), AIDone: s.done, AIBad: s.bad, AISure: s.sure, PosReject: at(46), PosReview: at(66) });
  }

  const TASKS = {
    vision: {
      inputs: { Start: io('Start (NO)', '%I0.0', 'push'), Stop: io('Stop (NC contact)', '%I0.1', 'nc'), Reset: io('Reset alarm', '%I0.2', 'push'), PartEye: io('Part under the camera', '%I0.3', 'auto'), PosReject: io('Part at reject pusher', '%I0.4', 'auto'), PosReview: io('Part at review pusher', '%I0.5', 'auto'), AIDone: io('AI: result is ready', '%I1.0', 'auto'), AIBad: io('AI: part is defective', '%I1.1', 'auto'), AISure: io('AI: confidence is high enough', '%I1.2', 'auto') },
      outputs: { Belt: io('Conveyor motor', '%Q0.0'), Trigger: io('Camera trigger', '%Q0.1'), Reject: io('Reject pusher', '%Q0.2'), Review: io('Manual review pusher', '%Q0.3'), Alarm: io('AI fault alarm', '%Q0.4') }, mem: ['M1', 'M2'], plant: { make: vis, step: visStep },
      start: [r('Conveyor', [or([o('Start')], [o('Belt')]), o('Stop')], coil('Belt')), r('Take a picture', [o('PartEye')], coil('Trigger')), r('Pulse for the reject pusher', [o('PosReject'), o('AIBad')], { t: 'TP', v: 'T2', pt: .5 }), r('Reject pusher', [o('T2.Q')], coil('Reject'))],
      solution: [r('Conveyor stops when the AI does not answer', [or([o('Start')], [o('Belt')]), o('Stop'), n('Alarm')], coil('Belt')), r('Take a picture', [o('PartEye')], coil('Trigger')), r('Waiting for the AI result', [p('PartEye')], coil('M1', 'S')), r('Result received, or alarm reset', [or([o('AIDone')], [o('Reset')])], coil('M1', 'R')), r('Watchdog: longest waiting time', [o('M1')], { t: 'TON', v: 'T1', pt: 1 }), r('AI fault alarm, held until reset', [or([o('T1.Q')], [o('Alarm')]), n('Reset')], coil('Alarm')), r('Reject only when the AI is sure', [o('PosReject'), o('AIDone'), o('AIBad'), o('AISure')], { t: 'TP', v: 'T2', pt: .5 }), r('Reject pusher', [o('T2.Q')], coil('Reject')), r('No result or not sure: send to a person', [o('PosReview'), or([n('AIDone')], [n('AISure')])], { t: 'TP', v: 'T3', pt: .5 }), r('Review pusher', [o('T3.Q')], coil('Review'))],
      tests: [
        { name: 'The camera takes one picture of every part', run: T => { T.pulse('Start'); T.run(30); return T.state.log.length >= 6 && T.state.log.every(q => q.shot === 1); } },
        { name: 'Parts that are surely defective are rejected, and no others', run: T => { T.pulse('Start'); T.run(30); const L = T.state.log; return L.length >= 6 && L.every(q => (q.lane === 'reject') === (q.says && q.sure)); } },
        { name: 'Parts with an unsure AI result go to manual review', run: T => { T.pulse('Start'); T.run(30); const L = T.state.log; return L.length >= 6 && L.every(q => (q.lane === 'review') === !q.sure); } },
        { name: 'If the AI does not answer, the conveyor stops with an alarm within 2 s', run: T => { T.state.offline = true; T.pulse('Start'); let at = null, ok = null; T.watch(() => { if (at === null && T.inp.PartEye) at = T.t; if (ok === null && T.get('Alarm') && !T.get('Belt')) ok = T.t; }); T.run(8); return at !== null && ok !== null && ok - at <= 2; } },
        { name: 'After reset, the unchecked part goes to manual review and not to the customer', run: T => { T.state.offline = true; T.pulse('Start'); T.run(6); const was = T.get('Alarm'); T.state.offline = false; T.pulse('Reset'); T.pulse('Start'); T.run(6); const f = T.state.log.find(q => q.id === 0); return was && !T.get('Alarm') && !!f && f.lane === 'review'; } }]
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
    }
  };
  TASKS.timers.tests.splice(1, 0, { name: 'A short 1.5 s signal does not start the motor', run: T => { let on = false; T.watch(() => { on = on || T.get('Motor'); }); T.set('Switch', true); T.run(1.5); T.set('Switch', false); T.run(4); const short = on; T.set('Switch', true); T.run(3.5); return !short && T.get('Motor'); } });

  // Programs with typical mistakes of AI assistants, written for this lab. They look right at first sight.
  const S = k => copy(TASKS[k].solution), case_ = (k, title, ask, f) => { const p = S(k); f(p); return Object.assign({}, TASKS[k], { scene: k, title, ask, start: p }); };
  const REVIEW = {
    motor: () => case_('motor', 'Reversing motor starter', 'Write a ladder program for a reversing motor starter with seal-in, stop, overload relay (NC contact), overload lamp and interlock.', p => { p[0].in = p[0].in.slice(0, 3); p[1].in = [p[1].in[0], p[1].in[1], p[1].in[3]]; }),
    timers: () => case_('timers', 'Fan run-on and tray counter', 'Start the motor 3 s after the switch. Run the cooling fan with the motor and 4 s longer. Light a lamp after 5 parts, with a reset button.', p => { p[2].out.t = 'TP'; p[2].c = 'Fan timer, 4 s'; p[4].out.r = ''; }),
    conveyor: () => case_('conveyor', 'Reject tall boxes, batch of five', 'Run the conveyor, push off tall boxes, count good boxes, and stop with a lamp after a batch of five.', p => { p[0].in.pop(); p[0].c = 'Conveyor start and stop'; p[1].out.pt = .1; }) };

  const rest = task => Object.fromEntries(Object.entries(task.inputs).map(([k, v]) => [k, v.kind === 'nc' || v.kind === 'trip']));
  class Rig { // one PLC connected to one machine
    constructor(task, prog, live) { this.task = task; this.plc = new LD.PLC(prog); this.inp = rest(task); this.state = task.plant ? task.plant.make(live) : {}; this.eyes = []; this.t = 0; if (task.plant) task.plant.step(this.state, {}, this.inp, 0); }
    step(dt) { this.plc.scan(this.inp, dt); if (this.task.plant) { const q = {}; Object.keys(this.task.outputs).forEach(k => { q[k] = this.plc.get(k); }); this.task.plant.step(this.state, q, this.inp, dt); } this.t += dt; this.eyes.forEach(f => f()); }
    run(sec) { for (let i = Math.round(sec / .05); i > 0; i--) this.step(.05); }
    set(k, v) { this.inp[k] = v; } get(k) { return this.plc.get(k); } watch(f) { this.eyes.push(f); }
    pulse(k) { const d = this.inp[k]; this.set(k, !d); this.run(.25); this.set(k, d); this.run(.25); }
    time(sec, names) { const c = Object.fromEntries(names.map(k => [k, 0])); for (let i = Math.round(sec / .05); i > 0; i--) { this.step(.05); names.forEach(k => { if (this.get(k)) c[k] += .05; }); } return c; }
  }
  const copy = v => JSON.parse(JSON.stringify(v));
  const accept = (task, prog) => task.tests.map(t => { let ok = false; try { ok = !!t.run(new Rig(task, copy(prog))); } catch (x) { ok = false; } return { name: t.name, ok }; });
  const api = { TASKS, REVIEW, Rig, accept, copy }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TASKS = api;
})(typeof self !== 'undefined' ? self : this);
