/* Experiment 7: a real (tiny) next-word model, weak and improved prompts side by side, a prompt lab with simulated or live answers, prompt exercises, and a hallucination check. */
(function () {
'use strict';
const { h, fill } = UI;
// The five parts of a prompt. The same number and colour is used in the theory and in the experiment.
const PARTS = [
  { id: 'role', name: 'Role', ask: 'Who should the AI act as?', does: 'Sets the way it explains. A tutor teaches, an engineer goes into detail.' },
  { id: 'task', name: 'Task', ask: 'What exactly should it do?', does: 'Uses an action word such as explain, compare or write. Without it, the AI has to guess what you want.' },
  { id: 'context', name: 'Context', ask: 'Who is it for, and what is the situation?', does: 'Sets the level. Without it, the answer may be too easy or too hard.' },
  { id: 'format', name: 'Format', ask: 'How should the answer look?', does: 'Asks for bullet points, a table or an email. Without it, you often get long paragraphs.' },
  { id: 'length', name: 'Length', ask: 'How long should it be?', does: 'Sets a limit, so the answer keeps only what matters.' }];
const num = id => PARTS.findIndex(q => q.id === id) + 1;
const coloured = segs => h('p', { class: 'prompt' }, segs.map(([id, t]) => [h('mark', { class: 'p-' + id }, t, h('sup', { 'aria-label': ` (${PARTS[num(id) - 1].name}) ` }, num(id))), ' ']));
const colourKey = () => h('ul', { class: 'pkey', 'aria-label': 'Colours of the five parts' }, PARTS.map((q, i) => h('li', {}, h('span', { class: 'p-' + q.id }, `${i + 1} ${q.name}`))));
const OHM = [['role', 'You are a physics tutor.'], ['task', "Explain Ohm's law with one worked example"], ['context', 'to a first-year engineering student who is new to circuits.'], ['format', 'Answer in 4 bullet points,'], ['length', 'using less than 80 words in total.']];
const bullets = a => () => h('ul', {}, a.map(t => h('li', {}, t))), paras = a => () => a.map(t => h('p', {}, t));

const PAIRS = [
  { name: "Explain a topic: Ohm's law", weak: "Ohm's law", good: OHM,
    bad: paras(["Ohm's law is a fundamental principle in physics and electrical engineering. It is named after the German physicist Georg Simon Ohm and describes the relationship between voltage, current and resistance.", 'It is used in many areas, including circuit design, power systems and electronics. It can be written in several forms, and there are versions for alternating current and for materials.', 'Would you like to know about its history, formula, applications or limitations?']),
    reply: bullets(['Voltage pushes current through a circuit, like pressure pushes water through a pipe. Resistance slows the flow.', 'The formula is V = I × R, in volts, amperes and ohms.', 'Example: a 12 V battery across a 4 Ω resistor gives I = 12 ÷ 4 = 3 A.', 'If the voltage doubles and the resistance stays the same, the current doubles.']),
    fault: 'The AI had to guess. It describes the law but never gives the formula, and it ends by asking what you wanted.', fixed: 'The student gets the idea, the formula and a worked example, ready to study.',
    why: { role: 'the response teaches. It starts with an everyday comparison, as a tutor would.', task: 'the response explains the law and works out an example, instead of only describing it.', context: 'the response stays at the level of a beginner and leaves out alternating current.', format: 'the response is 4 separate points that are easy to revise.', length: 'the response keeps only the main points and drops the history.' } },
  { name: 'Write an email: more time for a project', weak: 'Write a mail to sir about project', good: [['role', 'You are a polite engineering student.'], ['task', 'Write an email asking to submit my project report on Friday instead of Tuesday.'], ['context', 'It is for my project guide, who knows that our sensor arrived late.'], ['format', 'Give a subject line and two short paragraphs,'], ['length', 'in less than 80 words.']],
    bad: paras(['Dear Sir,', 'I hope this email finds you well. I am writing to you regarding the project. I would like to discuss it with you at your convenience.', 'Please let me know a suitable time. Thank you for your support.', 'Yours sincerely,', '[Your name]']),
    reply: paras(['Subject: Request to submit the project report on Friday', 'Dear Professor,', 'As you know, our sensor arrived late, and this has delayed our project. May I please submit the report on Friday instead of Tuesday?', 'I am sorry for the delay. Thank you for your guidance and support.', 'Yours sincerely,', '[Your name]']),
    fault: 'The email is polite but says nothing. The AI did not know the request, so it wrote a general one.', fixed: 'The request, the reason and the new day are all clear. You can check it, add your name and send it.',
    why: { role: 'the response is polite and suits a student writing to a teacher.', task: 'the response makes the exact request: Friday instead of Tuesday.', context: 'the response gives the real reason. The AI could not have known about the sensor.', format: 'the response has a subject line and two short paragraphs, ready to send.', length: 'the response is short, so a busy teacher can read it quickly.' } },
  { name: 'Compare two ideas: supervised and unsupervised learning', weak: 'supervised unsupervised learning', good: [['role', 'You are a machine learning teacher.'], ['task', 'Compare supervised and unsupervised learning'], ['context', 'for a beginner who has not studied AI before.'], ['format', 'Use a table with rows for data, goal and example.'], ['length', 'Keep each cell under 10 words.']],
    bad: paras(['Supervised and unsupervised learning are two main types of machine learning. Supervised learning uses labelled datasets to train algorithms such as linear regression, support vector machines and random forests.', 'Unsupervised learning analyses unlabelled datasets using methods such as k-means, hierarchical clustering and principal component analysis. Both have advantages and disadvantages, and the choice depends on your data and your problem.']),
    reply: () => UI.table(['', 'Supervised', 'Unsupervised'], [['Data', 'Examples with the correct answers', 'Examples without answers'], ['Goal', 'Predict the answer for new data', 'Find groups or patterns'], ['Example', 'Marking an email as spam or genuine', 'Grouping customers by what they buy']]),
    fault: 'The facts are right, but the paragraphs list methods a beginner has not met, and the difference is hard to find.', fixed: 'The difference can be read row by row, in simple words.',
    why: { role: 'the response picks everyday examples, as a teacher would.', task: 'the response compares the two on the same points, instead of describing each one separately.', context: 'the response uses simple words and leaves out names such as principal component analysis.', format: 'the response is a table, so the difference is clear in each row.', length: 'the response has short cells that can be read at once.' } }];

// [sentence, is it false?, the fact and how to check it]
const CLAIMS = [
  { name: "Ohm's law", ask: "Who discovered Ohm's law?", lesson: 'Check names, dates and prizes first. AI often gets such details wrong.', say: [
    ["Ohm's law is named after the German physicist Georg Simon Ohm.", 0, 'Any physics textbook confirms this.'],
    ['He published it in 1827.', 0, 'It appeared in his book on electric circuits that year.'],
    ['For this work he won the Nobel Prize in Physics in 1901.', 1, 'Ohm died in 1854. The first Nobel Prize in Physics, in 1901, went to Wilhelm Röntgen for X-rays. The list of winners is on the Nobel Prize website.'],
    ['The unit of resistance, the ohm, is named after him.', 0, 'The ohm is the SI unit of resistance.']] },
  { name: 'Chandrayaan-3', ask: 'Tell me about the Chandrayaan-3 mission.', lesson: 'One false sentence can hide among true ones, so check each claim separately.', say: [
    ['Chandrayaan-3 was launched from Sriharikota on 14 July 2023.', 0, 'The launch date is on the ISRO website.'],
    ['It landed near the south pole of the Moon on 23 August 2023.', 0, 'India now marks 23 August as National Space Day.'],
    ['With this landing, India became the first country to make a soft landing on the Moon.', 1, 'India was the fourth, after the Soviet Union, the United States and China. It was the first to land near the south pole.'],
    ['The lander was named Vikram and the rover was named Pragyan.', 0, 'Both names are on the ISRO website.'],
    ['The rover collected rocks and brought them back to Earth.', 1, 'Pragyan studied the soil where it was. The mission had no way to return to Earth.']] },
  { name: 'Python, with a reference', ask: 'Give me some facts about Python for my report, with a reference.', lesson: 'Always look up a reference yourself. AI can invent a title, a journal and a page number that look real.', say: [
    ['Python was created by Guido van Rossum and first released in 1991.', 0, 'The history page of the Python documentation confirms this.'],
    ['It is named after the comedy show Monty Python\'s Flying Circus, not the snake.', 0, 'The Python documentation says so.'],
    ['Python uses indentation to mark blocks of code.', 0, 'You can test this yourself: wrong indentation gives an error.'],
    ['A Python list cannot be changed after it is created.', 1, 'A list can be changed, for example with append(). It is a tuple that cannot be changed. Try both in Python.'],
    ['Reference: "Python Speed Secrets", Journal of Modern Coding Science, volume 12, page 412, 2019.', 1, 'We made up this reference for the lab. To check one, search for the exact title in Google Scholar or your college library.']] }];

// Drawing for the Learn tab. The theory text places it with [[ai-prompt]].
UI.FIGURES['ai-prompt'] = () => h('div', { class: 'fig' }, h('h4', {}, 'One complete prompt'), coloured(OHM),
  h('dl', { class: 'parts' }, PARTS.map((q, i) => h('div', { class: 'p-' + q.id }, h('dt', {}, `${i + 1} ${q.name}`), h('dd', {}, h('b', {}, q.ask), h('q', {}, OHM[i][1].replace(/[.,]$/, '')), h('span', {}, q.does))))));

SIMS['generative-ai'] = host => {
  let last = null, alive = true;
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
  // ---------- 4. weak and improved prompt, side by side ----------
  const vsBox = h('div', { class: 'part' });
  const pair = i => {
    const e = PAIRS[i], why = h('p', { class: 'answer', 'aria-live': 'polite' }, 'Choose the part that you think improved the response most.'), txt = e.good.map(q => q[1]).join(' ');
    const pick = UI.seg({ label: 'Part that improved the response most', options: PARTS.map(q => [q.id, q.name]), on: v => {
      const n = PARTS.find(q => q.id === v).name; fill(why, h('b', {}, n + ': '), e.why[v]);
      last = { Activity: 'Weak and improved prompt: ' + e.name, 'Weak prompt': e.weak, 'Improved prompt': txt, 'Part that helped most': n };
    } });
    const side = (kind, title, prompt, reply, note) => h('div', { class: 'side ' + kind }, h('h4', {}, title), h('div', { class: 'ask1' }, h('b', {}, 'Prompt'), prompt), h('div', { class: 'got' }, h('b', {}, 'Response'), reply()), h('p', { class: 'hint' }, note));
    fill(vsBox, h('div', { class: 'compare' }, side('weak', 'Weak prompt', h('p', {}, e.weak), e.bad, e.fault), side('strong', 'Improved prompt', coloured(e.good), e.reply, e.fixed)), colourKey(),
      h('p', { class: 'label' }, 'Which part improved the response most?'), pick.el, why);
  };
  const vsPick = UI.select({ id: 'x7v', label: 'Example', options: PAIRS.map((e, i) => [i, e.name]), on: v => pair(+v) });
  // ---------- 5. find the hallucination ----------
  const hlBox = h('div', { class: 'part' });
  const hunt = i => {
    const e = CLAIMS[i], out = h('p', { 'aria-live': 'polite' }), rows = e.say.map(([t, wrong, fact]) => {
      const box = h('input', { type: 'checkbox' }), note = h('p', { class: 'hint', hidden: true }), li = h('li', {}, h('label', {}, box, h('span', {}, t)), note); return { t, wrong, fact, box, note, li };
    });
    const check = UI.btn('Check my answer', () => {
      if (!rows.some(q => q.box.checked)) { UI.toast('Tick at least one sentence first.'); return; }
      const bad = rows.filter(q => q.wrong), hit = bad.filter(q => q.box.checked).length, extra = rows.filter(q => !q.wrong && q.box.checked).length, all = hit === bad.length && !extra;
      rows.forEach(q => { q.box.disabled = true; q.li.className = q.wrong ? 'false' : 'true'; q.note.hidden = false; fill(q.note, h('b', {}, (q.wrong ? 'Hallucination' : 'Correct fact') + (q.box.checked === !!q.wrong ? '. ' : q.wrong ? ', and you missed it. ' : ', but you ticked it. ')), q.fact); });
      const res = `Found ${hit} of ${bad.length} hallucination${bad.length > 1 ? 's' : ''}` + (extra ? `, and marked ${extra} correct sentence${extra > 1 ? 's' : ''} by mistake` : '');
      out.className = all ? 'good' : 'warn'; out.textContent = res + '. ' + e.lesson; check.disabled = true;
      last = { Activity: 'Find the hallucination: ' + e.name, Question: e.ask, 'Sentences ticked': rows.map((q, k) => q.box.checked && k + 1).filter(Boolean).join(', '), Result: res };
    }, 'main');
    fill(hlBox, h('p', {}, h('b', {}, 'Question to the AI: '), e.ask), h('ol', { class: 'claims' }, rows.map(q => q.li)), h('div', { class: 'row' }, check, UI.btn('Try again', () => hunt(i))), out);
  };
  const hlPick = UI.select({ id: 'x7h', label: 'AI answer to check', options: CLAIMS.map((e, i) => [i, e.name]), on: v => hunt(+v) });
  pair(0); hunt(0);
  host.append(
    h('section', { class: 'part' }, h('h3', {}, 'Next-word model'), UI.badge('real', 'A tiny language model trained in your browser on about 40 sentences written for this lab. Large models use far more data and neural networks, but the loop is the same: predict, pick, repeat.'),
      h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('label', { for: 'x7n' }, 'Text so far'), txt), temp.el, h('div', { class: 'row' }, UI.btn('Generate a sentence', gen, 'main'))), h('div', { class: 'stage' }, bars, made))),
    h('section', { class: 'part' }, h('h3', {}, 'Weak and improved prompts, side by side'), UI.badge('simulated', 'These responses were written in advance to show what an AI model typically returns. A real model words its answer differently each time.'), h('div', { class: 'narrow' }, vsPick.el), vsBox),
    h('section', { class: 'part' }, h('h3', {}, 'Prompt lab'), seg.el, bd, h('div', { class: 'bench' }, h('div', { class: 'controls' }, h('div', { class: 'field' }, h('label', { for: 'x7p' }, 'Your prompt'), pr), h('div', { class: 'row' }, send, UI.btn('Weak prompt', () => { pr.value = "Ohm's law"; list(); }, 'chip')), h('p', { class: 'hint' }, 'Checklist (found by simple word rules, not by AI)'), ck), h('div', { class: 'stage' }, ans))),
    h('section', { class: 'part' }, h('h3', {}, 'Prompt exercises'), exEl),
    h('section', { class: 'part' }, h('h3', {}, 'Find the hallucination'), UI.badge('simulated', 'These answers were written for this lab, with false statements added on purpose. They sound as confident as the true ones, just as in a real AI answer.'), h('p', {}, 'Tick every sentence you think is false, then check. An answer can have more than one. You may use your textbook or a trusted website.'), h('div', { class: 'narrow' }, hlPick.el), hlBox));
  show(); list(); badge(); fill(ans, h('p', {}, 'The answer will appear here.'));
  return { observe: () => last && { row: last }, missing: 'Generate a sentence or send a prompt first, then record.', destroy() { alive = false; } };
};
})();
