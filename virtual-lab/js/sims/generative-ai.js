/* Experiment 7: a real (tiny) next-word model, a prompt lab with simulated or live answers, and prompt exercises. */
SIMS['generative-ai'] = host => {
  const { h, fill } = UI; let last = null, alive = true;
  // ---------- 1. next-word model ----------
  const lm = new ML.NGram().fit(DATASETS.CORPUS), r = Math.random;
  const txt = h('input', { id: 'x7n', type: 'text', maxlength: 80, value: 'the model', autocomplete: 'off', oninput: () => show() }), bars = h('div', { class: 'bars', 'aria-live': 'polite' }), made = h('ol', { class: 'made' });
  const temp = UI.slider({ id: 'x7t', label: 'Temperature', min: .1, max: 3, step: .1, value: 1, on: () => show() });
  function show() {
    const d = lm.dist(txt.value, temp.value);
    fill(bars, d ? [h('p', { class: 'hint' }, d.context === '^' ? 'Start of a sentence: which word comes first?' : `After "${d.context}", seen ${d.seen} times in the training sentences:`), d.items.slice(0, 8).map(i => h('div', { class: 'bar' }, h('button', { type: 'button', onclick: () => { if (i.word !== '.') { txt.value = (txt.value.trim() + ' ' + i.word).trim(); show(); } } }, i.word === '.' ? '(end)' : i.word), h('span', { class: 'track' }, h('i', { style: `width:${i.p * 100}%` })), h('b', {}, UI.pct(i.p))))]
      : h('p', {}, 'This model has never seen that last word, so it cannot continue. Try "the student" or "good data".'));
  }
  function gen() {
    let t = txt.value.trim(), n = 0; if (!lm.dist(t, 1)) { UI.toast('The model does not know the last word.'); return; }
    while (n++ < 14) { const d = lm.dist(t, temp.value); if (!d) break; const w = lm.sample(d, r); if (w === '.') break; t = (t + ' ' + w).trim(); }
    made.prepend(h('li', {}, `${t}. `, h('small', {}, `temperature ${temp.value}`))); while (made.children.length > 6) made.lastChild.remove();
    last = { Activity: 'Next-word model', Input: txt.value.trim() || '(empty)', Setting: 'Temperature ' + temp.value, Output: t + '.' };
  }
  // ---------- 2. prompt lab ----------
  const CHECK = [
    ['role', 'Role', /\b(you are|act as|as an? (expert|teacher|tutor|engineer|professor|coach)|pretend|imagine you)/i, 'Say who the AI should be: "You are a physics tutor."'],
    ['task', 'Task', /\b(explain|write|list|compare|describe|summari[sz]e|solve|create|give|define|translate|generate|design|outline|teach|suggest|rewrite)\b/i, 'Use an action word: explain, compare, list, write.'],
    ['context', 'Context', /\b(for (a|an|my|the|first|second|third|school|college|beginners?|students?|children|engineering)\b|first[- ]year|beginners?|class \d+|who (know|has|have|is|are)|audience)/i, 'Say who it is for: "for a first-year student".'],
    ['format', 'Format', /\b(bullets?|points?|table|steps?|numbered|paragraphs?|list of|headings?|email|dialogue|json)\b/i, 'Say how it should look: "in bullet points", "as a table".'],
    ['length', 'Length', /\b(\d+|two|three|four|five|six)\s+([\w-]+\s+)?(words?|sentences?|points?|lines?|bullets?|steps?|examples?|paragraphs?)\b|\b(short|brief|briefly)\b/i, 'Give a limit: "in 4 points", "under 100 words".']];
  const audit = t => CHECK.map(c => ({ id: c[0], name: c[1], ok: c[2].test(t), tip: c[3] }));
  const TOPICS = [
    { k: /ohm|resist|voltage/i, n: "Ohm's law", s: ["Ohm's law says that the current through a conductor is proportional to the voltage across it, if the temperature stays the same.", 'The formula is V = I × R.', 'V is voltage in volts, I is current in amperes and R is resistance in ohms.', 'If the voltage doubles and the resistance stays the same, the current doubles.', 'For example, 12 V across 4 Ω gives a current of 3 A.', 'Diodes and filament lamps do not follow it over their full range.'], e: 'Think of water in a pipe: voltage is the pressure, current is the flow, and resistance is how narrow the pipe is.' },
    { k: /recurs/i, n: 'Recursion', s: ['Recursion is when a function calls itself to solve a smaller version of the same problem.', 'Every recursive function needs a base case that stops the calls.', 'The recursive case must move closer to the base case each time.', 'For example, factorial(4) = 4 × factorial(3), and factorial(0) = 1.', 'Each call uses memory on the call stack, so very deep recursion can fail.', 'Any recursion can also be written with a loop and a stack.'], e: 'Think of a queue: to learn your position, ask the person ahead for theirs and add one.' },
    { k: /machine learning|\bml\b/i, n: 'Machine learning', s: ['Machine learning is a way of building programs that learn patterns from examples.', 'In supervised learning, each example has a correct label.', 'In unsupervised learning, the computer looks for groups without labels.', 'Data is split into training and test sets to check how the model does on new cases.', 'A model that memorises its training data is said to overfit.', 'Good data usually matters more than a complicated model.'], e: 'Think of learning to spot ripe mangoes: nobody gives you a formula, you improve by seeing many mangoes.' },
    { k: /neural|deep learning/i, n: 'Neural networks', s: ['A neural network is made of layers of simple units called neurons.', 'Each neuron multiplies its inputs by weights, adds a bias and applies an activation function.', 'Training compares the output with the correct answer and measures the loss.', 'Backpropagation finds how much each weight added to the loss.', 'Each weight then moves a small step to reduce the loss.', 'More layers can learn harder patterns but need more data and time.'], e: 'Think of a team passing notes: each person adds an opinion, and the team learns whose opinion to trust more.' },
    { k: /photosynth/i, n: 'Photosynthesis', s: ['Photosynthesis is how plants use light to make food.', 'It takes place in chloroplasts, which contain chlorophyll.', 'The plant uses carbon dioxide and water.', 'It produces glucose and releases oxygen.', 'The light reactions make ATP and NADPH.', 'The Calvin cycle uses them to build sugar.'], e: 'Think of a kitchen: sunlight is the stove, water and carbon dioxide are the ingredients, and glucose is the meal.' },
    { k: /gravity|newton|gravitation/i, n: 'Gravity', s: ['Gravity is the attraction between any two objects that have mass.', "Newton's formula is F = G·m₁·m₂ / r².", 'If the distance doubles, the force falls to one quarter.', 'Near the surface of the Earth, falling objects accelerate at about 9.8 m/s².', 'Mass stays the same everywhere, but weight changes with gravity.', 'Gravity keeps the Moon in orbit around the Earth.'], e: 'Think of a ball thrown harder and harder: thrown fast enough, it would keep falling around the Earth without landing. That is an orbit.' }];
  function simulate(t) { // chooses from prepared notes; it does not understand the prompt
    const a = Object.fromEntries(audit(t).map(c => [c.id, c.ok])), T = TOPICS.find(q => q.k.test(t));
    if (!T) return { used: 'no matching topic', el: [h('p', {}, 'Simulated mode has prepared notes on only six topics: ' + TOPICS.map(q => q.n).join(', ') + '. Include one of them in your prompt.')] };
    const NUM = { two: 2, three: 3, four: 4, five: 5, six: 6 }, mt = t.match(/\b(\d+|two|three|four|five|six)\s+(?:[\w-]+\s+)?(words?|sentences?|points?|lines?|bullets?|steps?)/i), n = mt && (NUM[mt[1].toLowerCase()] || +mt[1]);
    let S = T.s.slice(), el = []; const words = mt && /word/i.test(mt[2]);
    if (!a.task) S = S.slice(0, 1); else if (mt && !words) S = S.slice(0, Math.max(1, Math.min(6, n))); else if (/\b(short|brief)/i.test(t)) S = S.slice(0, 2);
    if (a.context) S = [T.e, ...S].slice(0, mt && !words ? S.length : 7);
    if (words) { let c = 0; S = S.filter(q => (c += q.split(/\s+/).length) <= n); if (!S.length) S = [T.s[0].split(/\s+/).slice(0, n).join(' ') + '…']; }
    if (a.role) el.push(h('p', {}, `Let us look at ${/^(Ohm|Newton)/.test(T.n) ? T.n : T.n.toLowerCase()} together.`));
    const f = /table/i.test(t) ? 'table' : /step|numbered/i.test(t) ? 'numbered list' : /bullet|point|list/i.test(t) ? 'bullet list' : 'paragraph';
    el.push(f === 'table' ? UI.table(['No.', T.n], S.map((q, i) => [i + 1, q])) : f === 'paragraph' ? h('p', {}, S.join(' ')) : h(f === 'bullet list' ? 'ul' : 'ol', {}, S.map(q => h('li', {}, q))));
    return { used: `topic "${T.n}", ${f}, ${S.length} line${S.length > 1 ? 's' : ''}` + (a.context ? ', simple comparison added for the reader' : '') + (a.role ? ', tutor opening added' : ''), el };
  }
  let mode = 'sim'; const live = STORE.backend.ai;
  const seg = UI.seg({ label: 'Answer source', value: mode, options: [['sim', 'Simulated'], ['live', 'Live AI', !live]], on: v => { mode = v; badge(); } }), bd = h('div');
  const badge = () => fill(bd, mode === 'live' ? UI.badge('live', `Answers come from ${STORE.backend.model || 'the connected AI model'}. Do not enter private information.`) : UI.badge('simulated', 'No AI model is used here. The lab picks from notes written in advance, so you can see how format and length change an answer.' + (live ? '' : ' Live AI turns on when your college connects an API key on its server.')));
  const pr = h('textarea', { id: 'x7p', rows: 4, maxlength: 2000, oninput: () => list() }); pr.value = 'You are a physics tutor. Explain Ohm\'s law to a first-year engineering student in 4 bullet points.';
  const ck = h('ul', { class: 'checklist' }), ans = h('div', { class: 'reply', 'aria-live': 'polite' });
  const list = () => fill(ck, audit(pr.value).map(c => h('li', { class: c.ok ? 'ok' : '' }, h('b', {}, c.name + (c.ok ? ': found' : ': missing')), c.ok ? '' : ' ' + c.tip)));
  const send = UI.btn('Send prompt', async () => {
    const t = pr.value.trim(); if (!t) { UI.toast('Write a prompt first.'); return; }
    const parts = audit(t).filter(c => c.ok).map(c => c.name).join(', ') || 'none';
    if (mode === 'sim') { const a = simulate(t); fill(ans, h('h4', {}, 'Simulated answer'), a.el, h('p', { class: 'hint' }, 'What the simulator used: ' + a.used + '.')); last = { Activity: 'Prompt lab (simulated)', Input: t, Setting: 'Parts found: ' + parts, Output: a.used }; return; }
    send.disabled = true; fill(ans, h('p', {}, 'Waiting for the AI…'));
    try {
      const q = await fetch(STORE.api('/api/generate'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: t }) }), j = await q.json().catch(() => ({}));
      if (!q.ok) throw new Error(j.error || 'The AI service did not answer.'); if (!alive) return;
      fill(ans, h('h4', {}, 'AI answer'), h('p', { class: 'pre' }, j.text), h('p', { class: 'hint' }, `Written by ${j.model}. Check facts before you use them.`)); last = { Activity: 'Prompt lab (live AI)', Input: t, Setting: 'Parts found: ' + parts, Output: j.text.slice(0, 300) };
    } catch (e) { fill(ans, h('p', { class: 'warn' }, e.message + ' You can switch to Simulated.')); } finally { send.disabled = false; }
  }, 'main');
  // ---------- 3. exercises ----------
  const EX = [
    { t: 'Fix a vague prompt', w: 'Tell me about recursion', g: 'Rewrite it so that a first-year student gets a short answer in a clear format.', need: ['task', 'context', 'format', 'length'] },
    { t: 'Give the AI a role', w: 'neural network explain', g: 'Add a role, a clear task and a format.', need: ['role', 'task', 'format'] },
    { t: 'Ask for a comparison', w: 'supervised unsupervised learning difference', g: 'Ask for a comparison in a table, with a limit on length.', need: ['task', 'format', 'length'], extra: [/table/i, 'Ask for a table.'] },
    { t: 'Protect private data', w: 'Write a leave letter for Asha, roll 22CS1045, phone 98765 43210, for two days', g: 'Keep the task but remove the name, roll number and phone number. Use blanks such as [name].', need: ['task'], extra: [t => !/asha|22cs|\d[\d\s-]{6,}/i.test(t), 'A name, roll number or phone number is still there.'] }];
  const exEl = EX.map((e, i) => {
    const a = h('textarea', { id: 'x7e' + i, rows: 3, 'aria-label': 'Your version: ' + e.t }), o = h('p', { 'aria-live': 'polite' }); a.value = e.w;
    return h('details', { open: i === 0 }, h('summary', {}, e.t), h('p', {}, e.g), a, h('div', { class: 'row' }, UI.btn('Check my prompt', () => {
      const miss = audit(a.value).filter(c => e.need.includes(c.id) && !c.ok).map(c => `${c.name}: ${c.tip}`); if (e.extra && !(typeof e.extra[0] === 'function' ? e.extra[0](a.value) : e.extra[0].test(a.value))) miss.push(e.extra[1]);
      o.className = miss.length ? 'warn' : 'good'; o.textContent = miss.length ? 'Still missing. ' + miss.join(' ') : 'All required parts found. Now send it in the Prompt lab.'; if (!miss.length) last = { Activity: 'Exercise: ' + e.t, Input: a.value, Setting: 'Checklist', Output: 'All required parts found' };
    }), UI.btn('Copy to Prompt lab', () => { pr.value = a.value; list(); pr.scrollIntoView({ block: 'center' }); })), o);
  });
  host.append(
    h('section', { class: 'part' }, h('h3', {}, 'Next-word model'), UI.badge('real', 'A tiny language model trained in your browser on about 40 sentences written for this lab. Large models use far more data and neural networks, but the loop is the same: predict, pick, repeat.'),
      h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('label', { for: 'x7n' }, 'Text so far'), txt), temp.el, h('div', { class: 'row' }, UI.btn('Generate a sentence', gen, 'main'))), h('div', { class: 'stage' }, bars, made))),
    h('section', { class: 'part' }, h('h3', {}, 'Prompt lab'), seg.el, bd, h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('label', { for: 'x7p' }, 'Your prompt'), pr), h('div', { class: 'row' }, send, UI.btn('Weak prompt', () => { pr.value = "Ohm's law"; list(); }, 'chip')), h('p', { class: 'hint' }, 'Checklist (found by simple word rules, not by AI)'), ck), h('div', { class: 'stage' }, ans))),
    h('section', { class: 'part' }, h('h3', {}, 'Prompt exercises'), exEl));
  show(); list(); badge(); fill(ans, h('p', {}, 'The answer will appear here.'));
  return { observe: () => last && { row: last }, missing: 'Generate a sentence or send a prompt first, then record.', destroy() { alive = false; } };
};
