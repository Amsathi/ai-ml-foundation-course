/* Lesson 1.6: a hiring model learns from unfair past decisions. The learner audits it and repairs it. */
SIMS.hiring = host => {
  const { h, fill, btn } = UI, train = M1.people(600, 1), test = M1.people(1000, 2);
  const cols = new Set(M1.COLS.map(c => c[0])); let label = 'past', last = null, model = null; const tries = [];
  const NAMES = { past: 'Past decisions', fair: 'Fresh decisions based on skill' }, out = h('div', { class: 'sim', 'aria-live': 'polite' }), log = h('div');
  const rate = (y, g) => { const l = train.filter(p => p.gender === g); return ML.mean(l.map(p => p[y])); };
  const sample = UI.table(['Test score', 'Projects done', 'Gender', 'Career break', 'Past decision'], train.slice(4, 12).map(p => [p.score, p.exp, p.gender ? 'Woman' : 'Man', p.gap ? 'Yes' : 'No', p.past ? 'Hired' : 'Rejected']));
  const boxes = h('div', { class: 'checks' }, M1.COLS.map(([k, t]) => h('label', {}, h('input', { type: 'checkbox', checked: true, onchange: e => { e.target.checked ? cols.add(k) : cols.delete(k); } }), t)));
  const bar = (t, v) => h('div', { class: 'bar' }, h('span', {}, t), h('div', { class: 'track' }, h('i', { style: `width:${v * 100}%` })), h('span', {}, UI.pct(v)));
  function run() {
    const use = M1.COLS.map(c => c[0]).filter(k => cols.has(k)); if (!use.length) { UI.toast('Keep at least one column.'); return; }
    if (!cols.has('score') && !cols.has('exp')) { UI.toast('Keep the test score or the projects. The AI needs some measure of skill.'); return; }
    model = M1.trainHiring(train, use, label); const a = M1.audit(model, test), gap = Math.round(Math.abs(a.gap) * 100), names = M1.COLS.filter(c => cols.has(c[0])).map(c => c[1]).join(', ');
    // Same person twice: only the gender changes, and the career break stays "no".
    const pts = gap + (gap === 1 ? ' point' : ' points'), twin = { score: 66, exp: 4, gap: 0 }, man = model({ ...twin, gender: 0 }), woman = model({ ...twin, gender: 1 });
    last = { 'Columns used': names, 'Learned from': NAMES[label], 'Men shortlisted': UI.pct(a.men), 'Women shortlisted': UI.pct(a.women), Gap: pts, 'Agrees with skill': UI.pct(a.skill) };
    tries.unshift([names, NAMES[label], UI.pct(a.men), UI.pct(a.women), pts]);
    fill(out, h('div', { class: 'bars' }, h('h4', {}, 'Share of applicants the AI shortlists'), bar('Men', a.men), bar('Women', a.women)),
      UI.stats([['Gap', pts], ['Agrees with skill', UI.pct(a.skill), 'of 1,000 new applicants']]),
      h('p', { class: gap <= 5 ? 'good' : 'warn' }, gap <= 5 ? 'The gap is small now. In this practice data, men and women have the same skills, so a fair model should shortlist them about equally.'
        : cols.has('gender') ? 'Men and women have the same skills here, but the AI copies the unfair pattern in the past decisions.' : 'The AI cannot see gender, yet a gap remains. Which other column gives it a hint?'),
      h('div', {}, h('h4', {}, 'The same person, twice'), h('p', {}, 'Test score 66, 4 projects, no career break. Only the gender is different.'), h('br'), h('div', { class: 'bars' }, bar('As a man', man), bar('As a woman', woman)), h('p', { class: 'hint' }, 'The bars show how strongly the AI wants to shortlist this person.')));
    fill(log, h('h3', {}, 'Your tries'), UI.table(['Columns', 'Learned from', 'Men', 'Women', 'Gap'], tries));
  }
  host.append(UI.badge('real', 'A real model trains in your browser. The 600 past applicants and 1,000 new ones are made up. We gave men and women the same skills, and made the past decisions unfair on purpose.'),
    h('section', { class: 'sim' }, h('h3', {}, 'The past records'), sample, h('p', {}, `These are 8 of 600 records. The company hired ${UI.pct(rate('past', 0))} of the men and ${UI.pct(rate('past', 1))} of the women.`)),
    h('section', { class: 'part' }, h('h3', {}, 'Build and check the hiring AI'), h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('span', { class: 'label' }, 'Columns the AI may use'), boxes),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Decisions it learns from'), UI.seg({ label: 'Decisions it learns from', value: label, options: Object.entries(NAMES), on: v => { label = v; } }).el), btn('Train and check for bias', run, 'main')), out)), log);
  fill(out, h('p', { class: 'hint' }, 'Train the AI to see its results here.'));
  return { observe: () => last && { row: last }, missing: 'Press "Train and check for bias" first.' };
};
