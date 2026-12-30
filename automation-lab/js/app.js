/* app.js - navigation, dashboard, experiment pages, quiz and report. */
(function () {
  'use strict';
  const { h, s, fill } = UI, C = window.LAB_CONFIG, main = document.getElementById('main');
  const APP = window.APP = { list: [], sim: null };
  const PASS = C.passMark;

  // Order of content: built-in text < published data/content.json < unpublished edits in this browser
  APP.loadContent = async () => {
    APP.base = window.LAB_CONTENT; APP.published = null;
    try { const r = await fetch('data/content.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (Array.isArray(j.experiments) && j.experiments.length) APP.published = j.experiments; } } catch (e) { /* opened from disk, or no file */ }
    APP.list = STORE.draft.get() || APP.published || APP.base;
  };
  APP.visible = () => APP.list.filter(e => !e.hidden);

  const ICON = {
    ladder: '<path d="M7 5v38M41 5v38M7 14h9M22 14h7M7 32h9M22 32h7M35 14h6M35 32h6M16 9v10M22 9v10M16 27v10M22 27v10"/><circle class="f" cx="32" cy="14" r="4.5"/><circle class="f" cx="32" cy="32" r="4.5"/>',
    motor: '<rect x="7" y="13" width="29" height="22" rx="4"/><path d="M36 24h8M12 41h19M14 35v6M29 35v6M14 13V8M21 13V8M28 13V8"/><circle class="f" cx="21" cy="24" r="6"/>',
    timer: '<circle cx="24" cy="27" r="17"/><path d="M19 4h10M24 4v6M24 27V16"/><path class="f" d="M24 27V14a13 13 0 0 1 11 19z"/>',
    traffic: '<rect x="14" y="3" width="20" height="36" rx="5"/><path d="M24 39v7"/><circle cx="24" cy="11" r="4"/><circle cx="24" cy="21" r="4"/><circle class="f" cx="24" cy="31" r="4"/>',
    conveyor: '<rect x="4" y="29" width="40" height="11" rx="5.5"/><path d="M12 34.5h.1M20 34.5h.1M28 34.5h.1M36 34.5h.1"/><rect class="f" x="9" y="15" width="12" height="14"/><rect x="27" y="7" width="12" height="22"/>',
    gauge: '<circle cx="24" cy="22" r="17"/><path d="M24 39v7M12 28a13 13 0 1 1 24 0M24 22l8-8"/><circle class="f" cx="24" cy="22" r="3.4"/>',
    wave: '<path d="M5 5v38h39M5 20h39"/><path d="M5 38c6 0 7-25 13-25s6 13 11 13 5-6 9-6h6"/><circle class="f" cx="18" cy="13" r="3"/>',
    cylinder: '<rect x="4" y="15" width="26" height="18"/><path d="M15 24h27M42 17v14M8 33v8M26 33v8"/><rect class="f" x="12" y="15" width="6" height="18"/>',
    drive: '<rect x="8" y="4" width="32" height="40" rx="4"/><rect class="f" x="14" y="10" width="20" height="10"/><path d="M13 33c3-8 6-8 9 0s6 8 12-1"/>',
    meter: '<rect x="8" y="4" width="26" height="40" rx="4"/><rect class="f" x="13" y="9" width="16" height="10"/><circle cx="21" cy="30" r="6"/><path d="M21 30l3-4M34 38c10 0 10-10 10-18v-8"/>',
    screen: '<rect x="4" y="6" width="40" height="28" rx="3"/><path d="M17 43h14M24 34v9M9 27l8-7 7 4 6-11 9 6"/><circle class="f" cx="30" cy="13" r="3"/>',
    network: '<rect class="f" x="17" y="4" width="14" height="10"/><rect x="4" y="33" width="12" height="10"/><rect x="18" y="33" width="12" height="10"/><rect x="32" y="33" width="12" height="10"/><path d="M24 14v19M10 33v-9h28v9"/>',
    flask: '<path d="M18 5h12M20 5v14L8 41h32L28 19V5"/><path class="f" d="M14 31h20l5 9H9z"/>'
  };
  const icon = n => { const e = s('svg', { viewBox: '0 0 48 48', class: 'icon', 'aria-hidden': 'true' }); e.innerHTML = ICON[n] || ICON.flask; return e; }; // fixed drawings above, no user content

  // ---------- dashboard ----------
  let filter = 'all';
  function dashboard() {
    const L = APP.visible(), st = L.map(e => STORE.state(e.id, PASS)), done = st.filter(q => q.done).length, next = L[st.findIndex(q => !q.done)];
    const pic = h('div', { class: 'heropic' }), cap = h('p', {});
    const cards = h('div', { class: 'mods' });
    const show = () => {
      const pick = L.filter((e, i) => filter === 'all' || (filter === 'done') === st[i].done);
      fill(cards, pick.length ? [...new Set(pick.map(e => e.module || 'More experiments'))].map(m => { const in_ = pick.filter(e => (e.module || 'More experiments') === m); return h('section', { class: 'mod', style: `--n:${Math.min(5, in_.length)}` }, h('h3', {}, m), h('div', { class: 'cards' }, in_.map(e => card(e, STORE.state(e.id, PASS))))); }) : h('p', {}, filter === 'done' ? 'No experiment completed yet. Record one observation and pass the post-test to complete one.' : 'Nothing pending. All experiments are complete.'));
    };
    const tabs = UI.seg({ label: 'Show', value: filter, options: [['all', `All (${L.length})`], ['todo', `Pending (${L.length - done})`], ['done', `Completed (${done})`]], on: v => { filter = v; show(); } });
    fill(main, h('section', { class: 'hero' }, h('div', { class: 'wrap' },
      h('div', { class: 'say' }, h('h1', {}, C.title), C.tagline && h('p', { class: 'inst' }, C.tagline), h('p', {}, 'Program PLCs, calibrate instruments, tune control loops and find faults on simulated machines. Each experiment follows a formal lab manual and ends with a workplace task.'),
        h('div', { class: 'progress' }, h('p', {}, h('b', {}, `${done} of ${L.length}`), ' experiments completed'), h('div', { class: 'cells', 'aria-hidden': 'true' }, st.map(q => h('i', {}, h('u', { style: `width:${q.pct}%` }))))),
        next ? h('a', { class: 'btn hot', href: '#' + next.id }, (STORE.state(next.id, PASS).started ? 'Continue: ' : 'Start: ') + next.title) : h('p', {}, h('b', {}, 'Well done. You have completed every experiment.'))),
      h('figure', {}, pic, h('figcaption', {}, cap)))),
      h('section', { class: 'wrap body' }, h('div', { class: 'head' }, h('h2', {}, 'Experiments'), tabs.el), cards));
    show(); heroMachine(pic, cap);
  }
  function card(e, q) {
    const label = q.done ? 'Completed' : q.started ? 'In progress' : 'Not started';
    return h('article', { class: 'card' + (q.done ? ' done' : '') }, h('div', { class: 'pic' }, icon(e.icon)), h('h4', {}, h('small', {}, e.no), e.title), h('p', {}, e.summary),
      h('p', { class: 'meta' }, h('span', {}, e.level), h('span', {}, `About ${e.minutes} min`), h('span', { class: 'st' }, label)),
      h('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Progress', 'aria-valuenow': q.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: `width:${q.pct}%` })),
      h('a', { class: 'btn ' + (q.done ? '' : 'main'), href: '#' + e.id, 'aria-label': `${q.done ? 'Review' : q.started ? 'Continue' : 'Start experiment'}: ${e.title}` }, q.done ? 'Review' : q.started ? 'Continue' : 'Start experiment'));
  }
  // The dashboard picture is the real conveyor experiment, run by its own ladder program.
  let heroRun = 0;
  function heroMachine(box, cap) {
    const me = ++heroRun, task = TASKS.TASKS.conveyor, rig = new TASKS.Rig(task, TASKS.copy(task.solution)), paint = VIEW3D(box, 'conveyor', { flat: SCENES.conveyor }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0, acc = 0, full = 0;
    rig.pulse('Start'); rig.run(9); const say = () => { cap.textContent = `This conveyor is run by a real ladder program in your browser. Good boxes in this batch: ${rig.plc.fb.C1.cv} of 5.`; }; paint(rig, 0); say(); if (calm) return;
    (function loop(t) { if (me !== heroRun || !box.isConnected) return; requestAnimationFrame(loop); if (!t) return; acc += Math.min(.2, (t - (last || t)) / 1000); const dt = last ? (t - last) / 1000 : 0; last = t; while (acc >= .05) { rig.step(.05); acc -= .05; } if (rig.get('Done')) { full += dt; if (full > 2.5) { full = 0; rig.pulse('Reset'); rig.pulse('Start'); } } paint(rig, Math.min(dt, .1)); say(); })();
  }

  // ---------- experiment page ----------
  const TABS = [['learn', 'Theory'], ['pre', 'Pre-test'], ['lab', 'Lab'], ['quiz', 'Post-test'], ['report', 'Report']];
  function experiment(e, tab) {
    const p = STORE.get(e.id), box = h('div', { class: 'wrap body', id: 'panel' }), nav = h('div', { class: 'tabs', role: 'tablist' });
    const go = t => { tab = t; stopSim(); draw(); document.getElementById('top').scrollIntoView(); };
    const bar = () => { const q = STORE.state(e.id, PASS), ok = { learn: p.read, pre: p.pre && p.pre.score != null, lab: q.ran, quiz: q.quiz, report: !!p.conclusion.trim() }; fill(nav, TABS.map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab), onclick: () => go(k) }, t, ok[k] && h('span', { class: 'tick', 'aria-label': 'done' }, ' ✓')))); };
    APP.refresh = bar;
    function draw() { bar(); ({ learn, pre: () => quiz(true), lab, quiz: () => quiz(false), report })[tab](); }
    const next = (t, label) => h('div', { class: 'row end' }, UI.btn(label, () => go(t), 'main'));

    function learn() {
      fill(box, h('div', { class: 'read' }, h('h2', {}, 'Aim'), h('p', { class: 'lead' }, e.objective), e.job && h('div', { class: 'job' }, h('h3', {}, 'Workplace task'), h('p', {}, e.job)), h('h2', {}, 'Learning outcomes'), h('p', {}, 'After this experiment you will be able to:'), h('ul', {}, e.outcomes.map(o => h('li', {}, o))), (e.apparatus || []).length ? [h('h2', {}, 'Apparatus'), h('ul', {}, e.apparatus.map(t => h('li', {}, t)))] : null, h('h2', {}, 'Theory'), UI.prose(e.theory), (e.safety || []).length ? h('div', { class: 'safety' }, h('h3', {}, 'Safety on real equipment'), h('ul', {}, e.safety.map(t => h('li', {}, t)))) : null, (e.standards || []).length ? [h('h2', {}, 'Standards to know'), h('ul', {}, e.standards.map(t => h('li', {}, t))), h('p', { class: 'hint' }, 'For learning only. Always work from the current edition of the standard and your site rules.')] : null),
        h('div', { class: 'row end' }, UI.btn('I have read this. Continue', () => { p.read = true; STORE.save(); go(e.pre && e.pre.length ? 'pre' : 'lab'); }, 'main')));
    }

    function lab() {
      let host = h('div', { class: 'sim' }); const top = h('div', { class: 'head', hidden: true }, h('h2', {}, 'Experiment'), UI.btn('Reset', reset, '', { 'aria-label': 'Reset the experiment' })), obs = h('div'), notes = h('textarea', { id: 'notes', rows: 3, maxlength: 3000, oninput: () => { p.notes = notes.value; STORE.save(); } }); notes.value = p.notes;
      const rec = h('button', { type: 'button', class: 'btn main', onclick: record }, 'Record observation');
      fill(box, h('details', { class: 'steps', open: true }, h('summary', {}, 'Procedure'), h('ol', {}, e.steps.map(t => h('li', {}, t)))),
        e.sim ? [top, host] : null, h('section', { class: 'part' }, h('h2', {}, 'Observations'), h('p', {}, e.sim ? 'Press the button to save the current result of the experiment above. Record at least one.' : 'Write what you observed below, then record it.'), h('div', { class: 'row' }, rec), obs,
          h('div', { class: 'field' }, h('label', { for: 'notes' }, 'My notes'), notes)), next('quiz', 'Go to the post-test'));
      mount(); list();
      function mount() {
        if (e.sim && SIMS[e.sim]) { APP.sim = SIMS[e.sim](host, { get: () => p.work, set: v => { p.work = v; STORE.save(); } }); top.hidden = !!APP.sim.ownReset; } // ownReset: the simulator has its own way back to the start
        else if (e.sim) fill(host, h('p', { class: 'warn' }, `The simulator "${e.sim}" is not installed.`));
      }
      function reset() { // starts the simulator again in a new box, so nothing from the old run can reach it
        const old = host; stopSim(); host = h('div', { class: 'sim', style: `min-height:${old.offsetHeight}px` }); old.replaceWith(host); mount();
        requestAnimationFrame(() => { host.style.minHeight = ''; }); UI.toast('Experiment reset. Your recorded observations are kept.');
      }
      async function record() {
        const o = APP.sim ? APP.sim.observe() : (!e.sim && notes.value.trim() && { row: { Observation: notes.value.trim().slice(0, 400) } });
        if (!o) { UI.toast((APP.sim && APP.sim.missing) || (e.sim ? 'Run the experiment first, then record.' : 'Write your observation first.')); return; }
        if (p.observations.length >= 20) { UI.toast('You can keep 20 observations. Remove one first.'); return; }
        p.observations.push({ at: Date.now(), row: Object.fromEntries(Object.entries(o.row).map(([k, v]) => [k, String(v)])) });
        if (o.canvas && o.canvas.then) o.canvas = await o.canvas;
        if (o.canvas) { const k = Math.min(1, 640 / o.canvas.width), t = document.createElement('canvas'), g = t.getContext('2d'); t.width = o.canvas.width * k; t.height = o.canvas.height * k; g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, t.height); g.drawImage(o.canvas, 0, 0, t.width, t.height); p.figure = { src: t.toDataURL('image/jpeg', .8), w: t.width, h: t.height }; }
        UI.toast(STORE.save() ? 'Observation recorded.' : 'Recorded for now, but this browser is blocking storage. Download your report before you leave.'); list(); bar();
      }
      function list() {
        fill(obs, p.observations.length ? h('ol', { class: 'obs' }, p.observations.map((o, i) => h('li', {}, h('dl', {}, Object.entries(o.row).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))), UI.btn('Remove', () => { p.observations.splice(i, 1); STORE.save(); list(); bar(); }, 'link')))) : h('p', { class: 'hint' }, 'Nothing recorded yet.'));
      }
    }

    // Pre-test (checks what you already know, not graded) and post-test (graded).
    function quiz(before) {
      const Q = before ? e.pre || [] : e.quiz, z = before ? p.pre = p.pre || { answers: {}, score: null } : p, done = z.score != null, form = h('form', { class: 'quiz', onsubmit: ev => { ev.preventDefault(); mark(); } });
      const order = Q.map((q, i) => { const r = PROC.rng([...(STORE.data.student.id + e.id + (before ? 'p' : '') + i + (z.tries || 0))].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)), a = q.o.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; });
      Q.forEach((q, i) => form.append(h('fieldset', { disabled: done }, h('legend', {}, `${i + 1}. ${q.q}`), order[i].map(k => {
        const mine = z.answers[i] === k, cls = done ? (k === q.a ? 'right' : mine ? 'wrong' : '') : '';
        return h('label', { class: cls }, h('input', { type: 'radio', name: 'q' + i, value: k, checked: mine, onchange: () => { z.answers[i] = k; STORE.save(); } }), h('span', {}, q.o[k], done && k === q.a && h('b', {}, ' Correct answer'), done && mine && k !== q.a && h('b', {}, ' Your answer')));
      }), done && h('p', { class: 'why' }, q.why))));
      if (!done) form.append(h('div', { class: 'row end' }, before && UI.btn('Skip', () => go('lab')), h('button', { class: 'btn main' }, 'Submit answers')));
      fill(box, h('h2', {}, before ? 'Pre-test' : 'Post-test'), done ? h('p', { class: before || z.score >= PASS ? 'good' : 'warn', role: 'status' }, `You scored ${z.score} of ${Q.length}. ` + (before ? 'This score does not count. Read the explanations before you start.' : z.score >= PASS ? 'Passed.' : `You need ${PASS}. Read the explanations, then try again.`)) : h('p', {}, before ? 'A quick check of what you already know. It is not graded.' : `You need ${PASS} correct answers to pass. You can try again.`), form,
        done && h('div', { class: 'row end' }, UI.btn('Try again', () => { z.answers = {}; z.score = null; z.tries = (z.tries || 0) + 1; STORE.save(); draw(); }), before ? UI.btn('Go to the experiment', () => go('lab'), 'main') : UI.btn('Go to the report', () => go('report'), 'main')));
      function mark() {
        const left = Q.findIndex((_, i) => z.answers[i] == null); if (left >= 0) { UI.toast(`Question ${left + 1} is not answered yet.`); form.children[left].scrollIntoView({ block: 'center' }); return; }
        z.score = Q.filter((q, i) => z.answers[i] === q.a).length; STORE.save(); go(before ? 'pre' : 'quiz');
      }
    }

    function report() {
      const u = STORE.data.student, q = STORE.state(e.id, PASS);
      const inp = (id, label, k, ac) => h('div', { class: 'field' }, h('label', { for: id }, label), h('input', { id, type: 'text', maxlength: 80, value: u[k], autocomplete: ac, oninput: ev => { u[k] = ev.target.value; STORE.save(); } }));
      const con = h('textarea', { id: 'conclusion', rows: 5, maxlength: 4000, oninput: () => { p.conclusion = con.value; STORE.save(); bar(); } }); con.value = p.conclusion;
      const last = p.observations[p.observations.length - 1];
      fill(box, h('h2', {}, 'Result'), last ? h('p', {}, `You recorded ${p.observations.length} observation${p.observations.length > 1 ? 's' : ''}. Latest: ` + Object.entries(last.row).map(([k, v]) => `${k}: ${v}`).join('; ') + '.') : h('p', { class: 'warn' }, 'No observation recorded yet. Run the experiment and record at least one.'),
        h('p', {}, p.score == null ? 'Post-test not submitted yet.' : `Post-test score: ${p.score} of ${e.quiz.length}.`), h('p', { class: q.done ? 'good' : 'hint' }, q.done ? 'Experiment completed.' : 'To complete this experiment, record one observation and pass the post-test.'),
        h('h2', {}, 'Conclusion'), h('div', { class: 'field' }, h('label', { for: 'conclusion' }, e.conclusionHint || 'What did you learn?'), con),
        (e.viva || []).length ? [h('h2', {}, 'Viva questions'), h('p', {}, 'Answer aloud first, then open the model answer.'), h('div', { class: 'viva' }, e.viva.map(v => h('details', {}, h('summary', {}, v[0]), h('p', {}, v[1]))))] : null,
        h('h2', {}, 'Download the report'), h('div', { class: 'two' }, inp('sname', 'Your name', 'name', 'name'), inp('sroll', 'Roll number', 'roll', 'off')),
        h('p', { class: 'hint' }, STORE.backend.ok ? 'Your name, roll number, progress and post-test scores are shared with your college server.' : 'Your name and results stay in this browser.'),
        h('div', { class: 'row' }, UI.btn('Download PDF', () => REPORT.pdf(e, p, u), 'main'), UI.btn('Download web page', () => REPORT.html(e, p, u))));
    }

    fill(main, h('section', { class: 'band' }, h('div', { class: 'wrap' }, h('a', { href: '#dashboard', class: 'back' }, '← All experiments'), h('h1', {}, e.title), h('p', {}, `${e.level} · about ${e.minutes} minutes`), nav)), box);
    draw();
  }
  function stopSim() { if (APP.sim && APP.sim.destroy) APP.sim.destroy(); APP.sim = null; }

  // ---------- routing ----------
  APP.route = () => {
    stopSim(); const id = location.hash.slice(1), e = APP.visible().find(q => q.id === id);
    if (id === 'admin') ADMIN.open(main); else if (e) { const q = STORE.state(id, PASS); experiment(e, STORE.data.progress[id] && STORE.data.progress[id].read && !q.done ? 'lab' : 'learn'); } else dashboard();
    document.title = (id === 'admin' ? 'Admin' : e ? e.title : C.title) + (e || id === 'admin' ? ' | ' + C.title : ''); if (APP.started) document.getElementById('top').scrollIntoView(); APP.started = true;
  };

  // ---------- start ----------
  (async () => {
    document.getElementById('brand').textContent = C.product; document.querySelectorAll('.logo img').forEach(i => { i.src = C.logo; i.alt = C.institution; }); document.getElementById('foot').textContent = `${C.title}. Progress is saved in this browser.`; document.getElementById('adminlink').hidden = !C.showAdminLink;
    await Promise.all([APP.loadContent(), STORE.connect()]);
    window.addEventListener('hashchange', APP.route); APP.route(); if (STORE.backend.ok) STORE.sync();
    // Tell the parent page our height, for automatic iframe sizing (see embed.js).
    if (window.parent !== window) { let last = 0; new ResizeObserver(() => { const n = Math.ceil(document.getElementById('top').getBoundingClientRect().height); if (n !== last) { last = n; window.parent.postMessage({ type: 'mentric-automation-lab:height', height: n }, '*'); } }).observe(document.getElementById('top')); }
  })();
})();
