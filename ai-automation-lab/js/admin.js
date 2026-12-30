/* admin.js - view, add and edit experiments; completion statistics; student list when a backend is connected.
   Without a backend this page changes only the current browser, so it needs no password.
   With a backend, publishing and student data are protected on the server by ADMIN_TOKEN. */
(function () {
  'use strict';
  const { h, fill } = UI, PASS = window.LAB_CONFIG.passMark; let token = '', tab = 'exp';
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, clone = v => JSON.parse(JSON.stringify(v)), call = async (path, o = {}) => {
    const r = await fetch(STORE.api(path), Object.assign({}, o, { headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token } })), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'The server refused the request.'); return j;
  };
  window.ADMIN = {
    open(main) {
      const box = h('div', { class: 'wrap body' }), nav = h('div', { class: 'tabs' }), T = [['exp', 'Experiments'], ['stats', 'Statistics'], ['stud', 'Students'], ['pub', 'Publish']];
      const go = t => { tab = t; fill(nav, T.map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: () => go(k) }, l))); ({ exp, stats, stud, pub })[t](); };
      const save = l => { APP.list = l; if (!STORE.draft.set(l)) UI.toast('This browser is blocking storage. Export the file before you leave.'); };

      function exp() {
        fill(box, h('div', { class: 'head' }, h('h2', {}, `${APP.list.length} experiments`), UI.btn('Add experiment', () => edit(null), 'main')),
          h('p', {}, STORE.draft.get() ? 'You have unpublished changes. Only this browser can see them. Use Publish to share them.' : 'You are viewing the published version.'),
          h('ul', { class: 'manage' }, APP.list.map((e, i) => h('li', {}, h('div', {}, h('b', {}, `${e.no ? e.no + ' ' : ''}${e.title}`), h('small', {}, `${e.level}, ${e.minutes} min, ${e.sim ? 'simulator: ' + e.sim : 'no simulator'}, ${e.quiz.length} questions${e.hidden ? ', hidden from students' : ''}`)),
            h('div', { class: 'row' }, UI.btn('Edit', () => edit(i)), UI.btn('Up', () => { const l = clone(APP.list); [l[i - 1], l[i]] = [l[i], l[i - 1]]; save(l); exp(); }, '', { disabled: !i, 'aria-label': 'Move up: ' + e.title }), UI.btn(e.hidden ? 'Show' : 'Hide', () => { const l = clone(APP.list); l[i].hidden = !l[i].hidden; save(l); exp(); }, '', { 'aria-label': (e.hidden ? 'Show: ' : 'Hide: ') + e.title }))))));
      }
      function edit(i) {
        const e = i == null ? { id: '', no: '', module: '', job: '', apparatus: [], safety: [], standards: [], pre: [], viva: [], sim: '', icon: 'flask', title: '', level: 'Beginner', minutes: 20, summary: '', objective: '', outcomes: [], theory: '', steps: [], conclusionHint: '', quiz: Array.from({ length: 5 }, () => ({ q: '', o: ['', '', '', ''], a: 0, why: '' })) } : clone(APP.list[i]);
        const F = {}, f = (k, label, rows, hint) => { const n = h(rows ? 'textarea' : 'input', Object.assign({ id: 'ed-' + k }, rows ? { rows } : { type: k === 'minutes' ? 'number' : 'text', min: 1 })); n.value = k === 'viva' ? (e.viva || []).map(v => v.join(' | ')).join('\n') : Array.isArray(e[k]) ? e[k].join('\n') : e[k] ?? ''; F[k] = n; return h('div', { class: 'field' }, h('label', { for: 'ed-' + k }, label), hint && h('small', {}, hint), n); };
        const lvl = UI.select({ id: 'ed-level', label: 'Difficulty', value: e.level, options: ['Beginner', 'Intermediate', 'Advanced'].map(v => [v, v]) });
        const sim = UI.select({ id: 'ed-sim', label: 'Simulator', value: e.sim || '', options: [['', 'None (reading, notes and quiz)'], ...Object.keys(SIMS).map(k => [k, k])] });
        const ask = (list, tag, name) => list.map((q, n) => { const g = (v, l) => { const x = h('input', { type: 'text', 'aria-label': l }); x.value = v; return x; }, t = g(q.q, `${name} question ${n + 1}`), o = q.o.map((v, k) => g(v, `${name} question ${n + 1}, option ${k + 1}`)), r = q.o.map((_, k) => h('input', { type: 'radio', name: tag + n, checked: k === q.a, 'aria-label': `Option ${k + 1} is correct` })), w = g(q.why, `${name} explanation ${n + 1}`); return { get: () => ({ q: t.value.trim(), o: o.map(x => x.value.trim()), a: r.findIndex(x => x.checked), why: w.value.trim() }), el: h('fieldset', { class: 'qed' }, h('legend', {}, `${name} question ${n + 1}`), t, o.map((x, k) => h('div', { class: 'opt' }, r[k], x)), h('small', {}, 'Explanation shown after submitting'), w) }; });
        const Q = ask(e.quiz, 'c', 'Post-test'), B = ask(e.pre || [], 'b', 'Pre-test'), err = h('p', { class: 'error', role: 'alert' });
        const keep = () => {
          const v = k => F[k].value.trim(), lines = k => v(k).split('\n').map(x => x.trim()).filter(Boolean), quiz = Q.map(q => q.get()), pre = B.map(q => q.get()), viva = lines('viva').map(l => l.split('|').map(x => x.trim())), miss = [];
          [['title', 'title'], ['summary', 'short description'], ['objective', 'aim'], ['outcomes', 'learning outcomes'], ['theory', 'theory'], ['steps', 'procedure']].forEach(([k, l]) => { if (!v(k)) miss.push(l); });
          if (!(+v('minutes') > 0)) miss.push('time in minutes'); quiz.forEach((q, n) => { if (!q.q || q.o.some(x => !x) || q.a < 0 || !q.why) miss.push('post-test question ' + (n + 1)); }); pre.forEach((q, n) => { if (!q.q || q.o.some(x => !x) || q.a < 0 || !q.why) miss.push('pre-test question ' + (n + 1)); }); if (viva.some(x => x.length !== 2 || !x[0] || !x[1])) miss.push('viva (one line each: question | answer)');
          if (miss.length) { err.textContent = 'Please complete: ' + miss.join(', ') + '.'; return; }
          const l = clone(APP.list), n = Object.assign(e, { title: v('title'), summary: v('summary'), objective: v('objective'), theory: F.theory.value, conclusionHint: v('conclusionHint'), minutes: +v('minutes'), outcomes: lines('outcomes'), steps: lines('steps'), no: v('no'), module: v('module'), job: v('job'), apparatus: lines('apparatus'), safety: lines('safety'), standards: lines('standards'), viva, pre, level: lvl.value, sim: sim.value, quiz });
          if (i == null) { let id = n.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'experiment', b = id, c = 2; while (['admin', 'dashboard'].includes(id) || l.some(x => x.id === id)) id = b + '-' + c++; n.id = id; l.push(n); } else l[i] = n;
          save(l); UI.toast('Saved in this browser.'); exp(); document.getElementById('top').scrollIntoView();
        };
        fill(box, h('h2', {}, i == null ? 'New experiment' : 'Edit: ' + e.title), h('div', { class: 'two' }, f('no', 'Experiment number'), f('module', 'Module')), f('title', 'Title'), f('summary', 'Short description', 2), h('div', { class: 'two' }, lvl.el, f('minutes', 'Time in minutes')), sim.el, f('objective', 'Aim', 2), f('job', 'Workplace task', 2), f('apparatus', 'Apparatus', 4, 'One per line'), f('outcomes', 'Learning outcomes', 4, 'One per line'),
          f('theory', 'Theory', 14, 'Start a heading with ## and a list item with -'), f('safety', 'Safety', 3, 'One per line'), f('standards', 'Standards', 3, 'One per line'), f('steps', 'Procedure', 6, 'One per line'), f('conclusionHint', 'Conclusion prompt', 2), f('viva', 'Viva questions', 4, 'One per line: question | model answer'), h('h3', {}, 'Pre-test and post-test'), h('p', {}, 'Select the correct option. Options are shuffled for students.'), B.map(q => q.el), Q.map(q => q.el), err,
          h('div', { class: 'row end' }, i != null && UI.btn('Delete', async () => { if (await UI.confirm(`Delete "${e.title}" from the list?`, 'Delete')) { const l = clone(APP.list); l.splice(i, 1); save(l); exp(); } }), UI.btn('Cancel', exp), UI.btn('Save', keep, 'main'))); document.getElementById('top').scrollIntoView();
      }
      function stats() {
        const S = APP.visible().map(e => [e, STORE.state(e.id, PASS), STORE.data.progress[e.id]]), done = S.filter(q => q[1].done).length, sc = S.filter(q => q[2] && q[2].score != null).map(q => q[2].score / q[0].quiz.length);
        fill(box, h('h2', {}, 'This browser'), UI.stats([['Completed', `${done} of ${S.length}`], ['In progress', S.filter(q => q[1].started && !q[1].done).length], ['Average post-test score', sc.length ? UI.pct(mean(sc)) : 'none yet']]),
          UI.table(['Experiment', 'Progress', 'Records', 'Post-test'], S.map(([e, q, p]) => [e.title, q.pct + '%', p ? p.observations.length : 0, p && p.score != null ? `${p.score}/${e.quiz.length}` : '–'])),
          h('p', {}, 'Class figures are under Students when the server is connected.'), h('div', { class: 'row' }, UI.btn('Clear progress in this browser', async () => { if (await UI.confirm('Clear all progress saved in this browser? This cannot be undone.', 'Clear progress')) { STORE.reset(); stats(); } })));
      }
      const login = after => { const i = h('input', { type: 'password', id: 'tok', autocomplete: 'off' }), er = h('p', { class: 'error', role: 'alert' }); return h('form', { class: 'login', onsubmit: async ev => { ev.preventDefault(); token = i.value; try { await call('/api/admin/check'); after(); } catch (x) { token = ''; er.textContent = x.message; } } }, h('div', { class: 'field' }, h('label', { for: 'tok' }, 'Administrator token'), i), er, h('button', { class: 'btn main' }, 'Sign in')); };
      const offline = () => [h('p', {}, 'Student monitoring needs the optional server, which is not connected here.'), h('p', {}, 'Start the server in the "server" folder, or set apiBase in js/config.js. Then this page shows every student who entered a name, with progress, quiz scores and last activity.')];
      async function stud() {
        if (!STORE.backend.ok) return fill(box, h('h2', {}, 'Students'), offline()); if (!token) return fill(box, h('h2', {}, 'Students'), login(stud));
        fill(box, h('p', {}, 'Loading…')); let d; try { d = await call('/api/admin/progress'); } catch (x) { token = ''; return fill(box, h('p', { class: 'warn' }, x.message), login(stud)); }
        const L = APP.visible(), n = d.students.length, dn = (s, e) => (s.progress[e.id] || {}).done;
        const csv = () => { const q = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; UI.save('lab-progress.csv', new Blob(['\ufeff' + [['Name', 'Roll number', 'Completed', ...L.map(e => e.title + ' (post-test)'), 'Last active'], ...d.students.map(s => [s.name, s.roll, L.filter(e => dn(s, e)).length, ...L.map(e => (s.progress[e.id] || {}).score ?? ''), s.updated])].map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); };
        fill(box, h('div', { class: 'head' }, h('h2', {}, `${n} student${n === 1 ? '' : 's'}`), n ? UI.btn('Download CSV', csv) : null), n ? [h('h3', {}, 'Completion by experiment'), h('div', { class: 'bars' }, L.map(e => { const c = d.students.filter(s => dn(s, e)).length; return h('div', { class: 'bar wide' }, h('span', {}, e.title), h('span', { class: 'track' }, h('i', { style: `width:${c / n * 100}%` })), h('b', {}, `${c} of ${n}`)); })), h('h3', {}, 'Students'),
          UI.table(['Name', 'Roll number', 'Completed', 'Average post-test', 'Last active'], d.students.map(s => { const sc = Object.values(s.progress).map(v => v.score).filter(v => v != null); return [s.name, s.roll || '–', `${L.filter(e => dn(s, e)).length}/${L.length}`, sc.length ? (mean(sc)).toFixed(1) + '/5' : '–', new Date(s.updated).toLocaleString()]; }))] : h('p', {}, 'No student has entered a name yet.'),
          h('p', { class: 'hint' }, 'Names and scores are sent by the student\'s browser without a login. Use them for practice tracking, not for final marks.'));
      }
      function pub() {
        const imp = h('input', { type: 'file', id: 'imp', accept: '.json,application/json', onchange: async () => { try { const j = JSON.parse(await imp.files[0].text()); if (!Array.isArray(j.experiments) || !j.experiments.length || j.experiments.some(e => !e.id || !e.title || !Array.isArray(e.quiz) || !Array.isArray(e.steps) || !Array.isArray(e.outcomes))) throw 0; save(j.experiments); UI.toast('Imported into this browser.'); pub(); } catch (x) { UI.toast('This is not a valid content file.'); } } });
        const draft = STORE.draft.get();
        fill(box, h('h2', {}, 'Publish changes'), h('p', {}, draft ? 'This browser has unpublished changes.' : 'There are no unpublished changes.'),
          h('h3', {}, 'Without a server'), h('p', {}, 'Download the content file and upload it to your site as data/content.json. All students then see the new version.'), h('div', { class: 'row' }, UI.btn('Download content.json', () => UI.save('content.json', new Blob([JSON.stringify({ experiments: APP.list }, null, 2)], { type: 'application/json' })), 'main')),
          h('h3', {}, 'With the server'), !STORE.backend.ok ? h('p', {}, 'The server is not connected here.') : !token ? login(pub) : h('div', { class: 'row' }, UI.btn('Publish to all students', async () => { try { await call('/api/admin/content', { method: 'PUT', body: JSON.stringify({ experiments: APP.list }) }); STORE.draft.clear(); await APP.loadContent(); UI.toast('Published.'); pub(); } catch (x) { UI.toast(x.message); } }, 'main', { disabled: !draft })),
          h('h3', {}, 'Import or undo'), h('div', { class: 'field' }, h('label', { for: 'imp' }, 'Import a content file'), imp), h('div', { class: 'row' }, UI.btn('Discard unpublished changes', async () => { if (await UI.confirm('Discard all unpublished changes in this browser?', 'Discard')) { STORE.draft.clear(); await APP.loadContent(); pub(); } }, '', { disabled: !draft })));
      }
      fill(main, h('section', { class: 'band' }, h('div', { class: 'wrap' }, h('a', { href: '#dashboard', class: 'back' }, '← All experiments'), h('h1', {}, 'Admin'), h('p', {}, STORE.backend.ok ? 'Server connected' : 'Working in this browser only'), nav)), box); go(tab);
    }
  };
})();
