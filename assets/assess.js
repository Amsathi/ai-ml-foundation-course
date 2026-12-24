/* Submission forms. evaluate(kind, answers) is a quick check in the student's browser: {score, max, parts:[{name, got, max, notes:[{ok, text}]}]}.
   When the student is signed in (see course.js), the course server saves the work and an AI marks it. The quick check is used when that is not possible. */
(() => {
const words = t => (t || '').match(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’.%-]*/gu) || [];
const norm = t => words((t || '').toLowerCase()).join(' ');
// enough different, word-like words (long a-z words need a vowel; short ones may be abbreviations; other scripts are accepted)
function real(t, min) {
  const w = words(t.toLowerCase()); if (w.length < min) return false;
  const like = w.filter(x => !/^[a-z]+$/.test(x) || x.length <= 4 || (x.length <= 22 && /[aeiouy]/.test(x))).length;
  return like / w.length >= 0.7 && (w.length < 6 || new Set(w).size / w.length >= 0.45);
}
function link(t) { try { const u = new URL(t.trim()); return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) && (u.pathname.length > 1 || u.search.length > 1); } catch (e) { return false; } }
const hasNum = t => /\p{N}/u.test(t || '');
const RISK = /\b(risks?|risky|limits?|limitations?|limited|bias(ed)?|unfair|privacy|private|wrong|errors?|mistakes?|fails?|failures?|false|miss(es|ed)?|unsafe|safety|danger(ous)?|expensive|costly|hack(ed|ers)?|leaks?|leaked|inaccurate|fake)\b/i;
function part(name, max) { const p = {name, max, got: 0, notes: []}; p.add = (ok, pts, good, fix) => { if (ok) p.got += pts; p.notes.push({ok: !!ok, text: ok ? good : fix}); return ok; }; return p; }

const MARK = {
  'case-study'(a) {
    const U = [1, 2, 3, 4, 5].map(n => ({n, where: a[`cs${n}where`] || '', prob: a[`cs${n}prob`] || '', fix: a[`cs${n}fix`] || '', data: a[`cs${n}data`] || '', src: a[`cs${n}src`] || ''}));
    const seen = {where: new Set(), prob: new Set(), fix: new Set(), src: new Set()};
    const fresh = (k, t) => { const v = k === 'src' ? t.trim().toLowerCase().replace(/[#?].*$/, '').replace(/\/$/, '') : norm(t); if (!v || seen[k].has(v)) return false; seen[k].add(v); return true; };
    const p1 = part('Five different uses', 5), p2 = part('Clear explanations', 5), p3 = part('Sources', 5), p4 = part('Your summary', 5);
    for (const u of U) {
      const w = fresh('where', u.where) && real(u.where, 1);
      p1.add(w, 1, `Use ${u.n} is filled in.`, u.where.trim() ? `Use ${u.n} repeats another use, or is not clear. Name a different place, product or company.` : `Use ${u.n} is empty.`);
      const np = fresh('prob', u.prob), nf = fresh('fix', u.fix), miss = [];
      if (!(np && real(u.prob, 5))) miss.push('the problem'); if (!(nf && real(u.fix, 5))) miss.push('what the AI does'); if (!real(u.data, 2)) miss.push('the data');
      p2.add(!miss.length, 1, `Use ${u.n} explains the problem, the AI and the data.`, `Use ${u.n}: write more about ${miss.join(' and ')}, in your own words. Use at least 5 words for the problem and the AI.`);
      const ns = fresh('src', u.src);
      p3.add(ns && (link(u.src) || (!/^https?:|^www\./i.test(u.src.trim()) && real(u.src, 3))), 1, `Use ${u.n} has a source.`, !u.src.trim() ? `Use ${u.n} has no source.` : !ns ? `Use ${u.n} has the same source as another use.` : `Use ${u.n}: give the full link to the page (starting with https://), or the book's title and author.`);
    }
    const s = a.csSum || '', n = words(s).length, ok = real(s, 40);
    p4.add(ok && n >= 120 && n <= 180, 2, `Good length: ${n} words.`, ok && n >= 120 ? `Your summary has ${n} words. Cut it to 180 or fewer.` : `Your summary has ${n} words. Write 120 to 180 different, meaningful words.`);
    const key = u => new Set(words((u.where + ' ' + u.prob + ' ' + u.fix).toLowerCase()).filter(x => x.length > 4)), sw = new Set(words(s.toLowerCase()));
    p4.add(ok && U.some(u => [...key(u)].filter(x => sw.has(x)).length >= 3), 1, 'It is about one of your five uses.', 'Write about one of your five uses, and use the same names and words.');
    p4.add(ok && RISK.test(s), 2, 'It mentions a risk or a limit.', 'Add one risk or limit, such as bias, privacy or wrong answers.');
    return [p1, p2, p3, p4];
  },
  'capstone'(a) {
    const nb = a.notebook, seen = new Set(), own = (t, n) => { const v = norm(t); if (!real(t || '', n) || seen.has(v)) return false; seen.add(v); return true; };
    const num = t => /^\s*[^\p{L}]*\p{N}[\p{N}.,]*\s*(%|\p{L}{0,6})?\s*$/u.test(t || '');
    const p1 = part('Problem', 15), p2 = part('Data work', 20), p3 = part('Models', 25), p4 = part('Honest results', 20), p5 = part('Report and demo', 20), need = nb && nb.error ? nb.error : 'Add your notebook file (.ipynb).';
    p1.add(own(a.problem, 8), 5, 'The problem is stated.', 'Describe the problem in at least 8 words.');
    p1.add(own(a.user, 3), 5, 'You named who has the problem.', 'Say who has this problem, in at least 3 words.');
    p1.add(real(a.success || '', 4) && hasNum(a.success), 5, 'Your success measure has a number.', 'Give a success measure with a number, such as "finds at least 80% of failures".');
    p2.add(own(a.source, 3), 4, 'You said where the data came from.', 'Say where your data came from and how many rows it has.');
    p2.add(own(a.cleaning, 12), 4, 'You explained your cleaning.', 'Explain what you checked and cleaned, in at least 12 words.');
    const ch = nb && !nb.error ? Math.min(4, nb.charts) : 0; p2.got += ch * 2; p2.notes.push({ok: ch === 4, text: ch === 4 ? `Your notebook has ${nb.charts} charts.` : nb && !nb.error ? `Your notebook shows ${nb.charts} of 4 charts. Run every cell, then download it again.` : need});
    const cp = [1, 2, 3, 4].filter(i => own(a['cap' + i], 6)).length; p2.got += cp; p2.notes.push({ok: cp === 4, text: cp === 4 ? 'All four charts have a caption.' : `${cp} of 4 captions are complete. Write at least 6 words for each, and make each one different.`});
    const m = nb && !nb.error ? nb.models : []; p3.got += Math.min(2, m.length) * 5; p3.notes.push({ok: m.length >= 2, text: m.length >= 2 ? `Models found in your notebook: ${m.join(', ')}.` : nb && !nb.error ? `We found ${m.length} of 2 models in your notebook. Compare at least two.` : need});
    p3.add(nb && nb.fair, 5, 'Your notebook tests models on separate data.', nb && !nb.error ? 'We found no train/test split, cross-validation or (for clustering) silhouette score in your notebook.' : need);
    p3.add(num(a.base) && num(a.m1) && num(a.m2), 5, 'You gave scores for the baseline and two models.', 'Give a number for the baseline, model 1 and model 2.');
    p3.add(own(a.why, 15), 5, 'You explained your choice.', 'Explain why you chose the winner, in at least 15 words.');
    p4.add(nb && !nb.error && nb.code > 0 && nb.ran === nb.code, 4, 'Every code cell was run.', nb && !nb.error ? `${nb.ran} of ${nb.code} code cells were run. In Colab choose Runtime > Run all, then download again.` : need);
    p4.add(nb && !nb.error && nb.ran > 0 && nb.errors === 0, 4, 'No cell shows an error.', nb && !nb.error ? (nb.ran ? `${nb.errors} cell(s) show an error. Fix them and run again.` : 'No cell was run yet.') : need);
    p4.add(num(a.test), 5, 'You gave your final test score.', 'Give your final test score as a number.');
    const li = [1, 2].filter(i => own(a['lim' + i], 8)).length; p4.got += li * 2; p4.notes.push({ok: li === 2, text: li === 2 ? 'You named two limits.' : `${li} of 2 limits are complete. Write at least 8 words for each.`});
    const ins = [1, 2, 3].filter(i => own(a['ins' + i], 5) && hasNum(a['ins' + i])).length; p4.got += ins; p4.notes.push({ok: ins === 3, text: ins === 3 ? 'You gave three insights with numbers.' : `${ins} of 3 insights are complete. Each needs at least 5 words and a number.`});
    const n = words(a.summary).length; p5.add(real(a.summary || '', 80) && n <= 200, 5, `Your summary has a good length: ${n} words.`, `Your summary has ${n} words. Write 80 to 200 different, meaningful words.`);
    p5.add(own(a.rec, 12), 5, 'You made a recommendation.', 'Say what someone should do next, in at least 12 words.');
    p5.add(own(a.ai, 4), 5, 'You said how you used AI tools.', 'Say which AI tools you used and how you checked them. If you used none, write "I did not use AI tools".');
    const d = a.demo; p5.add(d >= 120 && d <= 315, 5, 'Your recording has the right length.', d ? `Your recording is ${Math.floor(d / 60)} min ${Math.round(d % 60)} s. Make it 2 to 5 minutes long.` : 'Choose your demo recording. If it could not be read, save it as MP4 and try again.');
    return [p1, p2, p3, p4, p5];
  }
};
async function evaluate(kind, answers) {
  const parts = MARK[kind](answers).map(({name, got, max, notes}) => ({name, got, max, notes}));
  return {score: parts.reduce((s, p) => s + p.got, 0), max: parts.reduce((s, p) => s + p.max, 0), parts};
}
function readNotebook(text) {
  let j; try { j = JSON.parse(text); } catch (e) { return {error: 'This file is not a notebook. In Colab choose File > Download > Download .ipynb.'}; }
  if (!j || !Array.isArray(j.cells)) return {error: 'This file is not a notebook. In Colab choose File > Download > Download .ipynb.'};
  const src = c => [].concat(c.source || []).join('').split('\n').filter(l => !/^\s*#/.test(l)).join('\n');
  const cells = j.cells.filter(c => c.cell_type === 'code' && src(c).trim()), all = cells.map(src).join('\n'), out = cells.flatMap(c => c.outputs || []);
  const found = [...all.matchAll(/\b(\w*(?:Regression|Regressor|Classifier|SVC|SVR|NB|KMeans|DBSCAN|AgglomerativeClustering|GaussianMixture|IsolationForest|Ridge|Lasso|Sequential|ARIMA|YOLO))\s*\(/g)].map(m => m[1]).filter(x => !/^Dummy/.test(x));
  const models = [...new Set(found)]; const nets = found.filter(x => x === 'Sequential').length; if (nets > 1) models.push('second Sequential network');
  const LIMIT = 40000, plain = o => [].concat(o.text || (o.data && o.data['text/plain']) || (o.ename ? o.ename + ': ' + o.evalue : '')).join('');
  let body = '', cut = false;
  for (const [i, c] of cells.entries()) {
    const o = (c.outputs || []).map(o => plain(o) + (o.data && o.data['image/png'] ? '\n[a chart]' : '')).join('\n').trim();
    const t = `# Cell ${i + 1}\n${[].concat(c.source || []).join('')}\n${o ? '# Output\n' + (o.length > 1500 ? (cut = true, o.slice(0, 1500) + ' [output shortened]') : o) + '\n' : ''}\n`;
    if (body.length + t.length > LIMIT) { cut = true; break; } body += t;
  }
  return {text: body, cut, code: cells.length, ran: cells.filter(c => c.execution_count != null || (c.outputs || []).length).length, errors: cells.filter(c => (c.outputs || []).some(o => o.output_type === 'error')).length,
    charts: out.filter(o => o.data && (o.data['image/png'] || o.data['image/svg+xml'] || o.data['application/vnd.plotly.v1+json'])).length, models,
    fair: /train_test_split|cross_val|cross_validate|TimeSeriesSplit|KFold|GridSearchCV|validation_split|validation_data|silhouette_score/.test(all)};
}
const duration = f => new Promise(r => { const v = document.createElement('video'), u = URL.createObjectURL(f), end = d => { clearTimeout(t); URL.revokeObjectURL(u); r(d); }, t = setTimeout(() => end(0), 8000); v.preload = 'metadata';
  v.onloadedmetadata = () => { if (v.duration === Infinity) { v.ondurationchange = () => { if (isFinite(v.duration)) end(v.duration); }; v.currentTime = 1e7; } else end(v.duration || 0); }; v.onerror = () => end(0); v.src = u; });

const BY = {ai: 'Marked by AI', teacher: 'Marked by your teacher', check: 'Quick check'};
function mount(form) {
  const kind = form.dataset.assess, KEY = form.dataset.key, box = form.querySelector('.result2'), btn = form.querySelector('[type=submit]');
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const draft = get(KEY) || {}, F = [...form.querySelectorAll('input:not([type=file]),textarea')];
  const count = i => { const o = form.querySelector(`[data-count="${i.id}"]`); if (o) o.textContent = words(i.value).length + ' words'; };
  F.forEach(i => { i.value = typeof draft[i.id] === 'string' ? draft[i.id] : ''; count(i); i.addEventListener('input', () => { draft[i.id] = i.value; put(KEY, draft); count(i); }); });
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function show(r, h, fresh) {
    box.replaceChildren(); box.hidden = false;
    const top = el('div', 'rtop'); top.append(el('b', 'rsc', `${r.score} / ${r.max}`), el('span', '', [BY[r.by] || BY.check, h && `Attempt ${h.n}`, h && `Best score ${h.best} / ${r.max}`, r.when].filter(Boolean).join(' · '))); box.append(top);
    if (r.lead) box.append(el('p', 'rlead', r.lead));
    const pc = r.score / r.max; box.append(el('p', '', r.summary ? r.summary : pc === 1 ? 'Everything we can check is complete. Well done.' : pc >= .75 ? 'Strong work. Fix the marked points to raise your score.' : pc >= .5 ? 'A good start. Work through the marked points, then submit again.' : 'Not finished yet. Work through the marked points, then submit again.'));
    r.parts.forEach(p => { const d = el('details', 'rpart'), s = el('summary'); s.append(el('span', '', p.name), el('b', '', `${p.got} / ${p.max}`)); d.append(s); if (p.got < p.max) d.open = true; const u = el('ul'); p.notes.forEach(n => { const li = el('li', n.ok ? 'yes' : 'fix', n.text); u.append(li); }); d.append(u); box.append(d); });
    box.append(el('p', 'rnote', r.by === 'teacher' ? 'Your teacher read your work and set these marks. The notes above are from the AI.' : r.by === 'ai' ? 'An AI marked this work, not a person. It can make mistakes, and it cannot open your links, see your charts or watch your recording. If a mark looks wrong, tell your teacher.' : 'This score comes from an automatic check. It looks at whether your work is complete, long enough, not repeated, and has the right parts. It cannot tell whether your facts are true or your ideas are good, so read your work once more yourself.'));
    const b = el('button', '', 'Download my result'); b.type = 'button'; b.addEventListener('click', () => {
      const t = [form.dataset.title, r.when, `Score: ${r.score} / ${r.max} (${BY[r.by] || BY.check}${h ? ', attempt ' + h.n : ''})`, '', ...r.parts.flatMap(p => [`${p.name}: ${p.got} / ${p.max}`, ...p.notes.map(n => (n.ok ? '  [ok]  ' : '  [fix] ') + n.text), '']), 'MY ANSWERS', '', ...F.flatMap(i => [form.querySelector(`label[for="${i.id}"]`).textContent, '  ' + (i.value || '-'), ''])].join('\n');
      const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([t], {type: 'text/plain'})); l.download = kind + '-result.txt'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); });
    box.append(b); if (fresh) { box.focus({preventScroll: true}); box.scrollIntoView({block: 'start'}); }
  }
  const last = get(KEY + '-result'); if (last && last.r) show(last.r, last.h, false);
  const course = () => window.Course && window.Course.on ? window.Course : null, when = d => new Date(d).toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'});
  const fromServer = w => ({r: {score: w.score, max: w.max, parts: w.parts, by: w.by, summary: w.summary, when: when(w.when), lead: w.waiting ? 'Your newest work is saved and is waiting to be marked. These are the marks for your work before that.' : ''}, h: {n: w.markedN, best: w.best}});
  function sync(p, fresh) { const w = p && p.work && p.work[kind]; if (!w || w.score == null) return false; const x = fromServer(w); put(KEY + '-result', x); show(x.r, x.h, fresh); return true; }
  let sending = false;
  addEventListener('load', () => { const c = course(); if (!c) return; if (c.me) sync(c.me.progress, false); c.listeners.push(p => { if (!sending) sync(p, false); }); });
  form.addEventListener('submit', async e => {
    e.preventDefault(); btn.disabled = true; const label = btn.textContent; btn.textContent = 'Checking…';
    try {
      const a = {}; F.forEach(i => a[i.id] = i.value);
      for (const f of form.querySelectorAll('input[type=file]')) { const x = f.files[0]; if (x) a[f.dataset.as] = f.dataset.as === 'demo' ? await duration(x) : x.size > 6e7 ? {error: 'This notebook file is too large. Clear very large outputs and try again.'} : readNotebook(await x.text()); }
      const r = await evaluate(kind, a), c = course(); r.by = 'check'; r.when = when(Date.now());
      if (c && !c.me) r.lead = 'This is only the quick check. To get your marks from the AI, sign in under "My progress" at the end of this page, then submit again.';
      else if (c) {
        const nb = a.notebook && !a.notebook.error ? a.notebook : null, answers = {}; F.forEach(i => answers[i.id] = i.value.trim());
        const facts = kind === 'capstone' ? {demoSeconds: Math.round(a.demo || 0), ...(nb && {chartsInNotebook: nb.charts, codeCells: nb.code, codeCellsRun: nb.ran, cellsWithErrors: nb.errors, separateTestData: nb.fair, modelsFound: nb.models, notebookShortened: nb.cut})} : {};
        const work = {work: kind, answers, facts, notebook: nb ? nb.text : '', check: {score: r.score, max: r.max}}, sig = JSON.stringify(work), old = get(KEY + '-sending'), rid = old && old.sig === sig ? old.rid : c.newId();
        put(KEY + '-sending', {sig, rid}); btn.textContent = 'AI is marking…'; box.hidden = false; box.replaceChildren(el('p', '', 'The AI is reading your work. This usually takes a few seconds, but it can take two minutes when many students submit. Please keep this page open.'));
        let s = null; sending = true;
        try { s = await c.submit({...work, rid}); } catch (x) { r.lead = 'We could not reach the course server, so this is only the quick check. Your answers are safe on this device. Check your internet and submit again.'; }
        sending = false;
        if (s && s.ok) { if (!s.busy) put(KEY + '-sending', null); if (s.result && !s.result.waiting && sync({work: {[kind]: s.result}}, true)) { btn.disabled = false; btn.textContent = label; return; }
          r.lead = s.busy ? 'Your work is saved and the AI is still marking it. Open this page again in a few minutes. Until then, here is the quick check.' : 'Your work is saved, but the AI cannot mark it right now. You do not need to submit it again. Open this page later to see your marks. Until then, here is the quick check.'; }
        else if (s) r.lead = s.error + ' This is only the quick check.';
      }
      const before = (get(KEY + '-result') || {}).h || {n: 0, best: 0}, h = c && c.me ? {n: before.n, best: before.best} : {n: before.n + 1, best: Math.max(before.best, r.score)};
      if (c && c.me) show(r, null, true); else { put(KEY + '-result', {r, h}); show(r, h, true); }
    } catch (x) { box.hidden = false; box.textContent = 'Your work could not be checked. Your answers are still saved. Please try again.'; console.error(x); }
    btn.disabled = false; btn.textContent = label;
  });
}
window.CourseAssess = {evaluate, readNotebook, mount};
document.querySelectorAll('form[data-assess]').forEach(mount);
})();
