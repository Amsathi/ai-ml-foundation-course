// The Training module, the guide that every experiment uses, and the content of NOCODE_01.
// NOCODE_02 to 06 are in experiments.js.
// Steps follow the SMC Practice Manual V2.0, activity NOCODE_01.

// ---- Training module
const APPS = [['rp', 'Result prediction'], ['tr', 'Tower recognition'], ['ap', 'Acceleration prediction'], ['fi', 'Final tower inspection'], ['ad', 'Anomaly detection']];
const pct = v => v === null || v === undefined ? 'none' : v.toFixed(2);
const form = { base: 'ML', name: 'ML_two_launches', test: 0 };
const cmp = () => S.cmp ||= { tower: ['P', 'P'] };
const nums = l => `<dl class="nums">${l.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl>`;
const usedBy = { rp: r => true, ap: r => true, tr: r => r.feat0, fi: r => r.feat1, ad: r => r.trace && !r.anomaly }; // launches each application can learn from
const basesOf = app => app === 'rp' || app === 'ap' ? [['ML', `ML_${app === 'rp' ? 'result' : 'acceleration'}_prediction.pkl (random forest)`], ['DL', 'Untrained DL model (neural network)']]
  : app === 'ad' ? [['new', 'anomaly_detection.pkl (learns what normal looks like)']] : [['new', 'Untrained model (random parameters)'], ...(app === 'fi' ? [['factory', SUPPLIED.fi + ' (continue training)']] : []), ...own(app).map(q => [q.id, q.name + ' (continue training)'])];
const scoreBox = q => { const s = q.metrics; return `<div class="predict" id="trained"><p><b>${esc(q.name)} is trained.</b> Used ${s.trained} ${s.unit || 'launches'} to learn${s.tested === undefined ? '' : ` and ${s.tested} to test`}.</p>${s.accuracy !== undefined ? nums([['Accuracy', pct(s.accuracy)], ...(q.app === 'tr' ? [] : [['Precision', pct(s.precision)], ['Recall', pct(s.recall)], ['F1', pct(s.f1)]]), ...(N === 3 ? [['AUC', pct(s.auc)]] : [])]) : s.mae !== undefined ? nums([['MAE', fmt(s.mae)], ['MSE', fmt(s.mse)], ['RMSE', fmt(s.rmse)], ['R²', pct(s.r2)]]) : ''}${s.same ? '<p class="warn">Test size 0%: the model was tested on the launches it learned from, so these scores mean very little.</p>' : ''}<div class="row"><button data-goto="launcher">Try it in the Launcher</button></div></div>`; };
TABS.training = ['Training', () => {
  const w = space(), apps = EXP().apps, app = form.app = apps.includes(form.app) ? form.app : apps[0], use = w.runs.filter(usedBy[app]), n = use.length, last = S.models.find(x => x.id === m.trained), bases = basesOf(app), least = app === 'ad' ? 1 : 2;
  if (!bases.some(q => q[0] === form.base)) form.base = bases[0][0]; if (!form.own) form.name = EXP().auto?.(app, form.base) || form.name;
  return `<div class="cols"><section><h2>Easy training</h2><p>Trains a model on the ${n} launch${n === 1 ? '' : 'es'} in <b>${esc(w.name)}</b>${n < w.runs.length ? `, of ${w.runs.length}. ${app === 'ad' ? 'Launches marked as anomalous are left out.' : 'The others have no photo.'}` : '.'}${app === 'ap' ? ` Only the best successful launch of each tower is used: ${SIM.best(use).length}.` : ''}</p>
  <form id="train" class="form"><label for="app">AI application</label><select id="app">${APPS.map(a => `<option value="${a[0]}" ${a[0] === app ? 'selected' : ''} ${apps.includes(a[0]) ? '' : 'disabled'}>${a[1]}${apps.includes(a[0]) ? '' : ' (other experiments)'}</option>`).join('')}</select>
  <label for="base">Base model</label><select id="base">${bases.map(q => `<option value="${q[0]}" ${q[0] === form.base ? 'selected' : ''}>${esc(q[1])}</option>`).join('')}</select>
  <label for="mname">New model name</label><input id="mname" maxlength="40" value="${esc(form.name)}" autocomplete="off">
  ${app === 'ad' ? '' : `<label for="test">Test set size: <span id="testv">${form.test}%</span></label><input type="range" id="test" min="0" max="50" step="10" value="${form.test}">`}
  <button class="go" ${n < least || m.training || m.busy ? 'disabled' : ''}>${m.training ? 'Training' : 'Start training'}</button>${n < least ? `<p class="note">Save at least ${least === 1 ? 'one normal launch' : 'two launches'} in this workspace first.</p>` : ''}</form></section><section>
  ${last ? scoreBox(last) : ''}${EXP().compare()}</section></div>`;
}];
const compare1 = () => own('rp').length ? `<h3>Compare models</h3><p>Success confidence at every acceleration, for one tower. This view is an addition; the real AIT-400 screens do not have it.</p><div class="levels cmp">${cmp().tower.map((c, i) => `<label for="cl${i}"><span>Level ${i + 1}</span><select id="cl${i}" data-cl="${i}">${pieceOpts(c)}</select></label>`).reverse().join('')}</div><div class="row"><button id="cadd" ${cmp().tower.length > 4 ? 'disabled' : ''}>Add a level</button><button id="cdel" ${cmp().tower.length < 2 ? 'disabled' : ''}>Remove a level</button></div><div id="curve"></div>` : '';
function curve() {
  const el = $('curve'); if (!el) return;
  const pick = ['ML', 'DL'].map(k => [...own('rp')].reverse().find(x => x.type === k)).filter(Boolean), W = el.clientWidth, H = 230, l = 44, r = 10, t = 10, b = 40, xs = Array.from({ length: 121 }, (_, i) => 500 + i * 25);
  const X = v => l + (v - 500) / 3000 * (W - l - r), Y = v => t + (1 - v) * (H - t - b), ys = pick.map(q => xs.map(a => SIM.predict(q, cmp().tower, 1100, a, a)));
  el.innerHTML = `<ul class="legend">${pick.map(q => `<li class="${q.type}"><i></i>${esc(q.name)}</li>`).join('')}</ul><p class="read" id="cread">Point at the graph to read values.</p><svg width="${W}" height="${H}" role="img" aria-label="Success confidence against acceleration">${[0, .5, 1].map(v => `<line class="grid" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('')}${[500, 1500, 2500, 3500].map((v, i) => `<text x="${X(v)}" y="${H - 22}" text-anchor="${i === 3 ? 'end' : i ? 'middle' : 'start'}">${fmt(v)}</text>`).join('')}<text x="${(l + W) / 2}" y="${H - 4}" text-anchor="middle">Acceleration, mm/s²</text>${ys.map((y, i) => `<polyline class="${pick[i].type}" points="${y.map((v, j) => X(xs[j]).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>`).join('')}<line class="cross" y1="${t}" y2="${H - b}" visibility="hidden"/></svg>`;
  const svg = el.lastChild, cr = svg.querySelector('.cross');
  svg.onpointermove = e => { const j = Math.max(0, Math.min(120, Math.round((e.offsetX - l) / (W - l - r) * 120))); cr.setAttribute('x1', X(xs[j])); cr.setAttribute('x2', X(xs[j])); cr.setAttribute('visibility', 'visible'); $('cread').textContent = `At ${fmt(xs[j])} mm/s²: ` + pick.map((q, i) => `${q.type} ${(ys[i][j] * 100).toFixed(0)}%`).join(', '); };
  svg.onpointerleave = () => cr.setAttribute('visibility', 'hidden');
}
AFTER.push(curve);

// ---- step 1: parts of the machine
const PARTS = [['actuator', 'Main electric actuator', 'Carries the tower from the START plate to the FINISH plate at the speed and acceleration you set.', 'work'], ['gripper', 'Grippers', 'Centre the tower, then open before the move.', 'tower'], ['camera', 'Smart camera', 'Sits behind the tower inside black shields. It moves forwards to photograph the tower before and after each launch.', 'camera'], ['screen', 'Touchscreen', 'Runs the station: launches, data and training.', 'screen'], ['door', 'Safety door', 'Opening it stops the actuators. Close it and press Reset to carry on.', 'machine'], ['estop', 'Emergency stop', 'Stops all movement at once.', 'panel'], ['reset', 'Reset button', 'Makes the machine ready again after a stop.', 'panel'], ['tray', 'Tower pieces', 'Big and small, in blue, metallic and plastic.', 'work'], ['brake', 'Brake knob', 'Makes the actuator drag, to imitate wear. Used in NOCODE_06, with the trainer.', 'panel'], ['backplate', 'Black backplates', 'Stand in front of the start and the end, to give the camera a plain background. Drawn see-through here so that you can see the tower.', 'work']];
const NEED = 6;
picked = id => {
  if (id === 'tower') id = 'actuator'; const p = PARTS.find(q => q[0] === id); if (!p || S.tab !== 'guide' || cur().id !== 'parts') return;
  if (!S.parts.includes(id)) S.parts.push(id); m.pin = id; M.highlight(id === 'tray' ? 'piece:B' : id); $('pin').textContent = p[1]; if (id !== 'door') M.view(p[3]); save(); draw();
};
const unpin = () => { if (m.pin) { m.pin = null; M.highlight(null); $('pin').hidden = true; } };

// ---- step 2: the five AI problems
const TYPES = ['Classification', 'Regression', 'Anomaly detection'], AREAS = ['Computer vision and quality', 'Optimisation', 'Predictive maintenance'];
const INPUTS = ['Start photo', 'Pieces at each level', 'Pieces, speed, acceleration, deceleration', 'Start and final photos', 'Actuator force, speed and position'];
const PROBLEMS = [['Tower recognition', 'Which piece is at each level', 0, 0, 0], ['Acceleration prediction', 'Best speed and acceleration', 1, 1, 1], ['Result prediction', 'Success or fall', 2, 0, 1], ['Final tower inspection', 'Success or fall, from images', 3, 0, 0], ['Anomaly detection', 'Normal or anomalous', 4, 2, 2]];
const opt = (list, v) => `<option value="">Choose</option>` + list.map((x, i) => `<option value="${i}" ${v === String(i) ? 'selected' : ''}>${x}</option>`).join('');
const tableOK = () => PROBLEMS.every((p, i) => [2, 3, 4].every(k => S.ans[`q${i}${k}`] === String(p[k])));

// ---- step 9: questions
const QUIZ = [
  ['The two-launch model scores 1.00 for accuracy. Why is that not good news?', ['It was tested on the same launches it learned from', 'Random forests always score 1.00', 'The camera was not used'], 0, 'With a 0% test set the model is marked on questions it has already seen.'],
  ['Where does the ML model switch from success to fall, and why?', ['At the real limit of the tower', 'About 2000 mm/s², halfway between the two launches', 'At 3000 mm/s², where the tower fell'], 1, 'It only knows one success at 1000 and one fall at 3000, so it splits the gap in the middle.'],
  ['You change the pieces but the ML prediction stays the same. Why?', ['The pieces do not matter in real life', 'The model is broken', 'Every launch it learned from used the same tower'], 2, 'The model cannot learn the effect of something that never changed in its data.'],
  ['What would improve this model most?', ['Training again on the same two launches', 'Many launches with different towers and accelerations', 'A longer model name'], 1, 'More varied data matters more than the choice of algorithm. NOCODE_03 builds on this.']
];

// ---- progress is read from the student's own data, so nothing needs ticking by hand
const lab = () => S.ws.filter(w => w.id !== 1).flatMap(w => w.runs), mine = () => lab().filter(r => !r.g), two = r => same(r.tower, ['P', 'P']);
const good = (a, ok) => lab().find(r => two(r) && r.acc === a && r.dec === a && r.success === ok && r.truth === ok);
const trained = k => S.models.find(x => x.type === k && x.acc?.includes(1000) && x.acc.includes(3000));
const testsOf = k => S.tests.filter(t => t.k === k);
// questions with one right answer each, then one in the student's own words
const quiz = (Q, why, hint) => Q.map((q, i) => { const v = S.ans['z' + i]; return `<fieldset><legend>${q[0]}</legend>${q[1].map((o, j) => `<label class="check" for="z${i}${j}"><input type="radio" id="z${i}${j}" name="z${i}" data-q="z${i}" value="${j}" ${v === String(j) ? 'checked' : ''}>${o}</label>`).join('')}${v === undefined ? '' : v === String(q[2]) ? `<p class="good">Correct. ${q[3]}</p>` : `<p class="warn">Not quite. ${hint}</p>`}</fieldset>`; }).join('') + `<label for="why">${why}</label><textarea id="why" data-q="why" rows="5">${esc(S.ans.why || '')}</textarea><p class="note">Write at least one full sentence.</p>`;
const quizOK = Q => Q.every((q, i) => S.ans['z' + i] === String(q[2])) && (S.ans.why || '').trim().length >= 40;
const handIn = { id: 'sheet', t: 'Hand in your worksheet', ok: () => !!S.ans.handed, h: () => `<p>This is filled in from your own work. Copy it and paste it into your lab record.</p><div class="split2"><div><label for="stu">Name or group</label><input id="stu" data-q="stu" value="${esc(S.ans.stu || '')}" autocomplete="off"></div></div><pre id="sheet">${esc(sheet())}</pre><div class="row"><button id="copy" class="go">Copy worksheet</button><button id="again">Start the experiment again</button></div>` };
const STEPS1 = [
  { id: 'parts', t: 'Meet the machine', ok: () => S.parts.length >= NEED, h: () => `<p>Select ${NEED} parts, here or on the machine, to find out what they do. Drag the live picture to turn the machine, scroll or pinch to zoom.</p><p><b>${Math.min(S.parts.length, NEED)} of ${NEED} found</b></p><ul class="parts">${PARTS.map(p => `<li><button data-part="${p[0]}" aria-pressed="${m.pin === p[0]}"><b>${p[1]}${S.parts.includes(p[0]) ? ' <span class="good">seen</span>' : ''}</b>${m.pin === p[0] || S.parts.includes(p[0]) ? p[2] : ''}</button></li>`).join('')}</ul>` },
  { id: 'table', t: 'Name the five AI problems', ok: tableOK, h: () => `<p>The AIT-400 uses AI for five jobs. For each one choose what goes in, the type of problem and the area it belongs to.</p>${PROBLEMS.map((p, i) => `<fieldset><legend>${p[0]}</legend><p>Output: ${p[1].toLowerCase()}</p><div class="split2">${[[2, 'Input', INPUTS], [3, 'Type', TYPES], [4, 'Area', AREAS]].map(([k, n, l]) => { const v = S.ans[`q${i}${k}`], bad = S.ans.chk && v !== undefined && v !== '' && v !== String(p[k]); return `<div><label for="q${i}${k}">${n}${bad ? ' <span class="warn">try again</span>' : S.ans.chk && v === String(p[k]) ? ' <span class="good">correct</span>' : ''}</label><select id="q${i}${k}" data-q="q${i}${k}">${opt(l, v)}</select></div>`; }).join('')}</div></fieldset>`).join('')}<div class="row"><button id="chk" class="go">Check my table</button></div>` },
  { id: 'ws', t: 'Create a workspace', ok: () => S.ws.length > 1, h: () => `<p>A workspace is an empty dataset for your group. Every launch you save goes into the active one.</p><p>In Data, type a name such as <b>B1-M1-G1-NC01</b> and select Create.</p><button class="go" data-goto="data">Go to Data</button>` },
  { id: 'l1', t: 'Launch at 1000 mm/s²', ok: () => !!good(1000, true), h: () => `<ol class="how"><li>Open the door and stack <b>two big plastic</b> pieces.</li><li>Close the door and press Reset.</li><li>Take the photo, compare it with what the AI read, and select Predict.</li><li>Set the acceleration to <b>1000</b> and select Launch.</li><li>Validate: check that the launch is marked successful.</li><li>Return the actuators <b>with grippers open</b>, then save.</li></ol><button class="go" data-goto="launcher">Go to the Launcher</button>${S.active === 1 && S.ws.length > 1 ? '<p class="warn">The default workspace is active. Choose your own in Data first.</p>' : ''}` },
  { id: 'l2', t: 'Launch at 3000 mm/s²', ok: () => !!good(3000, false), h: () => `<p>Before you launch, decide: will it stand or fall?</p><label for="guess">My guess</label><select id="guess" data-q="guess">${opt(['It will stand', 'It will fall'], S.ans.guess)}</select><ol class="how"><li>Keep the same tower. Take a new photo and select Predict.</li><li>Set the acceleration to <b>3000</b> and launch.</li><li>Watch the slow-motion replay.</li><li>Validate: the launch must be marked as not successful.</li><li>Return the actuators <b>with grippers closed</b>, then save.</li></ol><button class="go" data-goto="launcher">Go to the Launcher</button>` },
  { id: 'ml', t: 'Train an ML model', ok: () => !!trained('ML'), h: () => `<p>Two launches are saved: one success, one fall. Teach a model with them.</p><ol class="how"><li>In Training, choose the base model <b>ML_result_prediction.pkl</b>.</li><li>Name it <b>ML_two_launches</b>.</li><li>Set the test set to <b>0%</b>, because two launches are too few to split.</li><li>Select Start training and read the scores.</li></ol><button class="go" data-goto="training">Go to Training</button>` },
  { id: 'try', t: 'Test the ML model', ok: () => testsOf('ML').length >= 4 && testsOf('ML').some(t => !two(t)), h: () => `<p>Ask your model for predictions. You need four, including one on a different tower.</p><ol class="how"><li>In the Launcher, photograph any tower and select Predict.</li><li>Choose your model under Result prediction model.</li><li>Try 1500, 1900, 2100 and 2500 mm/s².</li><li>Open "Test the model on another tower" and change the pieces.</li></ol><button class="go" data-goto="launcher">Go to the Launcher</button>${tests('ML')}` },
  { id: 'dl', t: 'Train and test a DL model', ok: () => !!trained('DL') && testsOf('DL').length >= 3, h: () => `<p>Train again on the same two launches, this time with the neural network. Then ask it for three predictions, and compare the two curves in Training.</p><ol class="how"><li>Base model: <b>Untrained DL model</b>. Name: <b>DL_two_launches</b>. Test set: <b>0%</b>.</li><li>Test it in the Launcher as before.</li><li>Under Compare models, change the pieces and watch both curves.</li></ol><button class="go" data-goto="training">Go to Training</button>${tests('DL')}` },
  { id: 'quiz', t: 'Explain what happened', ok: () => quizOK(QUIZ), h: () => quiz(QUIZ, 'In your own words: would you trust this model on the real machine? Why?', 'Look at the curves in Training and try again.') },
  handIn
];
const tests = k => { const l = testsOf(k); return l.length ? `<h3>${k} predictions so far: ${l.length}</h3><div class="scroll"><table><thead><tr><th>Tower<th>Acceleration<th>Prediction<th>Confidence</tr></thead><tbody>${l.slice(-6).map(t => `<tr><td>${towerSvg(t.tower, 12)}<td>${fmt(t.acc)}<td>${t.p >= .5 ? 'Success' : 'Fall'}<td>${(t.p * 100).toFixed(0)}%</tr>`).join('')}</tbody></table></div>` : ''; };
const steps = () => EXP().steps, first = () => { const STEPS = steps(), i = STEPS.findIndex(s => !s.ok()); return i < 0 ? STEPS.length - 1 : i; };
const cur = () => steps()[m.step ?? first()];
// shown in every experiment and copied with every worksheet
const DISCLAIMER = ['This virtual lab is an independent educational simulation of the SMC AIT-400, provided by Mentric. It is not SMC software and is not endorsed by SMC.', 'All results are simulated, including launches and sensor data, and the AI models here learn from this simulated data. Results may differ from the real machine. Do not use them for machine settings, design or safety decisions.', "Before you work on the real AIT-400, do the safety check-out and follow SMC's manuals, your lab's safety rules and your trainer's instructions.", 'The names SMC and AIT-400 belong to their respective owner.'];
// open at the start of an experiment, folded at the end of every other step
const disclaimer = top => { const k = top ? 'disTop' : 'disEnd'; return `<details class="disc" data-dis="${k}" ${(m[k] ?? top) ? 'open' : ''}><summary>Disclaimer</summary>${DISCLAIMER.map(t => `<p>${t}</p>`).join('')}</details>`; };
document.addEventListener('toggle', e => { const k = e.target.dataset?.dis; if (k) m[k] = e.target.open; }, true);
const sheet = () => [...EXP().sheet(), '', 'Disclaimer', ...DISCLAIMER].join('\n');
const head = () => [`Mentric | AIT-400 virtual lab: NOCODE_0${N}, ${EXP().title}`, `Name or group: ${S.ans.stu || ''}`, `Workspace: ${S.ws.slice(1).map(w => w.name).join(', ')}`, ''];
const answers = Q => [...Q.flatMap(q => [q[0], '   ' + (q[1][S.ans['z' + Q.indexOf(q)]] || 'not answered')])];
function sheet1() {
  const L = [...head(), '1. AI problems'];
  PROBLEMS.forEach((p, i) => { const g = (k, l) => l[S.ans[`q${i}${k}`]] || 'not answered'; L.push(`${p[0]}: input ${g(2, INPUTS)}; output ${p[1]}; type ${g(3, TYPES)}; area ${g(4, AREAS)}`); });
  L.push('', '2. Launches (simulated)'); lab().forEach((r, i) => L.push(`Launch ${i + 1}: ${towerName(r.tower)}; ${r.speed} mm/s, ${r.acc} and ${r.dec} mm/s²; shift ${r.px.map(p => p === null ? '?' : p).join(', ')} px; ${r.success ? 'success' : 'fall'}`));
  L.push('', '3. Trained models'); S.models.forEach(q => L.push(`${q.name} (${q.type}): ${q.metrics.trained} launches, accuracy ${pct(q.metrics.accuracy)}${q.metrics.same ? ' on its own training data' : ''}`));
  L.push('', '4. Predictions'); S.tests.forEach(t => L.push(`${t.m}: ${towerName(t.tower)} at ${t.acc} mm/s², ${t.p >= .5 ? 'success' : 'fall'}, ${(t.p * 100).toFixed(0)}%`));
  L.push('', '5. Answers'); QUIZ.forEach((q, i) => L.push(q[0], '   ' + (q[1][S.ans['z' + i]] || 'not answered'))); L.push('Would you trust this model?', '   ' + (S.ans.why || 'not answered')); return L;
}
EXPS[1] = { title: 'Getting to know the AIT-400', time: 'about 1 hour', intro: 'A metal-parts factory checks every part by eye. It is slow and mistakes slip through, but the parts vary too much for fixed rules. Today you find out how AI can help, by running a machine and teaching it with your own data.', apps: ['rp'], steps: STEPS1, sheet: sheet1, compare: compare1, auto: (a, b) => b + '_two_launches', open() { form.base = 'ML'; form.test = 0; form.own = 0; } };
TABS.guide = ['Guide', () => {
  const STEPS = steps(), f = first(), i = m.step ??= f, s = STEPS[i], n = STEPS.filter(x => x.ok()).length;
  return `<p class="kick">NOCODE_0${N}, ${EXP().time}. ${n} of ${STEPS.length} steps done</p><div class="prog" style="--n:${STEPS.length}">${STEPS.map((x, j) => `<button data-step="${j}" class="${x.ok() ? 'done' : ''}" ${j === i ? 'aria-current="step"' : ''} ${j > f ? 'disabled' : ''} aria-label="Step ${j + 1}: ${x.t}${x.ok() ? ', done' : ''}">${j + 1}</button>`).join('')}</div>
  ${i === 0 ? `<p>${EXP().intro}</p>${disclaimer(true)}` : ''}
  <h2>${s.t}</h2>${howBox(s, i === STEPS.length - 1)}${s.h()}${s.ok() && i < STEPS.length - 1 ? `<p class="good">Step done.</p><button class="go" data-step="${i + 1}">Next: ${STEPS[i + 1].t}</button>` : ''}
  ${i === 0 ? '<p class="note">Sizes, weights and friction are assumed values, because the hardware manual is not available yet. They are set so that the runs in the SMC Practice Manual come out the same way. Your work is kept in this browser only.</p>' : ''}${howAll()}${i ? disclaimer(false) : ''}`;
}];
// a one-line reminder of the current step above the other modules
AFTER.push(() => {
  if (S.tab !== 'guide') unpin();
  const STEPS = steps(), s = STEPS[first()], h = $('hint');
  h.hidden = S.tab === 'guide'; if (S.tab !== 'guide') { const was = h.querySelector('.howbar')?.scrollTop, same = h.dataset.at === N + s.id; h.dataset.at = N + s.id; h.innerHTML = `<span><b>Step ${first() + 1} of ${STEPS.length}:</b> ${s.t}</span><span class="two"><button id="howTo" aria-expanded="${keepHow('bar') === '1'}">${keepHow('bar') === '1' ? 'Hide the instructions' : 'How to do it'}</button><button data-step="${first()}" data-goto="guide">Show steps</button></span>${howBar(s)}`; if (was && same) h.querySelector('.howbar')?.scrollTo(0, was); }
});
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.part) picked(d.part);
  if (d.step !== undefined) { m.step = +d.step; unpin(); if (S.tab !== 'guide') go('guide'); else { draw(); requestAnimationFrame(() => $('panel').scrollTop = 0); } }
  if (d.goto === 'launcher' || d.goto === 'data' || d.goto === 'training') { m.step = undefined; if (d.goto === 'launcher') M.view('work'); }
  if (b.id === 'chk') { S.ans.chk = 1; save(); say(tableOK() ? 'All five are correct.' : 'Some boxes need another look. They are marked "try again".'); }
  if (b.id === 'cadd') { cmp().tower.push('P'); draw(); } if (b.id === 'cdel') { cmp().tower.pop(); draw(); }
  if (b.id === 'copy') navigator.clipboard.writeText(sheet()).then(() => { S.ans.handed = 1; save(); say('Worksheet copied. Paste it into your lab record.'); }).catch(() => { getSelection().selectAllChildren($('sheet')); S.ans.handed = 1; save(); say('Copying is blocked here. The worksheet is selected, so press Ctrl+C.'); });
  if (b.id === 'again') { if (!m.sure) { m.sure = 1; $('again').textContent = 'Select again to erase all your work'; return; } S = fresh(); m.sure = 0; m.step = 0; m.rp = m.ap = m.tr = m.fi = m.ad = 'factory'; m.trained = null; M.env(S.env); save(); draw(); }
});
$('panel').addEventListener('input', e => {
  const t = e.target; if (t.id === 'test') { form.test = +t.value; $('testv').textContent = t.value + '%'; } if (t.id === 'mname') { form.name = t.value; form.own = 1; }
  if (t.matches('textarea,input') && t.type !== 'radio' && t.dataset.q) { S.ans[t.dataset.q] = t.value; save(); if (t.id === 'stu') $('sheet').textContent = sheet(); }
});
$('panel').addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'base') { form.base = t.value; form.own = 0; draw(); } if (t.id === 'app') { form.app = t.value; form.own = 0; draw(); }
  if (d.cl) { cmp().tower[d.cl] = t.value; save(); draw(); } if (d.q) { S.ans[d.q] = t.value; if (d.q[0] === 'q') S.ans.chk = 0; save(); draw(); }
});
const EXT = { rp: '.pkl', ap: '.pkl', ad: '.pkl', tr: '.keras', fi: '.keras' };
$('panel').addEventListener('submit', e => {
  if (e.target.id !== 'train') return; const app = form.app, name = form.name.trim(), file = name + EXT[app]; if (!name) return say('Type a name for the model.');
  if (file === SUPPLIED[app] || S.models.some(x => x.name === file) && m.over !== name) { m.over = name; return say(file === SUPPLIED[app] ? 'That name belongs to the supplied model. Choose another.' : 'A model with that name exists. Select Start training again to replace it.'); }
  m.over = ''; m.training = true; m.said = ''; draw();
  setTimeout(() => {
    try {
      const runs = space().runs.filter(usedBy[app]), test = form.test / 100, seed = S.seed++, old = S.models.find(x => x.name === file);
      const out = app === 'rp' ? SIM.train(form.base, runs, test, seed) : app === 'ap' ? SIM.trainAcc(form.base, runs, test, seed) : app === 'ad' ? { model: SIM.trainOdd(runs), metrics: { trained: runs.length, has: runs.map(kindOf) } } : trainPhotos(app, runs, test, seed);
      const q = { ...out.model, app, id: old?.id || 'u' + S.next++, name: file, metrics: out.metrics, at: S.next++, acc: app === 'rp' ? runs.map(r => r.acc) : undefined, base: form.base };
      S.models = [...S.models.filter(x => x !== old), q].slice(-10); for (const k of Object.keys(SUPPLIED)) if (m[k] !== 'factory' && !S.models.some(x => x.id === m[k])) m[k] = 'factory';
      m[app] = q.id; m.trained = S.ck = q.id; m.training = false; save(); say(`Training completed. The new model is now selected in the Launcher.`); show('trained');
    } catch (err) { console.error(err); m.training = false; say('Training did not work. Add more launches and try again.'); }
  }, 700);
});
