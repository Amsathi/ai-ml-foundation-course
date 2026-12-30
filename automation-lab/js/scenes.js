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
    gates(host) {
      const sw = ['A', 'B'].map((n, i) => { const k = L('', INK, 9); return { n, k, el: [R(40 + i * 110, 60, 80, 110, '#fff', { stroke: INK, 'stroke-width': 2, rx: 8 }), C(80 + i * 110, 115, 24, P), k, T(80 + i * 110, 196, 'Switch ' + n)], x: 80 + i * 110 }; });
      const H = [['H1', 'AND'], ['H2', 'OR'], ['H3', 'NOT A'], ['H4', 'XOR']].map(([v, t], i) => { const x = 316 + i * 84, l = lamp(x, 112, 22, Y); return { v, l, el: [l.el, T(x, 166, v), T(x, 188, t, { 'font-size': 14, 'font-weight': 500 })] }; });
      host.append(svg(620, 230, 'Switch and lamp panel', R(10, 20, 600, 196, '#f5effa', { rx: 12 }), sw.map(q => q.el), H.map(q => q.el)));
      return g => { sw.forEach(q => { const on = g.inp[q.n], a = on ? .7 : -.7; q.k.setAttribute('d', `M${q.x} 115 l${Math.sin(a) * 22} ${-Math.cos(a) * 22}`); q.k.setAttribute('stroke', on ? Y : '#fff'); }); H.forEach(q => q.l.on(g.get(q.v))); };
    },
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
    traffic(host) {
      const head = (x, y, v, t) => { const l = v.map(([k, c], i) => { const q = lamp(x + 26, y + 26 + i * 40, 15, c); return { k, q }; }); return { l, el: [R(x, y, 52, 132, INK, { rx: 10 }), l.map(q => q.q.el), T(x + 26, y + 152, t)] }; };
      const N = head(28, 20, [['NR', '#e2382a'], ['NY', Y], ['NG', '#12b76a']], 'N-S'), E = head(540, 20, [['ER', '#e2382a'], ['EY', Y], ['EG', '#12b76a']], 'E-W'), ns = s('g', {}, R(286, 0, 22, 34, P, { rx: 5 }), R(290, 20, 14, 8, '#fff')), ew = s('g', {}, R(0, 122, 34, 22, Y, { rx: 5, stroke: INK }), R(22, 126, 6, 14, '#fff'));
      const road = s('svg', { x: 110, y: 8, width: 400, height: 204, viewBox: '110 8 400 204' }, R(110, 8, 400, 204, '#e4ddd2'), R(270, 8, 80, 204, '#6b6272'), R(110, 70, 400, 80, '#6b6272'), L('M310 8 V64 M310 156 V212 M110 110 H264 M356 110 H510', '#fff', 2, { 'stroke-dasharray': '12 10' }), L('M274 66 H306 M314 154 H346 M266 114 V146 M354 74 V106', '#fff', 5), ns, ew);
      host.append(svg(620, 220, 'Road junction', road, N.el, E.el)); let y = -40, x = 80;
      return (g, dt) => { [N, E].forEach(q => q.l.forEach(l => l.q.on(g.get(l.k)))); if (g.get('NG') || g.get('NY') && y > 20 || y > 26 || y < 14) y += dt * 90; if (y > 230) y = -40; if (g.get('EG') || g.get('EY') && x > 222 || x > 230 || x < 218) x += dt * 100; if (x > 520) x = 60; ns.setAttribute('transform', `translate(-6 ${y})`); ew.setAttribute('transform', `translate(${x} -2)`); };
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
    pneumatic(host) {
      const cyl = (x, y, n, t) => { const rod = R(0, -5, 110, 10, '#8d8296', { stroke: INK }), pis = R(-8, -21, 10, 42, P), g = s('g', {}, rod, pis, R(104, -16, 12, 32, Y, { stroke: INK, 'stroke-width': 2 })), air = R(x, y - 21, 0, 42, '#d8c2ea'), sw = [0, 1].map(i => R(x + 10 + i * 96, y - 40, 14, 12, LT, { stroke: INK, 'stroke-width': 1.5 })); return { sw, el: [air, R(x, y - 24, 130, 48, 'none', { stroke: INK, 'stroke-width': 3 }), g, sw, T(x + 17, y - 48, n + '0', { 'font-size': 14 }), T(x + 113, y - 48, n + '1', { 'font-size': 14 }), T(x + 65, y - 66, t)], go: v => { g.setAttribute('transform', `translate(${x + 14 + v * 104} ${y})`); air.setAttribute('width', 6 + v * 104); } }; };
      const A = cyl(30, 84, 'a', 'Cylinder A (clamp)'), B = cyl(340, 84, 'b', 'Cylinder B (stamp)');
      const valve = (x, l, r) => { const g = s('g', {}, R(0, 0, 44, 34, '#fff', { stroke: INK, 'stroke-width': 2 }), R(44, 0, 44, 34, '#fff', { stroke: INK, 'stroke-width': 2 }), L('M12 30 V6 m-4 6 l4 -6 l4 6 M32 6 V28 m-4 -6 l4 6 l4 -6', INK, 2), L('M56 30 L76 6 M56 6 L76 28', INK, 2)), cl = R(x - 30, 170, 24, 26, LT, { stroke: INK, 'stroke-width': 2 }), cr = R(x + 104, 170, 24, 26, LT, { stroke: INK, 'stroke-width': 2 }); return { el: [g, cl, cr, T(x - 18, 214, l, { 'font-size': 14 }), T(x + 116, 214, r, { 'font-size': 14 })], go: (v, a, b) => { g.setAttribute('transform', `translate(${x + (v ? 10 : 0)} 166)`); cl.setAttribute('fill', a ? Y : LT); cr.setAttribute('fill', b ? Y : LT); } }; };
      const V = valve(60, 'Y1', 'Y2'), W = valve(370, 'Y3', 'Y4'); host.append(svg(640, 226, 'Two cylinders with double-solenoid valves', A.el, B.el, L('M64 166 V112 M132 166 V112 M374 166 V112 M442 166 V112', '#8d8296', 3), V.el, W.el));
      return g => { const q = g.state; A.go(q.a); B.go(q.b); V.go(q.va, g.get('Y1'), g.get('Y2')); W.go(q.vb, g.get('Y3'), g.get('Y4')); [[A, 'a'], [B, 'b']].forEach(([c, n]) => c.sw.forEach((e, i) => e.setAttribute('fill', g.inp[n + i] ? G : LT))); };
    }
  };
})();
