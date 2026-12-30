/* ui.js - small helpers for building the page and drawing plots.
   All text is inserted as text, never as HTML, so edited content cannot inject code. */
(function () {
  'use strict';
  const UI = {};
  const SVGNS = 'http://www.w3.org/2000/svg';

  function build(el, attrs, kids) {
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value' && 'value' in el) el.value = v;
      else if (k === 'checked') el.checked = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(3).forEach(c => { if (c != null && c !== false) el.append(c.nodeType ? c : String(c)); });
    return el;
  }
  const h = UI.h = (tag, attrs, ...kids) => build(document.createElement(tag), attrs, kids);
  const s = UI.s = (tag, attrs, ...kids) => build(document.createElementNS(SVGNS, tag), attrs, kids);
  UI.fill = (el, ...kids) => { el.replaceChildren(); return build(el, {}, kids); };

  // ---------- controls ----------
  UI.btn = (label, onclick, kind, extra) => h('button', Object.assign({ type: 'button', class: 'btn ' + (kind || ''), onclick }, extra), label);
  UI.slider = o => {
    const f = o.fmt || (v => v), out = h('output', { for: o.id }, f(o.value));
    const i = h('input', { type: 'range', id: o.id, min: o.min, max: o.max, step: o.step, oninput: () => { out.textContent = f(+i.value); o.on && o.on(+i.value); } });
    i.value = o.value;
    const el = h('div', { class: 'field' }, UI.about(h('label', { for: o.id }, o.label, ' ', out), o.label, o.about), i, o.note);
    return { el, input: i, get value() { return +i.value; }, set(v) { i.value = v; out.textContent = f(v); }, range(a, b, st) { i.min = a; i.max = b; i.step = st; } };
  };
  UI.select = o => {
    const i = h('select', { id: o.id, onchange: () => o.on && o.on(i.value) }, o.options.map(([v, t]) => h('option', { value: v }, t)));
    if (o.value != null) i.value = o.value;
    return { el: h('div', { class: 'field' }, UI.about(h('label', { for: o.id }, o.label), o.label, o.about), i, o.note), input: i, get value() { return i.value; } };
  };
  UI.seg = o => { // segmented choice
    const el = h('div', { class: 'seg', role: 'group', 'aria-label': o.label }); let value = o.value;
    const draw = () => UI.fill(el, o.options.map(([v, t, off]) => h('button', { type: 'button', 'aria-pressed': String(v === value), disabled: off, onclick: () => { value = v; draw(); o.on(v); } }, t)));
    draw();
    return { el, get value() { return value; }, set(v) { value = v; draw(); }, options(x) { o.options = x; draw(); } };
  };
  UI.stats = rows => h('dl', { class: 'stats' }, rows.map(([k, v, note]) => h('div', {}, h('dt', {}, k), h('dd', {}, v), note && h('small', {}, note))));
  UI.tip = (label, text) => { // a label that explains itself on hover, tap or keyboard focus
    const t = h('span', { class: 'tiptext', role: 'tooltip', id: 'tip' + (++tips) }, text);
    return [h('button', { type: 'button', class: 'tip', 'aria-describedby': t.id, onclick: e => e.currentTarget.focus(), onkeydown: e => { if (e.key === 'Escape') e.currentTarget.blur(); } }, label, h('i', { 'aria-hidden': 'true' }, '?')), t];
  };
  let tips = 0;
  UI.about = (el, name, about) => { // puts a "?" beside a setting; about = [what it does, what changing it does]
    if (!about) return el;
    const [b, t] = UI.tip('', [h('b', {}, 'What it does: '), about[0], h('br'), h('b', {}, 'Impact: '), about[1]]); b.setAttribute('aria-label', 'About ' + name);
    return h('div', { class: 'about' }, el, b, t);
  };
  UI.badge = (kind, text) => h('p', { class: 'badge ' + kind }, h('b', {}, { real: 'Real', simulated: 'Simulated', live: 'Live AI' }[kind]), ' ', text);
  UI.pct = v => (v == null ? 'n/a' : (Math.round(v * 1000) / 10) + '%');
  UI.num = (v, d = 2) => (v == null || !isFinite(v)) ? 'too large to show' : Math.abs(v) >= 1e6 ? v.toExponential(2) : String(+v.toFixed(d));
  UI.table = (head, rows, cls) => h('div', { class: 'scroll' }, h('table', { class: cls || '' }, h('thead', {}, h('tr', {}, head.map(t => h('th', { scope: 'col' }, t)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', {}, c)))))));

  // Inside a tall iframe the bottom of the frame can be off screen, so messages appear next to the last click.
  let lastY = 0; addEventListener('click', e => { if (e.detail) lastY = e.clientY; else if (e.target.getBoundingClientRect) lastY = e.target.getBoundingClientRect().bottom; }, true);
  const near = (el, dy) => { if (window.parent !== window) { el.style.top = Math.max(16, Math.min(innerHeight - 90, lastY + dy)) + 'px'; el.style.bottom = 'auto'; if (el.tagName === 'DIALOG') el.style.marginTop = 0; } };
  let toastTimer;
  UI.toast = msg => {
    let t = document.getElementById('toast');
    if (!t) { t = h('div', { id: 'toast', role: 'status' }); document.body.append(t); }
    t.textContent = msg; near(t, 24); t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3800);
  };
  UI.confirm = (msg, yes) => new Promise(done => {
    const d = h('dialog', { class: 'ask', onclose: () => { d.remove(); done(d.returnValue === 'yes'); } },
      h('p', {}, msg), h('form', { method: 'dialog', class: 'row' }, h('button', { class: 'btn', value: 'no' }, 'Cancel'), h('button', { class: 'btn main', value: 'yes' }, yes)));
    document.body.append(d); d.showModal(); near(d, -120);
  });

  // Theory markup: "## heading", "- item", "[[name]]" = a drawing from UI.FIGURES, blank line = paragraph.
  UI.FIGURES = {}; // name -> () => element, added by the files in js/sims
  UI.prose = text => {
    const out = []; let list = null;
    String(text || '').split('\n').forEach(raw => {
      const l = raw.trim();
      if (l.startsWith('- ')) { if (!list) out.push(list = h('ul')); list.append(h('li', {}, l.slice(2))); return; }
      list = null;
      const fig = /^\[\[([\w-]+)\]\]$/.exec(l); if (fig) { if (UI.FIGURES[fig[1]]) out.push(UI.FIGURES[fig[1]]()); return; }
      if (l.startsWith('## ')) out.push(h('h3', {}, l.slice(3)));
      else if (l) out.push(h('p', { class: /^(y =|MSE =|output =|Accuracy =)/.test(l) ? 'formula' : null }, l));
    });
    return out;
  };

  // Loads a vendor script once.
  const loaded = {};
  UI.script = src => loaded[src] = loaded[src] || new Promise((ok, no) => {
    document.head.append(h('script', { src, onload: ok, onerror: () => { delete loaded[src]; no(new Error('Could not load ' + src)); } }));
  });

  UI.save = async (name, blob) => {
    if (window.LAB_HOST_SAVE) return window.LAB_HOST_SAVE(name, blob); // hook for hosts that block downloads
    const u = URL.createObjectURL(blob), a = h('a', { href: u, download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  };

  // ---------- 2-D class plot ----------
  UI.COLORS = ['#1f5fd6', '#e0700b', '#0b8f7c', '#c2247a', '#6d4bd1', '#8a6a00'];
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  UI.mark = (g, x, y, c, r) => { // each class has its own shape as well as its own colour
    g.beginPath();
    if (c % 3 === 0) g.arc(x, y, r, 0, 7);
    else if (c % 3 === 1) g.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8);
    else { g.moveTo(x, y - r * 1.2); g.lineTo(x + r * 1.15, y + r * .85); g.lineTo(x - r * 1.15, y + r * .85); g.closePath(); }
  };
  UI.Plot = class {
    constructor(host, o) {
      this.o = o; this.state = null;
      this.c = h('canvas', { class: 'plot', tabindex: 0, role: 'img', 'aria-label': o.label });
      this.key = h('ul', { class: 'key' });
      host.append(this.c, this.key);
      this.c.addEventListener('click', e => {
        if (!this.state || !o.onTap) return;
        const b = this.c.getBoundingClientRect(), p = this.inv(e.clientX - b.left, e.clientY - b.top);
        if (p) o.onTap(p);
      });
      this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(this.c);
    }
    set(st) { // {X, y, classes, features, region(x)->probabilities, hollow:Set or outline:Set (two ways to mark test points), centres, probe, plain}
      const pad = j => { const v = st.X.map(p => p[j]), a = Math.min(...v), b = Math.max(...v), g = (b - a || 1) * .08; return [a - g, b + g]; };
      st.bx = pad(0); st.by = pad(1); this.state = st;
      UI.fill(this.key, st.plain ? h('li', {}, 'Grey points: labels hidden') : st.classes.map((n, i) => h('li', {}, swatch(i), n)), st.hollow && h('li', {}, 'White centre: test point'),
        st.outline && [h('li', {}, swatch(0, '#8793aa'), `Training point (${st.X.length - st.outline.size})`), h('li', {}, swatch(0, '#8793aa', true), h('b', {}, `Dark outline: test point (${st.outline.size})`))]);
      this.draw();
    }
    inv(px, py) {
      const m = this.m, st = this.state;
      if (px < m.l || px > m.w - m.r || py < m.t || py > m.h - m.b) return null;
      return [st.bx[0] + (px - m.l) / (m.w - m.l - m.r) * (st.bx[1] - st.bx[0]), st.by[1] - (py - m.t) / (m.h - m.t - m.b) * (st.by[1] - st.by[0])];
    }
    draw() {
      const st = this.state, w = this.c.clientWidth; if (!st || !w) return;
      const H = Math.round(Math.min(430, Math.max(260, w * .68))), dpr = window.devicePixelRatio || 1;
      if (this.c.width !== Math.round(w * dpr) || this.c.height !== Math.round(H * dpr)) { this.c.width = Math.round(w * dpr); this.c.height = Math.round(H * dpr); this.c.style.height = H + 'px'; }
      const g = this.c.getContext('2d'), m = this.m = { w, h: H, l: 46, r: 10, t: 10, b: 42 }, iw = w - m.l - m.r, ih = H - m.t - m.b;
      const X = v => m.l + (v - st.bx[0]) / (st.bx[1] - st.bx[0]) * iw, Y = v => m.t + (st.by[1] - v) / (st.by[1] - st.by[0]) * ih;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, w, H);
      if (st.region) UI.region(g, m.l, m.t, iw, ih, st.bx, st.by, st.region, 56);
      g.font = '13px "Red Hat Text", system-ui, sans-serif'; g.fillStyle = '#41506e'; g.strokeStyle = '#d5dcea'; g.lineWidth = 1;
      ticks(...st.bx, 5).forEach(v => { g.textAlign = 'center'; g.fillText(v, X(v), H - 24); g.beginPath(); g.moveTo(X(v), m.t); g.lineTo(X(v), m.t + ih); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; });
      ticks(...st.by, 5).forEach(v => { g.textAlign = 'right'; g.fillText(v, m.l - 7, Y(v) + 4); g.beginPath(); g.moveTo(m.l, Y(v)); g.lineTo(m.l + iw, Y(v)); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; });
      g.fillStyle = '#10223a'; g.textAlign = 'center'; g.fillText(st.features[0], m.l + iw / 2, H - 6);
      g.save(); g.translate(11, m.t + ih / 2); g.rotate(-Math.PI / 2); g.fillText(st.features[1], 0, 0); g.restore();
      const order = st.X.map((_, i) => i); if (st.outline) order.sort((a, b) => st.outline.has(a) - st.outline.has(b)); // outlined points go on top
      order.forEach(i => {
        const p = st.X[i];
        if (st.outline && st.outline.has(i)) return outlined(g, X(p[0]), Y(p[1]), st.y[i], w < 480 ? 4.4 : 5.6, UI.COLORS[st.y[i]]);
        UI.mark(g, X(p[0]), Y(p[1]), st.plain ? 0 : st.y[i], 4.6);
        const col = st.plain ? '#8793aa' : UI.COLORS[st.y[i]];
        const hollow = st.hollow && st.hollow.has(i);
        g.fillStyle = hollow ? '#fff' : col; g.strokeStyle = hollow ? col : '#fff'; g.lineWidth = hollow ? 2.2 : 1; g.fill(); g.stroke();
      });
      (st.centres || []).forEach((c, i) => {
        const x = X(c[0]), y = Y(c[1]); g.lineCap = 'round';
        [['#fff', 9], ['#400063', 4.5]].forEach(([k, lw]) => { g.strokeStyle = k; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); g.stroke(); });
      });
      if (st.probe) { const x = X(st.probe[0]), y = Y(st.probe[1]); g.lineWidth = 3; g.strokeStyle = '#400063'; g.fillStyle = '#fec901'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.stroke(); }
    }
    destroy() { this.ro.disconnect(); }
  };
  function outlined(g, x, y, c, r, col, k = 1) { // white halo, dark line, class colour inside
    UI.mark(g, x, y, c, r); g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 5 * k; g.stroke();
    g.fillStyle = col; g.fill(); g.strokeStyle = '#211529'; g.lineWidth = 2.4 * k; g.stroke();
  }
  function swatch(i, col = UI.COLORS[i], ring) {
    const c = h('canvas', { width: 28, height: 28, class: 'sw' }), g = c.getContext('2d');
    if (ring) outlined(g, 14, 14, i, 10, col, 1.8); else { UI.mark(g, 14, 14, i, 9); g.fillStyle = col; g.fill(); }
    return c;
  }
  function ticks(a, b, n) {
    const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map(k => k * p).find(k => k >= raw), out = [];
    for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(6));
    return out;
  }
  // Paints the class a model predicts at every position.
  UI.region = (g, x, y, w, ht, bx, by, fn, n, colors) => {
    const rows = Math.max(8, Math.round(n * ht / w)), t = document.createElement('canvas'); t.width = n; t.height = rows;
    const tg = t.getContext('2d'), im = tg.createImageData(n, rows), cols = (colors || UI.COLORS).map(rgb), base = colors ? null : 255;
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const p = fn([bx[0] + (i + .5) / n * (bx[1] - bx[0]), by[1] - (j + .5) / rows * (by[1] - by[0])]), o = (j * n + i) * 4;
      for (let k = 0; k < 3; k++) {
        const v = p.reduce((s, q, c) => s + q * cols[c][k], 0);
        im.data[o + k] = base == null ? v : base - (base - v) * .3;
      }
      im.data[o + 3] = 255;
    }
    tg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(t, x, y, w, ht);
  };
  UI.chart = (canvas, cfg) => {
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: false }, cfg.options);
    Chart.defaults.font.family = '"Red Hat Text", system-ui, sans-serif'; Chart.defaults.font.size = 13; Chart.defaults.color = '#41506e';
    return new Chart(canvas, cfg);
  };
  window.UI = UI;
  window.SIMS = {}; // each file in js/sims adds one simulator: SIMS[name] = host => ({observe, destroy})
})();
