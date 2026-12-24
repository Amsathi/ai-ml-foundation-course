/* plc-bench.js - PLC experiments: machine, ladder editor with online monitoring, signal chart, acceptance tests. */
(function () {
  'use strict';
  const { h, s, fill } = UI, ON = '#0a8f5b', OFF = '#6d6076', W = 88, H = 62;
  const line = (d, c) => s('path', { d, fill: 'none', stroke: c || OFF, 'stroke-width': 2 });
  const size = l => l.reduce((a, n) => { if (n.or) { const b = n.or.map(size); return { w: a.w + Math.max(...b.map(q => q.w)) + 24, h: Math.max(a.h, b.reduce((t, q) => t + q.h, 0)) }; } return { w: a.w + W, h: Math.max(a.h, H) }; }, { w: l.length ? 0 : W, h: H });

  // Draws one rung. live: list of functions that repaint the power flow.
  function rungSVG(r, pick, sel) {
    const live = [], g = [], z = size(r.in), wide = Math.max(z.w + 150, 330), hot = (e, f) => { live.push(p => { const v = f(p); e.setAttribute('stroke', v ? ON : OFF); e.setAttribute('stroke-width', v ? 4 : 2); }); return e; };
    const txt = (x, y, t, o) => s('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, 'font-family': 'Red Hat Text, Arial, sans-serif', fill: '#211529' }, o), t);
    const tap = (x, y, w, ht, ref, name) => { const e = s('rect', { x, y, width: w, height: ht, rx: 6, fill: ref === sel ? '#fec901' : '#fff', 'fill-opacity': ref === sel ? .35 : 0, stroke: ref === sel ? '#400063' : 'none', 'stroke-width': 1.5 }); if (pick) { e.setAttribute('class', 'tap'); e.setAttribute('tabindex', 0); e.setAttribute('role', 'button'); e.setAttribute('aria-label', name); e.addEventListener('click', () => pick(ref)); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); pick(ref); } }); } return e; };
    function series(l, x, y, pin) { // y = height of the wire; returns {x, out}
      l.forEach(n => {
        const out = p => p.flow.get(n), inn = pin;
        if (n.or) {
          const wd = Math.max(...n.or.map(b => size(b).w)), x2 = x + wd + 24; let yy = y, top = y;
          n.or.forEach((b, i) => { if (i) { g.push(hot(line(`M${x + 8} ${top} V${yy}`), inn), hot(line(`M${x2 - 8} ${top} V${yy}`), out)); } g.push(hot(line(`M${i ? x + 8 : x} ${yy} H${x + 12}`), inn)); const e = series(b, x + 12, yy, inn); g.push(hot(line(`M${e.x} ${yy} H${i ? x2 - 8 : x2}`), e.out)); yy += size(b).h; }); x = x2;
        } else {
          const m = x + W / 2, k = { CMP: 1 }[n.t]; g.push(tap(x + 3, y - 32, W - 6, H - 6, n, `Contact ${n.v || 'empty'}`), hot(line(`M${x} ${y} H${m - (k ? 34 : 9)}`), inn), hot(line(`M${m + (k ? 34 : 9)} ${y} H${x + W}`), out));
          if (k) g.push(hot(s('rect', { x: m - 34, y: y - 13, width: 68, height: 26, fill: '#fff', stroke: OFF }), out), txt(m, y + 5, `${n.op} ${n.k}`)); else { g.push(hot(line(`M${m - 9} ${y - 12} V${y + 12} M${m + 9} ${y - 12} V${y + 12}` + (n.t === 'NC' ? ` M${m - 13} ${y + 12} L${m + 13} ${y - 12}` : '')), out)); if (n.t === 'P') g.push(txt(m, y + 5, 'P', { 'font-size': 13 })); }
          g.push(txt(m, y - 17, n.v || '?', n.v ? {} : { fill: '#b3261a', 'font-size': 18 }));
        }
        pin = out; x += n.or ? 0 : W;
      }); return { x, out: pin };
    }
    const y = 40, e = series(r.in, 14, y, () => true), O = r.out, cx = wide - 64, on = p => p.flow.get(r); if (!r.in.length) g.push(line(`M14 ${y} h20`, '#b3261a'));
    g.push(hot(line(`M${r.in.length ? e.x : 60} ${y} H${cx - (O.t.length < 3 || O.t === 'COIL' ? 17 : 46)}`), on));
    g.push(tap(cx - 52, y - 32, 104, O.t.length < 3 || O.t === 'COIL' ? 58 : 84, r, 'Output ' + O.v));
    if (O.t.length < 3 || O.t === 'COIL') { g.push(hot(line(`M${cx - 13} ${y - 13} Q${cx - 23} ${y} ${cx - 13} ${y + 13} M${cx + 13} ${y - 13} Q${cx + 23} ${y} ${cx + 13} ${y + 13}`), on), hot(line(`M${cx + 18} ${y} H${wide - 14}`), on), txt(cx, y - 17, O.v || '?')); if (O.t !== 'COIL') g.push(txt(cx, y + 5, O.t)); }
    else { const t = txt(cx, y + 38, ''); g.push(hot(s('rect', { x: cx - 46, y: y - 14, width: 92, height: 58, fill: '#fff', stroke: OFF }), on), txt(cx, y - 18, O.v), txt(cx, y + 4, O.t, { 'font-weight': 700 }), txt(cx, y + 21, O.t === 'CTU' ? `PV ${O.pv}` : `PT ${O.pt} s`, { 'font-size': 13 }), t); live.push(p => { const f = p.fb[O.v]; t.textContent = !f ? '' : O.t === 'CTU' ? `CV ${f.cv}` : `ET ${f.et.toFixed(1)} s`; }); }
    const ht = Math.max(z.h, O.t.length < 3 || O.t === 'COIL' ? H : 90) + 14; g.push(line(`M14 6 V${ht - 4}`, '#211529'), line(`M${wide - 14} 6 V${ht - 4}`, '#211529'));
    return { el: s('svg', { width: wide, height: ht, viewBox: `0 0 ${wide} ${ht}`, class: 'rung' }, g), live, w: wide, h: ht };
  }
  // The whole program as a picture for the report.
  function picture(prog) {
    const parts = prog.map(r => rungSVG(r)), w = Math.max(400, ...parts.map(p => p.w)) + 10, all = s('svg', { xmlns: 'http://www.w3.org/2000/svg', width: w }); let y = 4;
    parts.forEach((p, i) => { all.append(s('text', { x: 14, y: y + 14, 'font-size': 14, 'font-family': 'Arial, sans-serif', fill: '#400063', 'font-weight': 700 }, `${i + 1}. ${prog[i].c || ''}`)); p.el.setAttribute('y', y + 18); all.append(p.el); y += p.h + 24; });
    all.setAttribute('height', y); all.setAttribute('viewBox', `0 0 ${w} ${y}`);
    return new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), k = Math.min(1.5, 2600 / y); c.width = w * k; c.height = y * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok(c); }; im.onerror = () => ok(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(all)); });
  }
  UI.ladder = { rungSVG, picture };

  const { copy } = TASKS;
  function bench(key, extra) {
    return (host, work) => {
      const task = TASKS.TASKS[key], saved = work.get() || {}; let prog = saved.prog || copy(task.start), helped = !!saved.helped, undo = [], sel = null, rig, live = [], running = true, results = null, raf = 0, last = 0, acc = 0, trace = [], tick = 0;
      const IO = Object.assign({}, task.inputs, task.outputs), isIn = k => k in task.inputs;
      const stage = h('div', { class: 'machine' }), ctl = h('div', { class: 'row panel' }), ioBox = h('div', { class: 'scroll' }), lad = h('div', { class: 'ladder' }), warn = h('div'), res = h('div', { 'aria-live': 'polite' }), st = h('pre', { class: 'stcode' }), tr = h('canvas', { class: 'trace', role: 'img', 'aria-label': 'Signal chart of the last 20 seconds' });
      const acts = {}, update = VIEW3D(stage, key, { flat: SCENES[key], acts });
      const power = () => { rig = new TASKS.Rig(task, prog); Object.entries(sw).forEach(([k, v]) => { rig.inp[k] = v; }); trace = []; tick = 0; };
      // ----- operator panel -----
      const sw = {}; Object.entries(task.inputs).forEach(([k, d]) => { if (d.kind !== 'auto') sw[k] = d.kind === 'nc' || d.kind === 'trip'; });
      Object.entries(task.inputs).forEach(([k, d]) => {
        if (d.kind === 'auto') return; const rest = sw[k], put = v => { sw[k] = v; rig.inp[k] = v; };
        if (d.kind === 'switch' || d.kind === 'trip') { const b = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => { put(!sw[k]); const on = sw[k] !== rest; b.setAttribute('aria-pressed', String(on)); b.textContent = d.kind === 'trip' ? (on ? 'Reset overload' : 'Trip overload') : `${k}: ${on ? 'on' : 'off'}`; } }, d.kind === 'trip' ? 'Trip overload' : `${k}: off`); ctl.append(b); acts[k] = { down: () => b.click() }; return; }
        let t0 = 0, down = false; const press = () => { if (down) return; down = true; t0 = performance.now(); put(!rest); b.classList.add('down'); }, up = () => { if (!down) return; down = false; const w = Math.max(0, 160 - (performance.now() - t0)); setTimeout(() => { if (!down) { put(rest); b.classList.remove('down'); } }, w); };
        const b = h('button', { type: 'button', class: 'btn push' + (d.kind === 'nc' ? ' stop' : ''), onpointerdown: press, onpointerup: up, onpointercancel: up, onpointerleave: up, oncontextmenu: ev => ev.preventDefault(), onkeydown: ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); press(); } }, onkeyup: up, onblur: up }, d.label.replace(/ \(.*/, '')); ctl.append(b); acts[k] = { down: press, up };
      });
      const run = UI.btn('Stop PLC', () => { running = !running; run.textContent = running ? 'Stop PLC' : 'Run PLC'; if (running) power(); else { rig.plc.v = {}; rig.plc.fb = {}; rig.plc.flow.clear(); paint(0); } }), restart = UI.btn('Restart machine', () => { power(); });
      // ----- I/O list -----
      const dots = {}; ioBox.append(h('table', {}, h('thead', {}, h('tr', {}, ['Address', 'Name', 'Signal', 'State'].map(t => h('th', { scope: 'col' }, t)))), h('tbody', {}, Object.entries(IO).map(([k, d]) => h('tr', {}, h('td', {}, d.addr), h('td', {}, h('b', {}, k)), h('td', {}, d.label), dots[k] = h('td', { class: 'bit' }, '0'))))));
      // ----- editor -----
      const names = () => { const f = prog.map(r => r.out).filter(q => ['TON', 'TOF', 'TP', 'CTU'].includes(q.t)); return { bits: [['', 'Choose'], ...Object.entries(IO).map(([k, d]) => [k, `${k}: ${d.label}`]), ...task.mem.map(m => [m, `${m}: memory`]), ...f.map(q => [q.v + '.Q', `${q.v}.Q: ${q.t === 'CTU' ? 'count reached' : 'timer output'}`])], nums: [['', 'Choose'], ...f.map(q => (q.t === 'CTU' ? [q.v + '.CV', q.v + '.CV: count'] : [q.v + '.ET', q.v + '.ET: elapsed time in s']))], fb: f }; };
      const change = f => { undo.push(JSON.stringify(prog)); undo = undo.slice(-40); f(); results = null; keep(); power(); draw(); };
      const keep = () => work.set({ prog, helped });
      const find = (l, n, up) => { for (const x of l) { if (x === n) return { l, i: l.indexOf(x), up }; if (x.or) for (const b of x.or) { const q = find(b, n, { g: x, b, l, i: l.indexOf(x) }); if (q) return q; } } return null; };
      const tidy = l => { for (let i = l.length - 1; i >= 0; i--) if (l[i].or) { l[i].or = l[i].or.filter(b => { tidy(b); return b.length; }); if (l[i].or.length === 1) l.splice(i, 1, ...l[i].or[0]); else if (!l[i].or.length) l.splice(i, 1); } };
      const sub = (id, label, list, val, on) => UI.select({ id, label, options: list, value: val, on: v => change(() => on(v)) }).el, num = (id, label, val, min, step, on) => { const i = h('input', { id, type: 'number', min, step, onchange: () => { const v = Math.max(min, +i.value || min); change(() => on(v)); } }); i.value = val; return h('div', { class: 'field' }, h('label', { for: id }, label), i); };
      function editNode(r, n) {
        const at = find(r.in, n), N = names(), add = d => change(() => { const e = { t: 'NO', v: '' }; at.l.splice(at.i + d, 0, e); sel = e; });
        return [h('div', { class: 'two tight' }, sub('ed-t', 'Contact type', [['NO', 'Normally open (NO)'], ['NC', 'Normally closed (NC)'], ['P', 'Rising edge (P)'], ['CMP', 'Compare']], n.t, v => { const was = n.t; n.t = v; if (v === 'CMP') { n.v = (N.nums[1] || [''])[0]; n.op = '>='; n.k = 0; } else if (was === 'CMP') { n.v = ''; delete n.op; delete n.k; } }), sub('ed-v', 'Variable', n.t === 'CMP' ? N.nums : N.bits, n.v, v => { n.v = v; }),
          n.t === 'CMP' && sub('ed-o', 'Compare', ['>=', '<', '>', '<=', '=', '<>'].map(v => [v, v]), n.op, v => { n.op = v; }), n.t === 'CMP' && num('ed-k', 'Value', n.k, 0, .5, v => { n.k = v; })),
        h('div', { class: 'row' }, UI.btn('Add before', () => add(0)), UI.btn('Add after', () => add(1)), UI.btn('Add parallel branch', () => change(() => { const e = { t: 'NO', v: '' }; if (at.up) at.up.g.or.push([e]); else at.l[at.i] = { or: [[n], [e]] }; sel = e; })), UI.btn('Branch around whole rung', () => change(() => { const e = { t: 'NO', v: '' }; if (r.in.length === 1 && r.in[0].or) r.in[0].or.push([e]); else r.in = [{ or: [r.in.slice(), [e]] }]; sel = e; })), UI.btn('Delete contact', () => change(() => { at.l.splice(at.i, 1); tidy(r.in); sel = null; })))];
      }
      function editOut(r) {
        const o = r.out, N = names(), fb = t => ['TON', 'TOF', 'TP', 'CTU'].includes(t), free = p => { let i = 1; while (N.fb.some(q => q !== o && q.v === p + i)) i++; return p + i; }, coils = [['', 'Choose'], ...Object.entries(task.outputs).map(([k, d]) => [k, `${k}: ${d.label}`]), ...task.mem.map(m => [m, `${m}: memory`])];
        return [h('div', { class: 'two tight' }, sub('ed-t', 'Output type', [['COIL', 'Coil'], ['S', 'Set coil (S)'], ['R', 'Reset coil (R)'], ['TON', 'On-delay timer (TON)'], ['TOF', 'Off-delay timer (TOF)'], ['TP', 'Pulse timer (TP)'], ['CTU', 'Up counter (CTU)']], o.t, v => { if (fb(v)) { if (!fb(o.t) || (v === 'CTU') !== (o.t === 'CTU')) o.v = free(v === 'CTU' ? 'C' : 'T'); if (v === 'CTU') { o.pv = o.pv || 5; o.r = o.r || ''; } else o.pt = o.pt || 1; } else if (fb(o.t)) o.v = ''; o.t = v; }),
          fb(o.t) ? h('div', { class: 'field' }, h('span', { class: 'label' }, 'Name'), h('b', {}, o.v)) : sub('ed-v', 'Variable', coils, o.v, v => { o.v = v; }), ['TON', 'TOF', 'TP'].includes(o.t) && num('ed-k', 'Preset time PT (s)', o.pt, .1, .1, v => { o.pt = v; }), o.t === 'CTU' && num('ed-k', 'Preset count PV', o.pv, 1, 1, v => { o.pv = Math.round(v); }), o.t === 'CTU' && sub('ed-r', 'Reset by', N.bits, o.r || '', v => { o.r = v; })), 
        h('div', { class: 'row' }, UI.btn('Add contact', () => change(() => { const e = { t: 'NO', v: '' }; r.in.push(e); sel = e; })), UI.btn('Move rung up', () => change(() => { const i = prog.indexOf(r); prog.splice(i, 1); prog.splice(i - 1, 0, r); }), '', { disabled: prog.indexOf(r) === 0 }), UI.btn('Delete rung', () => change(() => { prog.splice(prog.indexOf(r), 1); sel = null; })))];
      }
      function draw() {
        live = []; fill(lad, prog.map((r, i) => {
          const q = rungSVG(r, n => { sel = sel === n ? null : n; draw(); }, sel); live.push(...q.live); const mine = sel === r || (sel && find(r.in, sel));
          const c = h('input', { type: 'text', 'aria-label': `Comment of rung ${i + 1}`, maxlength: 80, onchange: () => { r.c = c.value; keep(); } }); c.value = r.c || '';
          return h('div', { class: 'rungbox' }, h('div', { class: 'rhead' }, h('b', {}, i + 1), c), h('div', { class: 'scroll' }, q.el), mine && h('div', { class: 'edit' }, sel === r ? editOut(r) : editNode(r, sel)));
        }), h('div', { class: 'row' }, UI.btn('Add rung', () => change(() => { const e = { t: 'NO', v: '' }; prog.push({ c: '', in: [e], out: { t: 'COIL', v: '' } }); sel = e; }), 'main'), UI.btn('Undo', () => { prog = JSON.parse(undo.pop()); sel = null; results = null; keep(); power(); draw(); }, '', { disabled: !undo.length }), UI.btn('Starter program', async () => { if (await UI.confirm('Replace your program with the starter program?', 'Replace')) change(() => { prog = copy(task.start); sel = null; }); }), UI.btn('Worked solution', async () => { if (await UI.confirm('Show the worked solution? It replaces your program, and your record will say so. Undo brings your program back.', 'Show solution')) change(() => { prog = copy(task.solution); helped = true; sel = null; }); })));
        const w = LD.check(prog); fill(warn, w.length ? h('div', { class: 'warn' }, h('b', {}, 'Check your program'), h('ul', {}, w.slice(0, 5).map(t => h('li', {}, t)))) : null); st.textContent = LD.toST(prog); showResults(); paint(0);
      }
      function test() { results = TASKS.accept(task, prog); showResults(); }
      function showResults() { fill(res, results ? [h('p', { class: results.every(r => r.ok) ? 'good' : 'warn' }, results.every(r => r.ok) ? `All ${results.length} tests passed. The machine is ready for handover.` : `${results.filter(r => r.ok).length} of ${results.length} tests passed.`), h('ul', { class: 'tests' }, results.map(r => h('li', { class: r.ok ? 'ok' : 'no' }, h('b', {}, r.ok ? 'Pass' : 'Fail'), ' ', r.name)))] : h('p', { class: 'hint' }, 'The tests operate the machine with your program and check each requirement. Not run yet.')); }
      // ----- signal chart -----
      const keys = Object.keys(IO);
      function chart() {
        const w = tr.clientWidth; if (!w) return; const d = window.devicePixelRatio || 1, rh = 24, ht = keys.length * rh + 24, x0 = 74; if (tr.width !== Math.round(w * d)) tr.width = Math.round(w * d); if (tr.height !== Math.round(ht * d)) { tr.height = Math.round(ht * d); tr.style.height = ht + 'px'; }
        const g = tr.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, w, ht); g.font = '600 13px "Red Hat Text", sans-serif'; const N = 200, dx = (w - x0 - 6) / N;
        g.strokeStyle = '#e6deeb'; g.lineWidth = 1; for (let i = 0; i <= 4; i++) { const x = x0 + i * 50 * dx; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ht - 20); g.stroke(); g.fillStyle = '#574a61'; g.textAlign = i === 4 ? 'right' : 'center'; g.fillText(i === 4 ? 'now' : `−${20 - i * 5} s`, i === 4 ? w - 4 : x, ht - 5); }
        keys.forEach((k, r) => { const y = r * rh + 19; g.fillStyle = '#211529'; g.textAlign = 'left'; g.fillText(k, 2, y - 3); g.strokeStyle = isIn(k) ? '#7a2bab' : '#c26a00'; g.lineWidth = 2; g.beginPath(); trace.forEach((v, i) => { const x = x0 + (N - trace.length + i) * dx, yy = y - (v[r] ? 13 : 0); i ? g.lineTo(x, yy) : g.moveTo(x, yy); g.lineTo(x + dx, yy); }); g.stroke(); });
      }
      function paint(dt) { live.forEach(f => f(rig.plc)); keys.forEach(k => { const v = isIn(k) ? rig.inp[k] : rig.get(k); dots[k].textContent = v ? '1' : '0'; dots[k].classList.toggle('on', !!v); }); update(rig, dt); }
      function loop(t) {
        raf = requestAnimationFrame(loop); const dt = Math.min(.25, (t - (last || t)) / 1000); last = t; if (!running) return; acc += dt;
        while (acc >= .05) { rig.step(.05); acc -= .05; if (++tick % 2 === 0) { trace.push(keys.map(k => (isIn(k) ? rig.inp[k] : rig.get(k)) ? 1 : 0)); if (trace.length > 200) trace.shift(); } } paint(dt); if (tick % 2 === 0) chart();
      }
      power();
      host.append(UI.badge('real', 'Your ladder program is really scanned by a PLC engine in your browser, 20 times a second. The machine is a simulation.'),
        h('div', { class: 'bench plc' }, h('div', { class: 'stage' }, stage, ctl, h('div', { class: 'row' }, run, restart), h('details', { open: innerWidth > 820 }, h('summary', {}, 'Input and output list'), ioBox), extra && extra()),
          h('div', { class: 'stage' }, h('h3', {}, 'Ladder program'), h('p', { class: 'hint' }, 'Green shows power flow. Tap a contact or an output to change it.'), warn, lad, h('details', {}, h('summary', {}, 'Same program in Structured Text'), st))),
        h('section', { class: 'part' }, h('h3', {}, 'Signal chart'), tr), h('section', { class: 'part' }, h('h3', {}, 'Acceptance tests'), h('div', { class: 'row' }, UI.btn('Run acceptance tests', test, 'main')), res));
      draw(); raf = requestAnimationFrame(loop);
      return {
        ownReset: true, missing: 'Run the acceptance tests first, then record.', destroy() { cancelAnimationFrame(raf); update.stop(); },
        observe: () => results && { canvas: picture(prog), row: { Program: `${prog.length} rungs`, 'Acceptance tests': `${results.filter(r => r.ok).length} of ${results.length} passed`, 'Not passed': results.filter(r => !r.ok).map(r => r.name).join('; ') || 'none', 'Worked solution opened': helped ? 'yes' : 'no' } }
      };
    };
  }
  function force() { // cylinder force calculator
    const out = h('p', { class: 'answer' }), go = () => { const F = d => p.value * .1 * Math.PI * d * d / 4, r = { 20: 8, 25: 10, 32: 12, 40: 16, 50: 20, 63: 20, 80: 25 }[b.value]; out.textContent = `Extend: ${Math.round(F(+b.value))} N. Retract with a ${r} mm rod: ${Math.round(F(+b.value) - F(r))} N.`; };
    const b = UI.select({ id: 'x8b', label: 'Piston diameter (mm)', value: '50', options: [20, 25, 32, 40, 50, 63, 80].map(v => [v, v]), on: go }), p = UI.slider({ id: 'x8p', label: 'Pressure', min: 2, max: 10, step: .5, value: 6, fmt: v => v + ' bar', on: go }); go();
    return h('details', { open: innerWidth > 820 }, h('summary', {}, 'Cylinder force calculator'), b.el, p.el, out, h('p', { class: 'hint' }, 'Theoretical force without friction. Plan with about 10 to 15% less.'));
  }
  Object.assign(SIMS, { 'plc-gates': bench('gates'), 'plc-motor': bench('motor'), 'plc-timers': bench('timers'), 'plc-traffic': bench('traffic'), 'plc-conveyor': bench('conveyor'), 'plc-pneumatic': bench('pneumatic', force) });
})();
