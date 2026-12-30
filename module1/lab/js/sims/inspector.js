/* Lesson 1.5: the learner and an AI inspect the same 30 items, then work as a team. */
SIMS.inspector = host => {
  const { h, fill, btn } = UI, N = 30;
  const B = {
    civil: ['Civil', 'concrete surface', 'a crack', 'Damp stains are harmless.'], mechanical: ['Mechanical', 'machined ring', 'a scratch', 'Oil spots are harmless.'], electrical: ['Electrical', 'solar panel', 'a dead, darker cell', 'A shadow across the panel is harmless.'],
    electronics: ['Electronics', 'circuit board', 'a missing or shifted chip', 'A paler chip is harmless.'], cs: ['Computer Science', 'payment', 'signs of fraud', 'A new payee or a large amount alone can be normal. Look for several signs together.']
  };
  let branch = 'civil', pace = 3, seed = 1 + Math.floor(Math.random() * 1e6), items, ans, at, began, mine, timer = 0, last = null, ai, limit = .8;
  const stage = h('div'), after = h('div', { class: 'sim', 'aria-live': 'polite' });
  const stop = () => { clearInterval(timer); timer = 0; };
  const view = q => {
    if (branch === 'cs') return h('div', { class: 'pay' }, h('b', {}, '₹' + q.amount.toLocaleString('en-IN')), h('span', {}, `Time: ${String(q.hour).padStart(2, '0')}:00`), h('span', {}, q.isNew ? 'New payee' : 'Known payee'), h('span', {}, `PIN tries: ${q.tries}`));
    const S = M1.S, c = h('canvas', { width: S, height: S, role: 'img', 'aria-label': 'Picture of a ' + B[branch][1] }), g = c.getContext('2d'), im = g.createImageData(S, S); q.px.forEach((v, i) => { im.data.set([v, v, v, 255], i * 4); }); g.putImageData(im, 0, 0); return c;
  };
  const picks = h('div', { class: 'controls' }, h('div', { class: 'field' }, h('span', { class: 'label' }, 'Your branch'), UI.seg({ label: 'Your branch', value: branch, options: Object.entries(B).map(([k, v]) => [k, v[0]]), on: v => { branch = v; intro(); } }).el),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Time for each item'), UI.seg({ label: 'Time for each item', value: pace, options: [[3, '3 seconds'], [6, '6 seconds'], [0, 'No limit']], on: v => { pace = v; intro(); } }).el));
  function intro() {
    stop(); fill(after); mine = null; const b = B[branch];
    const one = f => { const r = ML.rng(41); let q; do { q = branch === 'cs' ? M1.payment(r) : M1.item(branch, r); } while (q.faulty !== f || q.decoy || (f && q.t < .6) || (branch === 'cs' && f && !(q.isNew && q.tries > 2))); return q; };
    fill(stage, h('p', {}, `You will see ${N} ${b[1]}s, one at a time. Mark each one Good or Faulty. Look for ${b[2]}. ${b[3]}`), h('br'), h('div', { class: 'wrongs' }, h('figure', {}, view(one(0)), h('figcaption', {}, 'Good')), h('figure', {}, view(one(1)), h('figcaption', {}, 'Faulty'))), h('br'), h('div', { class: 'row' }, btn('Start inspecting', begin, 'main')));
  }
  function begin() { items = M1.make(branch, N, seed++); ans = []; at = 0; began = performance.now(); fill(after); next(); stage.scrollIntoView({ block: 'center' }); }
  function next() {
    stop(); if (at >= N) { finish(); return; }
    const bar = h('i', { style: 'width:100%' }), t0 = performance.now(), mark = v => { if (ans.length > at) return; ans.push(v); at++; next(); };
    const good = btn('Good', () => mark(0)), bad = btn('Faulty', () => mark(1));
    fill(stage, h('div', { class: 'item' }, h('p', { class: 'label' }, `Item ${at + 1} of ${N}`), view(items[at]), pace ? h('div', { class: 'time', 'aria-hidden': 'true' }, bar) : null, h('div', { class: 'row' }, good, bad), h('p', { class: 'hint' }, 'On a keyboard, press G for Good or F for Faulty.')));
    if (pace) timer = setInterval(() => { const q = (performance.now() - t0) / 1000 / pace; bar.style.width = Math.max(0, 100 - q * 100) + '%'; if (q >= 1) mark(null); }, 50);
    next.mark = mark;
  }
  const keys = e => { if (!items || at >= N || !stage.querySelector('.item') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase(); if (k === 'g') next.mark(0); else if (k === 'f') next.mark(1); };
  addEventListener('keydown', keys);
  const box = (title, r, note) => h('div', { class: 'score' }, h('h4', {}, title), h('strong', {}, `${r.right} of ${r.n} right`), h('p', {}, `${r.missed} fault${r.missed === 1 ? '' : 's'} missed, ${r.alarms} false alarm${r.alarms === 1 ? '' : 's'}`), h('p', { class: 'hint' }, note));
  function finish() {
    const sec = (performance.now() - began) / 1000, late = ans.filter(a => a == null).length; mine = M1.judge(items, ans);
    fill(stage, box('You', mine, `${sec.toFixed(0)} seconds${late ? `. ${late} not answered in time, so they were passed as good` : ''}`), h('br'), h('div', { class: 'row' }, btn('Let the AI inspect the same ' + N, () => runAI(sec), 'main'), btn('Inspect a new batch', begin)));
  }
  function runAI(sec) {
    const f = M1.trainInspector(branch); items.forEach(f); const t = performance.now(); ai = items.map(f); const ms = Math.max(.1, performance.now() - t), a = M1.judge(items, ai.map(p => +(p >= .5))), many = M1.make(branch, 300, 4242), big = M1.judge(many, many.map(q => +(f(q) >= .5)));
    const team = h('div', { class: 'sim' }), sl = UI.slider({ id: 'sure', label: 'Send an item to me if the AI is less sure than', min: 50, max: 99, step: 1, value: limit * 100, fmt: v => v + '%', on: v => { limit = v / 100; drawTeam(); } });
    const wrong = items.map((q, i) => i).filter(i => +(ai[i] >= .5) !== items[i].faulty);
    function drawTeam() {
      const sure = ai.map(p => Math.max(p, 1 - p)), mineToo = sure.map(p => p < limit), r = M1.judge(items, ai.map((p, i) => (mineToo[i] ? ans[i] : +(p >= .5)))), n = mineToo.filter(Boolean).length;
      last = { Branch: B[branch][0], 'Time for each item': pace ? pace + ' seconds' : 'No limit', Me: `${mine.right} of ${N} in ${sec.toFixed(0)} s`, 'The AI': `${a.right} of ${N}`, 'AI on 300 more': `${big.right} of 300`, Team: `${r.right} of ${N}, I checked ${n}` };
      fill(team, box('Team: AI, with your answer on the doubtful items', r, `You checked ${n} of ${N}. The AI handled the other ${N - n}.`));
    }
    fill(after, h('div', { class: 'pair' }, box('You', mine, `${sec.toFixed(0)} seconds`), box('The AI', a, `${ms < 1 ? 'less than 1' : ms.toFixed(0)} millisecond${ms < 2 ? '' : 's'} on this device`)),
      h('p', {}, `One batch of ${N} can be lucky. On 300 more items, the AI got ${big.right} right (faults missed: ${big.missed}, false alarms: ${big.alarms}).`),
      wrong.length ? h('div', {}, h('p', { class: 'label' }, 'Where the AI went wrong in your batch'), h('br'), h('div', { class: 'wrongs' }, wrong.map(i => h('figure', {}, view(items[i]), h('figcaption', {}, items[i].faulty ? 'Missed a fault' : 'False alarm'))))) : h('p', { class: 'good' }, 'The AI made no mistakes in your batch. Look at the 300 more items above before you trust it.'),
      h('section', { class: 'part' }, h('h3', {}, 'Work as a team'), h('p', {}, 'The AI says how sure it is. Doubtful items can go to a person. Move the slider and watch the team result.'), sl.el, team));
    drawTeam();
  }
  host.append(UI.badge('real', 'A real model trains in your browser on 160 labelled items. It measures how each item differs from a good one. All the items are made up for practice.'), picks, stage, after);
  intro();
  return { observe: () => last && { row: last }, missing: 'Inspect a batch, then let the AI inspect it too.', destroy() { stop(); removeEventListener('keydown', keys); } };
};
