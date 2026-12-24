/* scenes.js - the animated machines. Each scene draws once and returns update(rig). */
(function () {
  'use strict';
  const { s } = UI, INK = '#211529', P = '#400063', Y = '#fec901', G = '#0a8f5b', GR = '#c9c0cf', LT = '#ece6f0';
  const R = (x, y, w, h, f, o) => s('rect', Object.assign({ x, y, width: w, height: h, fill: f }, o)), C = (x, y, r, f, o) => s('circle', Object.assign({ cx: x, cy: y, r, fill: f }, o)), L = (d, c, w, o) => s('path', Object.assign({ d, stroke: c || INK, 'stroke-width': w || 2, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, o));
  const T = (x, y, t, o) => s('text', Object.assign({ x, y, 'text-anchor': 'middle', fill: INK, 'font-size': 15, 'font-weight': 600 }, o), t);
  const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
  const svg = (w, h, label, ...k) => s('svg', { viewBox: `0 0 ${w} ${h}`, class: 'scene', role: 'img', 'aria-label': label }, k);
  const lamp = (x, y, r, col) => { const halo = C(x, y, r * 1.7, col, { opacity: 0 }), b = C(x, y, r, GR, { stroke: INK, 'stroke-width': 2 }); return { el: [halo, b], on: v => { set(b, { fill: v ? col : LT }); set(halo, { opacity: v ? .28 : 0 }); } }; };

  window.SCENES = {
    motor(host) {
      const k = ['K1', 'K2'].map((n, i) => { const b = R(30 + i * 110, 46, 88, 104, '#fff', { stroke: INK, 'stroke-width': 2, rx: 6 }), a = R(46 + i * 110, 72, 56, 24, GR, { rx: 3 }); return { n, b, a, el: [b, a, T(74 + i * 110, 138, n), T(74 + i * 110, 176, i ? 'Reverse' : 'Forward', { 'font-size': 14, 'font-weight': 500 })] }; });
      const rot = s('g', {}, C(410, 104, 30, '#fff', { stroke: INK, 'stroke-width': 3 }), L('M410 104 L410 78', P, 7), L('M410 104 L432 117', P, 7), L('M410 104 L388 117', P, 7)), H = lamp(560, 92, 22, '#d6382a'), dir = T(410, 196, 'Stopped');
      const fins = [...Array(8)].map((_, i) => L(`M${316 + i * 26} 48 V40`, INK, 5));
      host.append(svg(620, 220, 'Motor with two contactors', L('M74 46 V24 H290 V104 H300 M184 46 V24', GR, 5), k.map(q => q.el), R(300, 48, 220, 112, P, { rx: 14 }), fins, R(330, 160, 26, 12, INK), R(464, 160, 26, 12, INK), rot, H.el, T(560, 138, 'H1'), T(560, 158, 'Overload', { 'font-size': 14, 'font-weight': 500 }), dir));
      let a = 0; return (g, dt) => { const f = g.get('K1'), r = g.get('K2'); if (f !== r) a += (f ? 1 : -1) * dt * 400; rot.setAttribute('transform', `rotate(${a} 410 104)`); k.forEach(q => { const on = g.get(q.n); set(q.a, { y: on ? 84 : 72, fill: on ? G : GR }); set(q.b, { stroke: on ? G : INK, 'stroke-width': on ? 4 : 2 }); }); H.on(g.get('H1')); dir.textContent = f && r ? 'Phase short circuit!' : f ? 'Running forward' : r ? 'Running in reverse' : 'Stopped'; dir.setAttribute('fill', f && r ? '#b3261a' : INK); };
    },
    timers(host) {
      const gear = s('g', {}, C(110, 104, 38, P), [0, 60, 120].map(a => s('rect', { x: 102, y: 56, width: 16, height: 96, fill: P, transform: `rotate(${a} 110 104)` })), C(110, 104, 14, '#fff')), fan = s('g', {}, [0, 90, 180, 270].map(a => s('path', { d: 'M300 104 q-20 -30 0 -46 q22 14 0 46', fill: '#7a2bab', transform: `rotate(${a} 300 104)` })), C(300, 104, 8, INK)), H = lamp(556, 60, 20, G);
      const parts = [...Array(5)].map((_, i) => R(420 + (i % 5) * 34, 126, 28, 28, LT, { stroke: INK, 'stroke-width': 1.5, rx: 3 })), n = T(450, 66, '0', { 'font-size': 34, 'font-weight': 800 });
      host.append(svg(620, 220, 'Motor, fan and tray', gear, T(110, 192, 'Motor'), C(300, 104, 56, '#fff', { stroke: INK, 'stroke-width': 3 }), fan, T(300, 192, 'Cooling fan'), L('M408 160 H604', INK, 5), parts, n, T(506, 192, 'Tray: parts counted'), H.el));
      let a = 0, b = 0; return (g, dt) => { if (g.get('Motor')) a += dt * 200; if (g.get('Fan')) b += dt * 420; gear.setAttribute('transform', `rotate(${a} 110 104)`); fan.setAttribute('transform', `rotate(${b} 300 104)`); const f = Object.values(g.plc.fb).find(q => q.cv > 0), c = f ? f.cv : 0; n.textContent = c; parts.forEach((p, i) => set(p, { fill: i < c ? Y : LT })); H.on(g.get('Full')); };
    },
    conveyor(host) {
      const X = v => 40 + v * 5.4, boxes = s('g'), push = s('g', {}, R(X(52) - 5, -40, 10, 66, GR, { stroke: INK }), R(X(52) - 26, 26, 52, 10, P, { rx: 2 })), rol = [...Array(10)].map((_, i) => s('g', {}, C(54 + i * 56, 132, 13, '#fff', { stroke: INK, 'stroke-width': 3 }), L(`M${54 + i * 56} 132 v-10`, INK, 3))), eye = (x, y, t) => { const b = L(`M${X(x)} ${y + 10} V118`, '#d6382a', 2.5, { 'stroke-dasharray': '5 4' }), d = R(X(x) - 9, y - 8, 18, 18, INK, { rx: 3 }); return { b, d, el: [b, d, T(X(x), y - 14, t, { 'font-size': 14 })] }; };
      const c = eye(84, 46, 'Count'), H = lamp(600, 60, 14, G), n = T(374, 178, '', { 'text-anchor': 'start' }), n2 = T(374, 202, '', { 'text-anchor': 'start' }), tl = L(`M${X(50) - 48} 62 H${X(50) + 48}`, '#d6382a', 2.5, { 'stroke-dasharray': '5 4' }), td = [R(X(50) - 60, 54, 14, 16, INK, { rx: 3 }), R(X(50) + 46, 54, 14, 16, INK, { rx: 3 })];
      host.append(svg(640, 226, 'Conveyor with reject pusher and counting sensor', R(X(52) - 34, 146, 68, 62, LT, { stroke: INK, 'stroke-dasharray': '4 4' }), T(X(52), 200, 'Rejects', { 'font-size': 14 }), R(36, 118, 566, 28, '#574a61', { rx: 14 }), rol, boxes, tl, td, T(X(50) - 104, 66, 'Height', { 'font-size': 14 }), c.el, s('g', { transform: 'translate(0 0)' }, push), H.el, n, n2));
      let a = 0; return (g, dt) => {
        const q = g.state; if (g.get('Belt')) a += dt * 260; rol.forEach((r, i) => r.lastChild.setAttribute('transform', `rotate(${a} ${54 + i * 56} 132)`)); push.setAttribute('transform', `translate(0 ${q.push * 46})`); set(push, { opacity: 1 });
        UI.fill(boxes, q.boxes.map(b => { const h = b.tall ? 62 : 38; return s('g', { transform: `translate(${X(b.x)} ${b.y * 1.5})`, opacity: b.out ? .85 : 1 }, R(-19, 118 - h, 38, h, b.tall ? '#7a2bab' : Y, { stroke: INK, 'stroke-width': 2, rx: 2 }), L(`M-19 ${118 - h + 11} H19`, INK, 1.5)); }));
        [[c.d, 'CountEye'], [td[0], 'TallEye'], [td[1], 'TallEye']].forEach(([e, k]) => e.setAttribute('fill', g.inp[k] ? G : INK)); H.on(g.get('Done')); n.textContent = `Good boxes at exit: ${q.good}`; n2.textContent = `Tall boxes rejected: ${q.rejected}` + (q.missed ? `, missed: ${q.missed}` : ''); };
    },
    // AI inspection station. Part pictures are the images that the vision model really judged.
    vision(host) {
      const X = v => 30 + v * 5.6, parts = s('g'), rol = [...Array(10)].map((_, i) => s('g', {}, C(48 + i * 58, 152, 12, '#fff', { stroke: INK, 'stroke-width': 3 }), L(`M${48 + i * 58} 152 v-9`, INK, 3))), pusher = (x, t, c) => { const g = s('g', {}, R(X(x) - 5, -22, 10, 62, GR, { stroke: INK }), R(X(x) - 26, 40, 52, 10, c, { rx: 2 })); return { g, el: [g, R(X(x) - 30, 166, 60, 44, LT, { stroke: INK, 'stroke-dasharray': '4 4' }), T(X(x), 226, t, { 'font-size': 14 })] }; };
      const A = pusher(48, 'Reject', '#c7281b'), B = pusher(68, 'Review', P), cam = s('g', {}, R(X(22) - 20, 14, 40, 26, INK, { rx: 4 }), C(X(22), 44, 8, '#7a2bab', { stroke: INK, 'stroke-width': 2 })), beam = s('path', { d: `M${X(22)} 48 L${X(22) - 26} 138 H${X(22) + 26} Z`, fill: Y, opacity: 0 }), scr = R(228, 10, 0, 0, INK), pic = s('image', { x: 14, y: 14, width: 62, height: 62 }), box = R(12, 12, 66, 66, LT, { stroke: INK, 'stroke-width': 2, rx: 4 }), t1 = T(45, 98, '', { 'font-size': 14 }), t2 = T(45, 116, '', { 'font-size': 14, 'font-weight': 500 }), H = lamp(604, 30, 13, '#d6382a'), n = T(604, 62, 'Alarm', { 'font-size': 14 });
      host.append(svg(640, 240, 'Conveyor with camera, reject pusher and manual review pusher', scr, box, pic, t1, t2, A.el, B.el, beam, cam, R(28, 140, 584, 24, '#574a61', { rx: 12 }), rol, parts, H.el, n)); let a = 0;
      return (g, dt) => {
        const q = g.state; if (g.get('Belt')) a += dt * 260; rol.forEach((r, i) => r.lastChild.setAttribute('transform', `rotate(${a} ${48 + i * 58} 152)`)); A.g.setAttribute('transform', `translate(0 ${q.rej * 56})`); B.g.setAttribute('transform', `translate(0 ${q.rev * 56})`); beam.setAttribute('opacity', g.get('Trigger') ? .7 : 0); H.on(g.get('Alarm'));
        UI.fill(parts, q.parts.map(p => s('g', { transform: `translate(${X(p.x) - 19} ${102 + p.y * 1.6})` }, R(-2, -2, 42, 42, p.lane === 'reject' ? '#c7281b' : p.lane === 'review' ? P : INK, { rx: 3 }), p.img ? s('image', { href: p.img, width: 38, height: 38 }) : R(0, 0, 38, 38, p.bad ? '#8d8296' : Y))));
        if (q.now) { if (q.now.img) pic.setAttribute('href', q.now.img); t1.textContent = (q.now.label || (q.bad ? 'Defect' : 'Good')) + ' ' + Math.round(q.now.conf * 100) + '%'; t2.textContent = !q.done ? 'last result' : q.sure ? 'sure' : 'not sure'; } else t1.textContent = q.offline ? 'AI offline' : 'waiting'; };
    }
  };
})();
