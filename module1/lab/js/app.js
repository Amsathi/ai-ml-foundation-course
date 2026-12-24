/* app.js - navigation, dashboard, experiment pages, quiz and report. */
(function () {
  'use strict';
  const { h, s, fill } = UI, C = window.LAB_CONFIG, main = document.getElementById('main');
  const APP = window.APP = { list: [], sim: null };
  const PASS = C.passMark;

  APP.list = window.LAB_CONTENT;
  APP.visible = () => APP.list.filter(e => !e.hidden);

  const ICON = {
    rings: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="28" r="12.5"/><circle class="f" cx="24" cy="32" r="5.5"/>',
    cluster: '<circle class="f" cx="12" cy="13" r="3.4"/><circle class="f" cx="20" cy="9" r="3.4"/><circle class="f" cx="19" cy="18" r="3.4"/><path d="M30 28h7v7h-7zM38 20h6v6h-6zM36 39h6v6h-6zM5 45 44 5"/>',
    line: '<path d="M6 5v37h38M9 38 42 9"/><circle class="f" cx="15" cy="27" r="3"/><circle class="f" cx="23" cy="30" r="3"/><circle class="f" cx="29" cy="15" r="3"/><circle class="f" cx="38" cy="18" r="3"/>',
    split: '<path d="M24 5v9M24 14 11 25v6M24 14l13 11v6"/><circle class="f" cx="24" cy="9" r="5"/><path class="f" d="M5 32h12v11H5z"/><circle cx="37" cy="37" r="6"/>',
    network: '<path d="M9 14 24 9M9 14l15 15M9 34 24 9M9 34l15-5M9 14l15 30M9 34l15 10M24 9l15 15M24 29l15-5M24 44l15-20"/><circle class="f" cx="9" cy="14" r="4"/><circle class="f" cx="9" cy="34" r="4"/><circle class="f" cx="24" cy="8" r="4"/><circle class="f" cx="24" cy="26" r="4"/><circle class="f" cx="24" cy="42" r="4"/><circle class="f" cx="40" cy="24" r="4.6"/>',
    eye: '<path d="M4 24s8-13 20-13 20 13 20 13-8 13-20 13S4 24 4 24z"/><circle class="f" cx="24" cy="24" r="6.5"/><path d="M4 11V4h7M37 4h7v7M44 37v7h-7M11 44H4v-7"/>',
    chat: '<path d="M5 7h38v26H22L12 42v-9H5z"/><path d="M13 16h22M13 24h13"/><path class="f" d="M30 21h5v6h-5z"/>',
    shield: '<path d="M24 4 41 10v13c0 11-7 18-17 21C14 41 7 34 7 23V10z"/><path class="f" d="M22 14h4v13h-4zM22 31h4v4h-4z"/>',
    dials: '<path d="M10 6v36M24 6v36M38 6v36"/><circle class="f" cx="10" cy="31" r="5"/><circle class="f" cx="24" cy="18" r="5"/><circle class="f" cx="38" cy="25" r="5"/>',
    shapes: '<circle cx="13" cy="14" r="9"/><path d="M27 5h17v17H27z"/><path class="f" d="m24 27 10 17H14z"/>',
    mango: '<path d="M25 11c11-3 19 5 18 16-1 10-10 17-20 16C12 42 5 34 7 25c2-8 9-12 18-14z"/><path d="M25 11c-1-4 0-6 2-8"/><path class="f" d="M27 7c4-5 10-5 13-3-2 5-8 7-13 3z"/>',
    inspect: '<path d="M5 34h38v9H5z"/><circle cx="21" cy="17" r="12"/><path d="m30 26 11 9"/><path class="f" d="M15 17l4 4 8-9 2 3-10 11-6-6z"/>',
    scale: '<path d="M24 5v36M12 43h24M8 12h32M8 12 2 27h12zM40 12l-6 15h12z"/><circle class="f" cx="24" cy="10" r="4"/>',
    flask: '<path d="M18 5h12M20 5v14L8 41h32L28 19V5"/><path class="f" d="M14 31h20l5 9H9z"/>'
  };
  const icon = n => { const e = s('svg', { viewBox: '0 0 48 48', class: 'icon', 'aria-hidden': 'true' }); e.innerHTML = ICON[n] || ICON.flask; return e; }; // fixed drawings above, no user content

  // ---------- dashboard ----------
  let filter = 'all';
  function dashboard() {
    const L = APP.visible(), st = L.map(e => STORE.state(e.id, PASS)), done = st.filter(q => q.done).length, next = L[st.findIndex(q => !q.done)];
    const cv = h('canvas', { width: 360, height: 360, role: 'img', 'aria-label': 'Decision regions of a small neural network, learning to separate two spiral arms' }), cap = h('p', {});
    const cards = h('div', { class: 'cards' });
    const show = () => {
      const pick = L.filter((e, i) => filter === 'all' || (filter === 'done') === st[i].done);
      fill(cards, pick.length ? pick.map(e => card(e, STORE.state(e.id, PASS))) : h('p', {}, filter === 'done' ? 'No experiment completed yet. Record one observation and pass the quiz to complete one.' : 'Nothing pending. All experiments are complete.'));
    };
    const tabs = UI.seg({ label: 'Show', value: filter, options: [['all', `All (${L.length})`], ['todo', `Pending (${L.length - done})`], ['done', `Completed (${done})`]], on: v => { filter = v; show(); } });
    fill(main, h('section', { class: 'hero' }, h('div', { class: 'wrap' },
      h('div', { class: 'say' }, h('h1', {}, C.title), C.tagline && h('p', { class: 'inst' }, C.tagline), h('p', {}, 'Six short experiments, one for each lesson of Module 1. Train real AI models, break them and fix them. No coding, and nothing to install.'),
        h('div', { class: 'progress' }, h('p', {}, h('b', {}, `${done} of ${L.length}`), ' experiments completed'), h('div', { class: 'cells', 'aria-hidden': 'true' }, st.map(q => h('i', {}, h('u', { style: `width:${q.pct}%` }))))),
        next ? h('a', { class: 'btn hot', href: '#' + next.id }, (STORE.state(next.id, PASS).started ? 'Continue: ' : 'Start: ') + next.title) : h('p', {}, h('b', {}, 'Well done. You have completed every experiment.'))),
      h('figure', {}, cv, h('figcaption', {}, cap)))),
      h('section', { class: 'wrap body' }, h('div', { class: 'head' }, h('h2', {}, 'Experiments'), tabs.el), cards));
    show(); heroNet(cv, cap);
  }
  function card(e, q) {
    const label = q.done ? 'Completed' : q.started ? 'In progress' : 'Not started';
    return h('article', { class: 'card' + (q.done ? ' done' : '') }, h('div', { class: 'pic' }, icon(e.icon)), h('h3', {}, e.title), h('p', {}, e.summary),
      h('p', { class: 'meta' }, h('span', {}, 'Lesson ' + e.lesson), h('span', {}, `About ${e.minutes} min`), h('span', { class: 'st' }, label)),
      h('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Progress', 'aria-valuenow': q.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: `width:${q.pct}%` })),
      h('a', { class: 'btn ' + (q.done ? '' : 'main'), href: '#' + e.id, 'aria-label': `${q.done ? 'Review' : q.started ? 'Continue' : 'Start experiment'}: ${e.title}` }, q.done ? 'Review' : q.started ? 'Continue' : 'Start experiment'));
  }
  // The dashboard picture is a real network learning the spiral dataset.
  let heroRun = 0;
  function heroNet(cv, cap) {
    const me = ++heroRun, d = DATASETS.DATA.spiral, net = new ML.MLP([2, 8, 8, 2], { activation: 'tanh', seed: 1 }), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 360, b = [-1.15, 1.15];
    const paint = () => {
      UI.region(g, 0, 0, W, W, b, b, x => net.proba(x), 72, ['#7a2bab', '#fec901']);
      d.X.forEach((p, i) => { g.beginPath(); g.arc((p[0] - b[0]) / 2.3 * W, (b[1] - p[1]) / 2.3 * W, 4, 0, 7); g.fillStyle = d.y[i] ? '#400063' : '#fff'; g.fill(); });
      cap.textContent = `A real neural network learning to separate two spirals. Round ${net.epoch}: ${UI.pct(net.accuracy(d.X, d.y))} of training points correct.`;
    };
    (function loop() {
      if (me !== heroRun || !cv.isConnected) return;
      const t = performance.now(); while (net.epoch < 400 && performance.now() - t < 10) net.trainEpoch(d.X, d.y, .12, 16);
      if (!calm || net.epoch >= 400) paint(); if (net.epoch < 400) requestAnimationFrame(loop);
    })();
  }

  // ---------- experiment page ----------
  const TABS = [['learn', 'Learn'], ['lab', 'Experiment'], ['quiz', 'Quiz'], ['report', 'Report']];
  function experiment(e, tab) {
    const p = STORE.get(e.id), box = h('div', { class: 'wrap body', id: 'panel' }), nav = h('div', { class: 'tabs', role: 'tablist' });
    const go = t => { tab = t; stopSim(); draw(); document.getElementById('top').scrollIntoView(); };
    const bar = () => { const q = STORE.state(e.id, PASS), ok = { learn: p.read, lab: q.ran, quiz: q.quiz, report: !!p.conclusion.trim() }; fill(nav, TABS.map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab), onclick: () => go(k) }, t, ok[k] && h('span', { class: 'tick', 'aria-label': 'done' }, ' ✓')))); };
    APP.refresh = bar;
    function draw() { bar(); ({ learn, lab, quiz, report })[tab](); }
    const next = (t, label) => h('div', { class: 'row end' }, UI.btn(label, () => go(t), 'main'));

    function learn() {
      fill(box, h('div', { class: 'read' }, h('h2', {}, 'Objective'), h('p', { class: 'lead' }, e.objective), h('h2', {}, 'Learning outcomes'), h('p', {}, 'After this experiment you will be able to:'), h('ul', {}, e.outcomes.map(o => h('li', {}, o))), h('h2', {}, 'The idea in one minute'), UI.prose(e.theory), e.more && h('p', {}, h('a', { href: e.more[0] }, e.more[1]))),
        h('div', { class: 'row end' }, UI.btn(e.sim ? 'I have read this. Go to the experiment' : 'I have read this. Continue', () => { p.read = true; STORE.save(); go('lab'); }, 'main')));
    }

    function lab() {
      let host = h('div', { class: 'sim' }); const top = h('div', { class: 'head', hidden: true }, h('h2', {}, 'Experiment'), UI.btn('Reset', reset, '', { 'aria-label': 'Reset the experiment' })), obs = h('div'), notes = h('textarea', { id: 'notes', rows: 3, maxlength: 3000, oninput: () => { p.notes = notes.value; STORE.save(); } }); notes.value = p.notes;
      const rec = h('button', { type: 'button', class: 'btn main', onclick: record }, 'Record observation');
      fill(box, h('details', { class: 'steps', open: true }, h('summary', {}, 'Steps'), h('ol', {}, e.steps.map(t => h('li', {}, t))), h('details', { class: 'tip' }, h('summary', {}, 'Stuck? Get a hint'), h('p', {}, e.hint))), guess(),
        e.sim ? [top, host] : null, h('section', { class: 'part' }, h('h2', {}, 'Observations'), h('p', {}, e.sim ? 'Press the button to save the current result of the experiment above. Record at least one.' : 'Write what you observed below, then record it.'), h('div', { class: 'row' }, rec), obs,
          h('div', { class: 'field' }, h('label', { for: 'notes' }, 'My notes'), notes)), next('quiz', 'Go to the quiz'));
      mount(); list();
      function mount() {
        if (e.sim && SIMS[e.sim]) { APP.sim = SIMS[e.sim](host); top.hidden = !!APP.sim.ownReset; } // ownReset: the simulator has its own way back to the start
        else if (e.sim) fill(host, h('p', { class: 'warn' }, `The simulator "${e.sim}" is not installed.`));
      }
      function reset() { // starts the simulator again in a new box, so nothing from the old run can reach it
        const old = host; stopSim(); host = h('div', { class: 'sim', style: `min-height:${old.offsetHeight}px` }); old.replaceWith(host); mount();
        requestAnimationFrame(() => { host.style.minHeight = ''; }); UI.toast('Experiment reset. Your recorded observations are kept.');
      }
      function guess() {
        const g = UI.seg({ label: e.predict.q, value: p.guess, options: e.predict.o.map(t => [t, t]), on: v => { p.guess = v; STORE.save(); } });
        return h('section', { class: 'part guess' }, h('h3', {}, 'First, make a prediction'), h('p', {}, e.predict.q), g.el, h('p', { class: 'hint' }, 'There is no mark for this. It is saved with your observation, so you can compare it with what happens.'));
      }
      function record() {
        const o = APP.sim ? APP.sim.observe() : (!e.sim && notes.value.trim() && { row: { Observation: notes.value.trim().slice(0, 400) } });
        if (!o) { UI.toast((APP.sim && APP.sim.missing) || (e.sim ? 'Run the experiment first, then record.' : 'Write your observation first.')); return; }
        if (p.observations.length >= 20) { UI.toast('You can keep 20 observations. Remove one first.'); return; }
        const row = p.guess && !o.noGuess ? { ...o.row, 'My prediction': p.guess } : o.row;
        p.observations.push({ at: Date.now(), row: Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v)])) });
        if (o.canvas) { const k = Math.min(1, 560 / o.canvas.width), t = document.createElement('canvas'), g = t.getContext('2d'); t.width = o.canvas.width * k; t.height = o.canvas.height * k; g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, t.height); g.drawImage(o.canvas, 0, 0, t.width, t.height); p.figure = { src: t.toDataURL('image/jpeg', .8), w: t.width, h: t.height }; }
        UI.toast(STORE.save() ? 'Observation recorded.' : 'Recorded for now, but this browser is blocking storage. Download your report before you leave.'); list(); bar();
      }
      function list() {
        fill(obs, p.observations.length ? h('ol', { class: 'obs' }, p.observations.map((o, i) => h('li', {}, h('dl', {}, Object.entries(o.row).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))), UI.btn('Remove', () => { p.observations.splice(i, 1); STORE.save(); list(); bar(); }, 'link')))) : h('p', { class: 'hint' }, 'Nothing recorded yet.'));
      }
    }

    function quiz() {
      const form = h('form', { class: 'quiz', onsubmit: ev => { ev.preventDefault(); mark(); } }), done = p.score != null;
      const order = e.quiz.map((q, i) => { const r = ML.rng([...(STORE.data.student.id + e.id + i + (p.tries || 0))].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)), a = q.o.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; });
      e.quiz.forEach((q, i) => form.append(h('fieldset', { disabled: done }, h('legend', {}, `${i + 1}. ${q.q}`), order[i].map(k => {
        const mine = p.answers[i] === k, cls = done ? (k === q.a ? 'right' : mine ? 'wrong' : '') : '';
        return h('label', { class: cls }, h('input', { type: 'radio', name: 'q' + i, value: k, checked: mine, onchange: () => { p.answers[i] = k; STORE.save(); } }), h('span', {}, q.o[k], done && k === q.a && h('b', {}, ' Correct answer'), done && mine && k !== q.a && h('b', {}, ' Your answer')));
      }), done && h('p', { class: 'why' }, q.why))));
      if (!done) form.append(h('div', { class: 'row end' }, h('button', { class: 'btn main' }, 'Submit answers')));
      fill(box, h('h2', {}, 'Five questions'.replace('Five', ['No', 'One', 'Two', 'Three', 'Four', 'Five'][e.quiz.length] || e.quiz.length)), done ? h('p', { class: p.score >= PASS ? 'good' : 'warn', role: 'status' }, `You scored ${p.score} of ${e.quiz.length}. ` + (p.score >= PASS ? 'Passed.' : `You need ${PASS}. Read the explanations, then try again.`)) : h('p', {}, `You need ${PASS} correct answers to pass. You can try again.`), form,
        done && h('div', { class: 'row end' }, UI.btn('Try again', () => { p.answers = {}; p.score = null; p.tries = (p.tries || 0) + 1; STORE.save(); draw(); }), UI.btn('Go to the report', () => go('report'), 'main')));
      function mark() {
        const left = e.quiz.findIndex((_, i) => p.answers[i] == null); if (left >= 0) { UI.toast(`Question ${left + 1} is not answered yet.`); form.children[left].scrollIntoView({ block: 'center' }); return; }
        p.score = e.quiz.filter((q, i) => p.answers[i] === q.a).length; STORE.save(); go('quiz');
      }
    }

    function report() {
      const u = STORE.data.student, q = STORE.state(e.id, PASS);
      const inp = (id, label, k, ac) => h('div', { class: 'field' }, h('label', { for: id }, label), h('input', { id, type: 'text', maxlength: 80, value: u[k], autocomplete: ac, oninput: ev => { u[k] = ev.target.value; STORE.save(); } }));
      const con = h('textarea', { id: 'conclusion', rows: 5, maxlength: 4000, oninput: () => { p.conclusion = con.value; STORE.save(); bar(); } }); con.value = p.conclusion;
      const last = p.observations[p.observations.length - 1];
      fill(box, h('h2', {}, 'Result'), last ? h('p', {}, `You recorded ${p.observations.length} observation${p.observations.length > 1 ? 's' : ''}. Latest: ` + Object.entries(last.row).map(([k, v]) => `${k}: ${v}`).join('; ') + '.') : h('p', { class: 'warn' }, 'No observation recorded yet. Run the experiment and record at least one.'),
        h('p', {}, p.score == null ? 'Quiz not submitted yet.' : `Quiz score: ${p.score} of ${e.quiz.length}.`), h('p', { class: q.done ? 'good' : 'hint' }, q.done ? 'Experiment completed.' : 'To complete this experiment, record one observation and pass the quiz.'),
        h('h2', {}, 'Conclusion'), h('div', { class: 'field' }, h('label', { for: 'conclusion' }, e.conclusionHint || 'What did you learn?'), con),
        h('h2', {}, 'Download the report'), h('div', { class: 'two' }, inp('sname', 'Your name', 'name', 'name'), inp('sroll', 'Roll number', 'roll', 'off')),
        h('p', { class: 'hint' }, STORE.backend.ok ? 'Your name, roll number, progress and quiz scores are shared with your college server.' : 'Your name and results stay in this browser.'),
        h('div', { class: 'row' }, UI.btn('Download PDF', () => REPORT.pdf(e, p, u), 'main'), UI.btn('Download web page', () => REPORT.html(e, p, u))));
    }

    fill(main, h('section', { class: 'band' }, h('div', { class: 'wrap' }, h('a', { href: '#dashboard', class: 'back' }, '← All experiments'), h('h1', {}, e.title), h('p', {}, h('a', { href: e.lessonUrl, class: 'back' }, `Lesson ${e.lesson}: ${e.lessonTitle}`), ` · about ${e.minutes} minutes`), nav)), box);
    draw();
  }
  function stopSim() { if (APP.sim && APP.sim.destroy) APP.sim.destroy(); APP.sim = null; }

  // ---------- routing ----------
  APP.route = () => {
    stopSim(); const id = location.hash.slice(1), e = APP.visible().find(q => q.id === id);
    if (e) { const q = STORE.state(id, PASS); experiment(e, STORE.data.progress[id] && STORE.data.progress[id].read && !q.done ? 'lab' : 'learn'); } else dashboard();
    document.title = e ? e.title + ' | ' + C.title : C.title; if (APP.started) document.getElementById('top').scrollIntoView(); APP.started = true;
  };

  // ---------- start ----------
  (async () => {
    document.getElementById('brand').textContent = C.product; document.querySelectorAll('.logo img').forEach(i => { i.src = C.logo; i.alt = C.institution; }); document.getElementById('foot').textContent = `${C.title}. Progress is saved in this browser.`;
    await STORE.connect();
    window.addEventListener('hashchange', APP.route); APP.route(); if (STORE.backend.ok) STORE.sync();
    // Tell the parent page our height, for automatic iframe sizing (see embed.js).
    if (window.parent !== window) { let last = 0; new ResizeObserver(() => { const n = Math.ceil(document.getElementById('top').getBoundingClientRect().height); if (n !== last) { last = n; window.parent.postMessage({ type: 'module1-lab:height', height: n }, '*'); } }).observe(document.getElementById('top')); }
  })();
})();
