// State, machine operation and the Launcher and Data modules.
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let N = 1; // the experiment that is open: 1 to 6. Each one keeps its own work.
const EXPS = {}, EXP = () => EXPS[N], keyOf = n => 'ait400-nocode0' + n;
const fresh = () => ({ v: 1, log: [], env: { light: 'normal', plate: true, plastic: 'grey' }, ws: [{ id: 1, name: 'Default workspace', runs: [] }], active: 1, next: 2, models: [], ans: {}, parts: [], tests: [], tab: 'guide', seed: 1 + Math.floor(Math.random() * 1e6) });
let S = fresh();
const save = () => {
  const put = o => { try { localStorage.setItem(keyOf(N), JSON.stringify(o)); return true; } catch { return false; } };
  if (!put(S)) put({ ...S, ws: S.ws.map(w => ({ ...w, runs: w.runs.map(({ photo0, photo1, ...r }) => r) })) }); // too big: keep the data, drop the photos
};
const space = () => S.ws.find(w => w.id === S.active) || S.ws[0];

// what is happening at the machine right now
const m = { tower: [], fallen: false, door: false, estop: false, ready: true, busy: '', phase: 0, photo0: null, photo1: null, pred: null, virt: null, cfg: { speed: 1100, acc: 1000, dec: 1000, link: true }, rp: 'factory', ap: 'factory', tr: 'factory', fi: 'factory', ad: 'factory', brake: false, run: null, val: null, home: true, said: '' };
const SUPPLIED = { rp: 'ML_result_prediction.pkl', tr: 'tower_recognition.keras', ap: 'DL_acceleration_prediction.pkl', fi: 'tower_final_inspection.keras', ad: 'anomaly_detection.pkl' };
const factory = app => ({ id: 'factory', name: SUPPLIED[app], type: 'factory', ...(app === 'fi' ? FI_FACTORY : {}) });
const own = app => S.models.filter(x => (x.app || 'rp') === app);
const model = (id, app = 'rp') => own(app).find(x => x.id === id) || factory(app);
const pname = c => PIECES[c]?.name || 'Empty';
const towerName = t => t.map(c => pname(c).toLowerCase()).join(', ');
const same = (a, b) => a.length === b.length && a.every((c, i) => c === b[i]);
const fmt = n => Math.round(n).toLocaleString('en');

// ---- small drawings
const FILL = { b: '#174e96', m: 'url(#gm)', p: '#a9a9a3', '-': 'none' };
const towerSvg = (t, h = 22, scale = 1) => { const n = Math.max(1, t.length), k = h / 30 * scale; return `<svg class="tw" width="${45 * k + 2}" height="${n * h + 2}" role="img" aria-label="Tower from the bottom: ${esc(towerName(t)) || 'empty'}">${t.map((c, i) => { const w = (SIM.W[c] || 38) * k, x = (45 * k - w) / 2 + 1, y = (n - 1 - i) * h + 1; return `<rect x="${x}" y="${y}" width="${w}" height="${h - 1}" fill="${FILL[c.toLowerCase()]}" stroke="${c === '-' ? 'currentColor" stroke-dasharray="3 3' : '#14181b'}" stroke-width=".7"/><rect x="${x + w / 3}" y="${y}" width="${w / 3}" height="${h - 1}" fill="#0003"/>`; }).join('')}</svg>`; };

// ---- machine status and safety
let M, picked;
const say = t => { m.said = t; draw(); };
const status = () => m.estop ? ['Emergency stop pressed', 'bad'] : m.door ? ['Door open, actuators stopped', 'bad'] : !m.ready ? ['Press Reset', 'wait'] : m.busy ? [m.busy, 'wait'] : ['Ready', 'ok'];
const locked = () => m.estop ? 'Release the emergency stop, then press Reset.' : m.door ? 'Close the door, then press Reset.' : !m.ready ? 'Press Reset first.' : m.busy ? 'Wait for the machine to finish.' : '';
const act = async (label, fn) => {
  m.busy = label; draw();
  try { await fn(); } catch (e) { console.error(e); m.busy = ''; say(`${label} did not work on this browser. Reload the page and try again. If it happens again, use the latest Chrome or Edge.`); throw e; }
  m.busy = ''; draw();
};
// what is blocking the machine, and the button that puts it right
const blocked = need => m.busy && !m.cut ? ['Wait for the machine to finish.'] : m.estop ? ['The emergency stop is pressed.', 'fEstop', 'Release the E-stop']
  : m.fallen && m.home && need === 'photo' ? m.door ? ['Fallen pieces are in the way.', 'collect', 'Collect the pieces'] : ['Fallen pieces are in the way.', 'opend', 'Open the door']
  : need === 'photo' && !m.tower.length ? m.door ? ['Place at least one piece first.'] : ['There is no tower on the machine yet.', 'opend', 'Open the door']
  : m.door ? ['The door is open, so the machine cannot move.', 'shut', 'Close the door'] : !m.ready ? [`The ${m.why || 'door or E-stop'} was used, so the machine is waiting for a reset.`, 'fReset', 'Press Reset']
  : need === 'photo' && !m.home ? ['The gripper is still at the end.', 'fHome', 'Return the actuators']
  : need === 'launch' && !same(m.virt, m.tower) ? ['These pieces are not the tower on the machine.', 'wreal', 'Use the real tower'] : null;
const fell = () => m.fallen && !m.busy && !m.cut ? '<div class="fix"><span>Fallen pieces are lying in the work area.</span><button id="collect2">Collect the pieces</button></div>' : '';
const fixer = b => b ? `<div class="fix" role="status"><span>${b[0]}</span>${b[1] ? `<button id="${b[1]}" class="go">${b[2]}</button>` : ''}</div>` : '';
function halt() {
  m.ready = false; m.why = ''; M.lamp('reset', true); M.lamp('start', false);
  if (m.busy) { M.frozen = true; m.cut = true; M.touch(true); }
}
const ops = {
  async door() {
    const open = !m.door; if (open) halt(); m.door = open; m.said = '';
    if (open) { const f = M.frozen; if (!f) M.view('work'); if (!m.cut) M.door(true); else m.said = 'The door interrupted the movement. Close it and press Reset.'; }
    else M.door(false);
    draw();
  },
  estop() { m.estop = !m.estop; M.estop(m.estop); if (m.estop) halt(); m.said = m.estop && m.cut ? 'Movement stopped. Release the emergency stop, then press Reset.' : ''; draw(); },
  // after a fall: opens the door if it is closed, then the pieces go back to the tray. The launch itself can still be checked and saved.
  collect() {
    if (!m.fallen) return; if (m.busy || m.cut) return say(m.cut ? locked() || 'Press Reset first.' : 'Wait for the machine to finish.');
    const shut = !m.door; if (shut) ops.door(); else M.view('work'); M.collect(shut ? .7 : 0); m.fallen = false;
    if (m.phase) m.picked = true; else m.tower = [];
    say(m.phase ? 'Pieces collected. Now close the door, press Reset and finish this launch.' : 'Pieces collected. Place the next tower.');
  },
  async brake() { // lift the knob and turn it; the unit must then be reset (Practice Manual, NOCODE_06, question 3)
    if (N !== 6) return say('The brake is used in NOCODE_06, with your trainer.'); if (m.busy) return say(locked());
    m.brake = !m.brake; m.said = ''; halt(); m.why = 'brake'; M.brake(m.brake); draw();
  },
  async reset() {
    if (m.estop || m.door) return say(locked()); M.press('reset'); if (m.ready) return draw();
    m.ready = true; M.lamp('reset', false); M.lamp('start', true); m.said = '';
    if (m.cut) { m.cut = m.fallen = false; if (m.picked) m.tower = []; m.picked = false; toPhase(0); await act('Returning', () => M.abort(m.tower)); m.home = true; M.touch(true); say('That launch was stopped, so it was not saved. Start again with a new photo.'); }
    draw();
  }
};
const addPiece = c => {
  if (!m.door) return say('Open the door before you place pieces.');
  if (m.fallen) return say('Collect the fallen pieces first.');
  if (!m.home) return say('Close the door and return the actuators first.');
  if (m.tower.length > 4) return say('A tower has five pieces at most.');
  m.said = ''; m.tower.push(c); M.addPiece(c); toPhase(0);
};
const TITLES = [['Place a tower', 'Then take the start photo'], ['Set the launch', 'Speed, acceleration, deceleration'], ['Launching', 'Keep the door closed'], ['Check the result', 'Then return the actuators and save']];
function toPhase(p) {
  m.phase = p; if (!p) { m.photo0 = m.photo1 = m.feat0 = m.feat1 = m.pred = m.virt = m.run = m.val = null; }
  M.screen({ phase: p, title: TITLES[p][0], sub: TITLES[p][1] }); draw();
}

const suggest = () => { m.sugg = Math.round(Math.max(500, Math.min(3500, SIM.predictAcc(model(m.ap, 'ap'), m.virt))) / 10) * 10; };
// ---- the four phases
const L = {
  async photo() {
    if (blocked('photo')) return draw(); m.said = ''; M.view('work');
    await act('Taking the photo', async () => { const q = await M.photo(S.seed++); m.photo0 = q.url; m.feat0 = q.feat; });
    m.pred = SIM.recognise(m.tower, S.seed++); if (m.tr !== 'factory') m.pred.ai = SIM.readTower(model(m.tr, 'tr'), m.feat0).slice(0, m.tower.length).map(q => q.c); m.virt = [...m.pred.ai]; save(); draw(); show('photo0');
  },
  predict() {
    const bad = m.virt.map((c, i) => c === m.tower[i] ? 0 : i + 1).filter(Boolean); // the learner corrects the reading before going on
    if (bad.length) { say(`Level ${bad.join(' and level ')} does not match the photo. Correct it, then select Predict.`); return show('said'); }
    m.said = ''; m.phase = 1; suggest(); const a = m.sugg; if (!m.touched || m.ap !== 'factory') Object.assign(m.cfg, { acc: a, dec: a }); toPhase(1); },
  async launch() {
    const why = locked(); if (why) return say(why); if (!same(m.virt, m.tower)) return;
    const c = m.cfg; m.said = ''; m.run = SIM.launch(m.tower, c.speed, c.acc, c.dec, S.seed++, m.brake); m.said0 = m.rp === 'factory' ? null : { m: model(m.rp).name, p: SIM.predict(model(m.rp), m.tower, c.speed, c.acc, c.dec) }; m.home = false; m.done = false; m.busy = 'Launching'; toPhase(2); show('stage');
    await act('Launching', async () => { await Promise.all([M.view('work'), M.touch(false)]); await M.launch(m.run, m.tower); }); m.fallen = !!m.run.fail;
    await act('Taking the final photo', async () => { const q = await M.photo(S.seed++); m.photo1 = q.url; m.feat1 = q.feat; }); m.done = true; save(); draw(); M.touch(true);
  },
  async replay() { const why = locked(); if (why) return say(why); await act('Slow-motion replay', async () => { await Promise.all([M.view('tower'), M.touch(false)]); await M.replay(m.run, m.tower, .12); if (m.picked) M.clearTower(); }); M.view('work'); M.touch(true); },
  validate() {
    m.val = { pieces: [...m.run.valid], ok: m.run.success, anomaly: false, pic: 1 };
    if (N === 5) { m.val.pieces = inspect(model(m.fi, 'fi'), m.feat1, m.tower.length); m.val.ai = [...m.val.pieces]; m.val.ok = m.val.pieces.every(Boolean); }
    toPhase(3);
  },
  async back(open) {
    const why = locked(); if (why) return say(why);
    if (open && !m.run.success) return say('Not safe: a piece fell or moved 50 px or more. Closing the grippers on it could cause damage. Choose grippers closed.');
    m.said = ''; m.how = open ? 'open' : 'closed'; M.view('work'); await act('Returning the actuators', () => M.returnHome(open)); m.home = true; draw();
  },
  save() {
    const r = m.run, w = space(), k = Math.max(1, Math.ceil(r.t.length / 90)), pick = (a, d) => a.filter((_, i) => i % k === 0 || i === a.length - 1).map(v => +v.toFixed(d));
    w.runs.push({ id: S.next++, at: Date.now(), tower: [...m.tower], ...{ speed: m.cfg.speed, acc: m.cfg.acc, dec: m.cfg.dec }, success: m.val.ok, pieces: m.val.pieces, truth: r.success, px: r.px, anomaly: m.val.anomaly, how: m.how, T: r.T, ...(m.brake ? { brake: 1 } : {}), ...(m.said0 ? { rp: m.said0 } : {}), ...(m.ap !== 'factory' ? { ap: { m: model(m.ap, 'ap').name, a: m.sugg } } : {}), ...(N === 5 ? { ai: m.val.ai, fi: model(m.fi, 'fi').name, feat1: m.feat1 } : {}), ...(N === 2 ? { feat0: m.feat0, tr: model(m.tr, 'tr').name, read: m.pred.ai } : {}), ...(N === 2 || N === 5 ? { env: { ...S.env } } : {}), trace: { t: pick(r.t, 3), f: pick(r.f, 2), v: pick(r.v, 0), x: pick(r.x, 1) }, photo0: m.photo0, photo1: m.photo1 });
    if (N === 6) w.runs[w.runs.length - 1].ad = oddNow(w.runs[w.runs.length - 1]);
    if (m.picked) m.tower = []; m.picked = false;
    m.touched = true; toPhase(0); say(`Launch saved in "${w.name}".` + (m.fallen ? ' Open the door to collect the fallen pieces.' : '')); save();
  },
  cancel() { if (m.busy || !m.home) return; toPhase(0); }
};
const docked = matchMedia('(max-width:860px)'); // on a phone the touchscreen is shown below the machine, because the real one would be too small to read
const show = id => requestAnimationFrame(() => {
  const el = $(id), P = $('panel'); if (!el) return; if (docked.matches) return el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  if (!P.contains(el)) return; let y = 0; for (let n = el; n && n !== P; n = n.offsetParent) y += n.offsetTop; // scroll only inside the touchscreen
  if (y < P.scrollTop + 110) P.scrollTop = y - 110; else if (y + el.offsetHeight > P.scrollTop + P.clientHeight) P.scrollTop = y + el.offsetHeight - P.clientHeight + 12;
});

const inspect = (q, feat, n) => SIM.tiles(feat).slice(0, n).map(t => SIM.chanceOK(q, t) >= .5);
const oddNow = r => { const q = model(m.ad, 'ad'), o = SIM.strange(q, r); return { m: q.name, odd: o.odd, score: +o.score.toFixed(2) }; };
const normalEnv = e => !e || e.light === 'normal' && e.plate && e.plastic === 'grey';
const envText = e => normalEnv(e) ? 'normal conditions' : [e.light !== 'normal' && `${e.light} light`, !e.plate && 'no backplate', e.plastic !== 'grey' && 'orange plastic'].filter(Boolean).join(', ');
const setEnv = o => { Object.assign(S.env, o); M.env(S.env); if (m.photo0 && !m.phase) toPhase(0); save(); draw(); };
const verdict = p => p >= .85 ? 'Safe. You could go faster.' : p >= .6 ? 'Likely to stand.' : p >= .4 ? 'Optimised, but risky.' : p >= .15 ? 'Likely to fall.' : 'Will fall.';
const bar = p => `<div class="risk" role="img" aria-label="Chance of success ${(p * 100).toFixed(0)}%"><i style="left:${(1 - p) * 100}%"></i></div><div class="ends"><span>Success</span><span>Fall</span></div>`;
const modelOpts = (sel, app = 'rp') => [factory(app), ...own(app)].map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.name)}${x.id === 'factory' ? ' (supplied)' : ''}</option>`).join('');
const pieceOpts = c => (PIECES[c] ? '' : `<option value="-" selected>Empty</option>`) + Object.keys(PIECES).map(k => `<option value="${k}" ${k === c ? 'selected' : ''}>${pname(k)}</option>`).join('');

const PHASES = [
  () => {
    const block = blocked('photo');
    let h = `<div class="cols"><section><h3>Tower on the machine</h3><div class="split"><div class="cell">${m.fallen ? '<p class="note">Pieces fell</p>' : m.tower.length ? towerSvg(m.tower, 26) : '<p class="note">Empty</p>'}</div><div>`;
    if (m.fallen) h += `<p>Fallen pieces are lying in the work area.</p>`;
    else if (m.door) h += `<p>Select a piece here or on the tray. It goes on top.</p><div class="row pieces">${Object.keys(PIECES).map(c => `<button data-add="${c}">${towerSvg([c], 16)}${pname(c)}</button>`).join('')}</div><div class="row"><button id="pop" ${m.tower.length ? '' : 'disabled'}>Remove the top piece</button></div>`;
    else h += `<p>${m.tower.length ? 'To change the tower, open the door.' : 'Open the door to place pieces.'}</p>${m.tower.length ? '<button id="opend">Open the door</button>' : ''}`;
    h += `</div></div></section><section><h3>Start photo</h3>${fixer(block)}${block ? '' : `<div class="row"><button id="photo" class="${m.photo0 ? '' : 'go'}">${m.photo0 ? 'Take photo again' : 'Take photo'}</button></div>`}`;
    if (m.photo0) h += `<div class="shots"><img id="photo0" src="${m.photo0}" alt="Start photo of the tower"><div><div class="pair"><figure>${towerSvg(m.pred.camera, 20)}<figcaption>Camera reads</figcaption></figure><figure>${towerSvg(m.pred.ai, 20)}<figcaption>AI reads</figcaption></figure></div>
      <p>Compare both with the photo. Correct any level that is wrong.</p><div class="levels">${m.virt.map((c, i) => `<label for="lv${i}"><span>Level ${i + 1}</span><select id="lv${i}" data-lv="${i}">${pieceOpts(c)}</select></label>`).reverse().join('')}</div>
      <div class="row"><button id="predict" class="go">Predict</button></div></div></div>`;
    if (N === 2) h += `<label for="tr">Tower recognition model</label><select id="tr">${modelOpts(m.tr, 'tr')}</select>`;
    if (N === 2 || N === 5) h += envBox();
    return h + '</section></div>';
  },
  () => {
    const c = m.cfg, real = same(m.virt, m.tower), stop = blocked('launch'), p = SIM.predict(model(m.rp), m.virt, c.speed, c.acc, c.dec) , past = space().runs.filter(r => same(r.tower, m.virt)).slice(-4).reverse();
    const sl = (id, n, u, lo, hi) => `<div class="slide"><label for="${id}">${n} (${u})</label><input type="range" id="${id}" min="${lo}" max="${hi}" step="10" value="${c[id]}"><button data-dn="${id}" aria-label="Lower ${n}">−</button><input type="number" id="${id}N" aria-label="${n} value" min="${lo}" max="${hi}" step="10" value="${c[id]}"><button data-up="${id}" aria-label="Raise ${n}">+</button></div>`;
    return `<div class="cols"><section><div class="split"><div class="cell" id="cfgT">${towerSvg(m.virt, 26)}</div><div><p>${m.ap === 'factory' ? 'Supplied acceleration model' : esc(model(m.ap, 'ap').name)} suggests <b>${fmt(m.sugg)} mm/s²</b>.</p>${N === 4 ? `<label for="ap">Acceleration prediction model</label><select id="ap">${modelOpts(m.ap, 'ap')}</select>` : ''}<label for="rp">Result prediction model</label><select id="rp">${modelOpts(m.rp)}</select></div></div>
      ${sl('speed', 'Speed', 'mm/s', 100, 1100)}${sl('acc', 'Acceleration', 'mm/s²', 500, 3500)}${sl('dec', 'Deceleration', 'mm/s²', 500, 3500)}
      <label class="check" for="link"><input type="checkbox" id="link" ${c.link ? 'checked' : ''}>Keep acceleration and deceleration equal</label></section>
      <section><div class="predict"><p><b id="pv">${verdict(p)}</b> <span id="pp">Success confidence ${(p * 100).toFixed(0)}%</span></p><div id="pb">${bar(p)}</div></div>
      ${past.length ? `<p class="note">Earlier launches of this tower: ${past.map(r => `${fmt(r.acc)} ${r.success ? 'stood' : 'fell'}`).join(', ')}</p>` : ''}
      ${brakeBox()}${fixer(stop)}<div class="row">${stop ? '' : '<button id="launch" class="go">Launch</button>'}<button id="cancel">Cancel launch</button></div>
      <details ${m.whatif ? 'open' : ''} id="wi"><summary>Test the model on another tower</summary><p>Change the levels to see what the model would say. The machine does not move.</p><div class="levels">${m.virt.map((c, i) => `<label for="wl${i}"><span>Level ${i + 1}</span><select id="wl${i}" data-lv="${i}">${pieceOpts(c)}</select></label>`).reverse().join('')}</div><div class="row"><button id="wadd" ${m.virt.length > 4 ? 'disabled' : ''}>Add a level</button><button id="wdel" ${m.virt.length < 2 ? 'disabled' : ''}>Remove a level</button></div></details></section></div>`;
  },
  () => m.done ? `<h3>Movement completed in ${m.run.T.toFixed(2)} s</h3><p>${m.run.fail ? 'Pieces fell during the move.' : 'The tower is still standing.'} Watch it again in slow motion, or check the final photo.</p><div class="row"><button id="validate" class="go" ${m.busy ? 'disabled' : ''}>Validate</button><button id="replay" ${m.busy ? 'disabled' : ''}>Slow-motion replay</button></div>${m.busy ? '' : fixer(blocked()) + fell()}`
    : `<h3>${esc(m.busy || 'Stopped')}</h3><p>Watch the tower on the machine. If something looks wrong, press the emergency stop.</p>${m.cut ? fixer(blocked()) : ''}`,
  () => {
    const v = m.val, n = m.tower.length;
    return `<div class="cols"><section><div class="shots"><div><div class="final"><img src="${v.pic ? m.photo1 : m.photo0}" alt="${v.pic ? 'Final' : 'Start'} photo">${v.pic ? m.run.px.map((p, i) => `<span style="bottom:${8.6 + (i + .5) * 17.3}%">${p === null ? '?' : p + ' px'}</span>`).join('') : ''}</div><button id="flip">${v.pic ? 'Final photo' : 'Start photo'}: switch</button></div>
      <div>${N === 5 ? `<label for="fi">Final inspection model</label><select id="fi">${modelOpts(m.fi, 'fi')}</select><p>The ticks below are what this model saw. Compare them with the shift and correct any that are wrong.</p>` : ''}<p>Shift is measured against the start photo. A question mark means the piece could not be measured. Valid means under 50 px.</p>
      ${m.tower.map((c, i) => `<label class="check" for="pv${i}"><input type="checkbox" id="pv${i}" data-pv="${i}" ${v.pieces[i] ? 'checked' : ''}>Level ${i + 1} valid${v.ai && v.ai[i] !== m.run.valid[i] ? ' <span class="warn">model misread</span>' : ''}</label>`).reverse().join('')}
      <label class="check strong" for="ok"><input type="checkbox" id="ok" ${v.ok ? 'checked' : ''}>Successful launch</label>
      <label class="check" for="an"><input type="checkbox" id="an" ${v.anomaly ? 'checked' : ''}>Anomalous launch</label>${N === 6 ? oddBox() : '<p class="note">The brake is off, so this is a normal launch.</p>'}</div></div></section>
      <section><h3>Return the actuators</h3>${m.home ? `<p class="good">Returned with grippers ${m.how}.</p>` : `<div class="row"><button id="ropen">With grippers open</button><button id="rclosed">With grippers closed</button></div>${fixer(blocked())}<p class="note">Open is quicker, but only when every piece moved less than 50 px. Closed is the safe choice after a fall.</p>`}${fell()}
      <div class="row"><button id="savel" class="go" ${m.home && !m.busy ? '' : 'disabled'}>Save launch</button>${m.home ? '' : '<span class="note">Return the actuators first.</span>'}</div></section></div>`;
  }
];
const brakeBox = () => N === 6 ? `<div class="trainer"><p><b>Actuator brake: ${m.brake ? 'engaged' : 'off'}</b></p><button id="brk" ${m.busy ? 'disabled' : ''}>${m.brake ? 'Release the brake' : 'Engage the brake'}</button><p class="note">Lift the knob and turn it ${m.brake ? 'clockwise' : 'counterclockwise'}. The unit then needs a reset. On the real station this is done with the trainer.</p></div>` : '';
const envBox = () => `<div class="trainer"><p><b>Working conditions (trainer)</b></p>${N === 5 ? `<label for="eLight">Camera light</label><select id="eLight">${[['normal', 'Normal'], ['dim', 'Dim, one lamp failing'], ['bright', 'Too bright']].map(o => `<option value="${o[0]}" ${o[0] === S.env.light ? 'selected' : ''}>${o[1]}</option>`).join('')}</select><label for="ePla">Plastic pieces</label><select id="ePla"><option value="grey">Grey, as supplied</option><option value="orange" ${S.env.plastic === 'orange' ? 'selected' : ''}>New orange batch</option></select>` : ''}<label class="check" for="ePlate"><input type="checkbox" id="ePlate" ${S.env.plate ? 'checked' : ''}>Black backplates fitted</label></div>`;
const NAMES = ['Recognition', 'Configuration', 'Launch', 'Validation'];
const oddBox = () => { const o = SIM.strange(model(m.ad, 'ad'), { ...m.run, speed: m.cfg.speed, acc: m.cfg.acc, dec: m.cfg.dec }), top = [...o.z].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0]; return `<label for="ad">Anomaly detection model</label><select id="ad">${modelOpts(m.ad, 'ad')}</select><p class="${o.odd ? 'warn' : 'good'}">The model says: ${o.odd ? `anomalous. The ${top[0]} is unusually ${top[1] > 0 ? 'high' : 'low'}.` : 'normal movement.'}</p><p class="note">${m.brake ? 'The brake was engaged. Mark the launch as anomalous, so that it is not used for training.' : 'The brake was off.'}</p>`; };
// ---- the Data page, laid out like the one of the real station: workspace summary, then one row for each launch
const ICON = { eye: '<path d="M1 8s2.6-4.7 7-4.7S15 8 15 8s-2.6 4.7-7 4.7S1 8 1 8z"/><circle cx="8" cy="8" r="2"/>', pen: '<path d="M2.5 13.5l.7-3 7.6-7.6 2.3 2.3-7.6 7.6z"/>', bin: '<path d="M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4"/>', sieve: '<path d="M2 3h12L9.5 8.5v4.5l-3-1.5v-3z"/>', yes: '<path d="M3 8.5l3.3 3.3L13 5"/>', no: '<path d="M4 4l8 8M12 4l-8 8"/>' };
const icon = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 16 16" width="17" height="17" aria-hidden="true">${ICON[k]}</svg>`;
// a tower lying on its side: the bottom piece is on the left, and empty places are hatched
const lying = t => { const P = 20, H = 32, k = H / SIM.W.B; return `<svg class="tw" width="${P * 5 + 1}" height="${H + 2}" role="img" aria-label="Tower from the bottom: ${esc(towerName(t))}">${[0, 1, 2, 3, 4].map(i => { const c = t[i], h = (c ? SIM.W[c] : SIM.W.b) * k, x = i * P + .5, y = (H - h) / 2 + 1; return c ? `<rect x="${x}" y="${y}" width="${P}" height="${h}" fill="${FILL[c.toLowerCase()]}" stroke="#14181b" stroke-width=".6"/><path d="M${x} ${y + h * .37}h${P}M${x} ${y + h * .63}h${P}" stroke="#14181b" stroke-width="2.2"/>` : `<rect x="${x}" y="${y}" width="${P}" height="${h}" class="gap"/>`; }).join('')}</svg>`; };
const chip = c => { const w = SIM.W[c] * 24 / SIM.W.B; return `<svg width="24" height="19" role="img" aria-label="${pname(c)}"><rect x="${24 - w + .5}" y=".5" width="${w - 1}" height="18" fill="${FILL[c.toLowerCase()]}" stroke="#14181b" stroke-width=".6"/><path d="M${24 - w * .63} .5v18M${24 - w * .37} .5v18" stroke="#14181b" stroke-width="1.7"/></svg>`; };
const tall = n => `<svg width="11" height="44" role="img" aria-label="${n} ${n > 1 ? 'pieces' : 'piece'} high"><rect x=".5" y=".5" width="10" height="43" class="gap"/><rect x=".5" y="${43.5 - n * 8.6}" width="10" height="${n * 8.6}" fill="var(--soft)"/></svg>`;
const stamp = at => { const d = new Date(at), h = d.getHours(), z = n => String(n).padStart(2, '0'); return at ? `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()} ${h % 12 || 12}:${z(d.getMinutes())} ${h < 12 ? 'a.m.' : 'p.m.'}` : ''; };
const COLS = { id: ['ID', x => x.id], at: ['Date', x => x.at || 0], tower: ['Tower', x => x.tower.length + x.tower.join('')], acc: ['Acceleration', x => x.acc], done: ['Completed', () => 1], success: ['Successful launch', x => +x.success], anomaly: ['Anomalous launch', x => +!!x.anomaly] };
const summary = w => { const n = {}, tall5 = [0, 0, 0, 0, 0]; w.runs.forEach(x => { x.tower.forEach(c => n[c] = (n[c] || 0) + 1); tall5[x.tower.length - 1]++; });
  return `<div class="sum"><div class="wsp"><i aria-hidden="true">${esc(w.name[0].toUpperCase())}</i><div><label for="ws" class="sr">Active workspace</label><select id="ws">${S.ws.map(x => `<option value="${x.id}" ${x.id === w.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><p>Total launches: ${w.runs.length}</p></div></div>
    <div class="uni"><p>Unique towers</p><p>${new Set(w.runs.map(x => x.tower.join(''))).size}</p></div>
    <div class="cnt">${['b', 'm', 'p', 'B', 'M', 'P'].map(c => `<span>${chip(c)}${n[c] || 0}</span>`).join('')}</div>
    <div class="hts">${tall5.map((q, i) => `<span>${tall(i + 1)}${q}</span>`).join('')}</div>
    <button id="man" class="go" aria-expanded="${managing()}">Manage workspaces</button></div>`; };
const managing = () => m.man ?? S.ws.length < 2; // open until the first workspace has been created
const shown = w => { const [k, up] = m.sort || ['id', 0], f = m.filt || {}, v = COLS[k][1];
  return w.runs.filter(x => (!f.ok || (f.ok === 'yes') === !!x.success) && (!f.odd || (f.odd === 'yes') === !!x.anomaly)).sort((a, b) => { const p = v(a), q = v(b); return (p < q ? -1 : p > q ? 1 : a.id - b.id) * (up ? 1 : -1); }); };
const launches = w => { const all = shown(w), rows = m.all ? all : all.slice(0, 12), [k, up] = m.sort || ['id', 0], pick = m.pick || [], f = m.filt || {}, opt = (v, l) => l.map(o => `<option value="${o[0]}" ${o[0] === (v || '') ? 'selected' : ''}>${o[1]}</option>`).join('');
  return `<div class="bar2"><button id="rubs" class="sq bin ${m.rub === 'sel' ? 'sure' : ''}" ${pick.length ? '' : 'disabled'} aria-label="Delete the selected launches">${icon('bin')}${m.rub === 'sel' ? `Delete ${pick.length}?` : ''}</button><button id="sieve" class="sq" aria-expanded="${!!m.sieve}">${icon('sieve')}Filter${f.ok || f.odd ? ' (on)' : ''}</button></div>
    ${m.sieve ? `<div class="split2 sieve"><div><label for="fOk">Successful launch</label><select id="fOk">${opt(f.ok, [['', 'All'], ['yes', 'Yes'], ['no', 'No']])}</select></div><div><label for="fOdd">Anomalous launch</label><select id="fOdd">${opt(f.odd, [['', 'All'], ['yes', 'Yes'], ['no', 'No']])}</select></div></div>` : ''}
    <div class="scroll"><table class="runs"><thead><tr><th><input type="checkbox" id="every" aria-label="Select all launches shown" ${rows.length && rows.every(x => pick.includes(x.id)) ? 'checked' : ''}>${Object.entries(COLS).map(([c, q]) => `<th ${c === k ? `aria-sort="${up ? 'ascending' : 'descending'}"` : ''}><button id="s_${c}" data-sort="${c}">${q[0]}</button>${c === k ? `<span aria-hidden="true">${up ? '▴' : '▾'}</span>` : ''}`).join('')}<th><span class="sr">Actions</span></tr></thead><tbody>${rows.map(x => { const extra = [x.speed !== 1100 ? fmt(x.speed) + ' mm/s' : '', x.dec !== x.acc ? 'dec. ' + fmt(x.dec) : '', x.brake ? 'brake' : ''].filter(Boolean).join(', '), rub = m.rub === x.id;
      return `<tr class="${x.id === m.open ? 'sel' : ''} ${EXP().drop?.(x) ? 'drop' : ''}"><td><input type="checkbox" id="k${x.id}" data-pick="${x.id}" aria-label="Select launch ${x.id}" ${pick.includes(x.id) ? 'checked' : ''}><td>${x.id}<td>${stamp(x.at)}${x.g ? `<br><span class="note">${esc(x.g)}</span>` : ''}<td>${lying(x.tower)}<td>${x.acc}${extra ? `<br><span class="note">${extra}</span>` : ''}<td>Yes<td>${x.success ? icon('yes', 'good') : icon('no', 'warn')}<span class="sr">${x.success ? 'Yes' : 'No'}</span><td>${x.anomaly ? 'Yes' : 'No'}<td><div class="acts"><button id="o${x.id}" class="sq" data-open="${x.id}" title="View" aria-label="View launch ${x.id}" aria-expanded="${x.id === m.open && !m.edit}">${icon('eye')}</button><button id="e${x.id}" class="sq" data-edit="${x.id}" title="Edit" aria-label="Edit launch ${x.id}" aria-expanded="${x.id === m.open && !!m.edit}">${icon('pen')}</button><button id="d${x.id}" class="sq bin ${rub ? 'sure' : ''}" data-rub="${x.id}" title="Delete" aria-label="${rub ? 'Really delete' : 'Delete'} launch ${x.id}">${rub ? 'Delete?' : icon('bin')}</button></div></tr>`; }).join('')}</tbody></table></div>${rows.length ? '' : `<p>${w.runs.length ? 'No launch matches the filter.' : 'No launches here yet. Every launch you save goes into the active workspace.'}</p>`}${rows.length ? `<p class="note">Acceleration in mm/s².${EXP().drop ? ' Faded launches are left out of the training.' : ''}</p>` : ''}${all.length > 12 ? `<button id="all">${m.all ? 'Show the first 12 only' : `Show all ${all.length}`}</button>` : ''}`; };
const toDetail = () => setTimeout(() => { const e = $('detail'), P = $('panel'); if (!e) return; if (docked.matches) e.scrollIntoView({ block: 'start' }); else P.scrollTop = e.offsetTop - 60; }, 80);
const TABS = {
  guide: null,
  launcher: ['Launcher', () => `<ol class="phases">${NAMES.map((n, i) => `<li ${i === m.phase ? 'aria-current="step"' : ''} class="${i <= m.phase ? 'on' : ''}">${n}</li>`).join('')}</ol>${PHASES[m.phase]()}`],
  training: null,
  data: ['Data', () => {
    const w = space(), r = w.runs.find(x => x.id === m.open);
    return `<h2 class="sr">Data</h2>${summary(w)}${managing() ? `<form id="newws"><label for="wsn">New workspace name</label><div class="row tight"><input id="wsn" maxlength="40" placeholder="B1-M1-G1-NC01" autocomplete="off"><button>Create</button></div></form>` : ''}
      ${EXP().data?.() || ''}${launches(w)}
      ${r ? `<h3 id="detail">Launch ${r.id}, at ${fmt(r.acc)} mm/s²${r.brake ? ' with the brake' : ''}</h3><p>${esc(towerName(r.tower))}, from the bottom. Speed limit ${fmt(r.speed)} mm/s. The movement took ${r.T.toFixed(2)} s.${r.env ? ` Taken in ${envText(r.env)}.` : ''}</p>${m.edit ? '' : r.trace ? `${N === 6 && w.runs.length > 1 ? `<label for="vs">Compare with</label><select id="vs"><option value="">No other launch</option>${w.runs.filter(x => x !== r && x.trace).map(x => `<option value="${x.id}" ${x.id === m.vs ? 'selected' : ''}>${fmt(x.speed)} mm/s, ${fmt(x.acc)} mm/s²${x.brake ? ', brake' : ''}</option>`).join('')}</select>` : ''}${m.vs && N === 6 ? '<ul class="legend"><li class="ML"><i></i>This launch</li><li class="DL"><i></i>Compared launch</li></ul>' : ''}<div class="chart" data-c="f"></div><div class="chart" data-c="v"></div><div class="chart" data-c="x"></div><p class="note">Simulated signals. Point at a graph to read values.</p>` : '<p class="note">A simulated launch from another group. Its graphs were not kept.</p>'}<div class="row"><button id="relabel">Change label to ${r.success ? 'Fall' : 'Success'}</button>${N === 6 ? `<button id="reodd">Mark as ${r.anomaly ? 'not anomalous' : 'anomalous'}</button>` : ''}<button id="del">Delete launch</button></div>` : ''}`;
  }]
};

// ---- line graph with a readout
function chart(el, xs, ys, name, unit, xs2 = [], ys2 = []) {
  const W = el.clientWidth, H = 130, l = 44, b = 22, t = 8, r = 8, xm = Math.max(xs[xs.length - 1], ...xs2), raw = Math.max(...ys, ...ys2), e = 10 ** Math.floor(Math.log10(raw)), ym = [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= raw), lo = Math.min(...ys, ...ys2) < 0 ? -ym : 0;
  const X = v => l + v / xm * (W - l - r), Y = v => t + (ym - v) / (ym - lo) * (H - t - b);
  el.innerHTML = `<p><b>${name}</b> <span class="read">${unit}</span></p><svg width="${W}" height="${H}" role="img" aria-label="${name} over time, highest ${raw.toFixed(1)} ${unit}">${(lo ? [-1, 0, 1] : [0, .5, 1]).map(k => `<line x1="${l}" x2="${W - r}" y1="${Y(k * ym)}" y2="${Y(k * ym)}" class="grid"/><text x="${l - 6}" y="${Y(k * ym) + 4}" text-anchor="end">${+(k * ym).toFixed(1)}</text>`).join('')}<text x="${l}" y="${H - 4}">0 s</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${xm.toFixed(2)} s</text>${xs2.length ? `<polyline class="second" points="${xs2.map((v, i) => X(v).toFixed(1) + ',' + Y(ys2[i]).toFixed(1)).join(' ')}"/>` : ''}<polyline points="${xs.map((v, i) => X(v).toFixed(1) + ',' + Y(ys[i]).toFixed(1)).join(' ')}"/><line class="cross" y1="${t}" y2="${H - b}" visibility="hidden"/><circle r="4" visibility="hidden"/></svg>`;
  const svg = el.lastChild, cr = svg.querySelector('.cross'), dot = svg.querySelector('circle'), out = el.querySelector('.read');
  svg.onpointermove = ev => { const q = (ev.offsetX - l) / (W - l - r) * xm; let i = 0; xs.forEach((v, j) => { if (Math.abs(v - q) < Math.abs(xs[i] - q)) i = j; }); const x = X(xs[i]); cr.setAttribute('x1', x); cr.setAttribute('x2', x); dot.setAttribute('cx', x); dot.setAttribute('cy', Y(ys[i])); cr.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible'); out.textContent = `${ys[i].toFixed(1)} ${unit} at ${xs[i].toFixed(2)} s`; };
  svg.onpointerleave = () => { cr.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); out.textContent = unit; };
}

// ---- drawing the page
let drawing = 0;
let held = false, owed = false;
const draw = () => { if (held) owed = true; else if (!drawing) drawing = requestAnimationFrame(paint); };
addEventListener('pointerdown', e => { held = !!e.target.closest?.('button,label'); }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { held = false; if (owed) { owed = false; draw(); } }), true);
const AFTER = [];
function paint() {
  drawing = 0; if (held) { owed = true; return; } const [t, c] = status(), keep = document.activeElement?.id, top = $('panel').scrollTop;
  $('state').className = c; $('state').textContent = t;
  $('bDoor').textContent = m.door ? 'Close door' : 'Open door'; $('bStop').textContent = m.estop ? 'Release E-stop' : 'E-stop'; $('bReset').className = !m.ready && !m.door && !m.estop ? 'hot' : '';
  $('bCol').hidden = !m.fallen || !!m.busy || !!m.cut;
  $('tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === S.tab}">${v[0]}</button>`).join('');
  $('said').hidden = !m.said; $('said').textContent = m.said;
  $('body').innerHTML = (TABS[S.tab] || TABS.launcher)[1]();
  const r = S.tab === 'data' && space().runs.find(x => x.id === m.open);
  const vs = N === 6 && r ? space().runs.find(x => x.id === m.vs && x !== r) : undefined;
  if (r?.trace) for (const el of document.querySelectorAll('#body .chart')) chart(el, r.trace.t, r.trace[el.dataset.c], { f: 'Force', v: 'Speed', x: 'Position' }[el.dataset.c], { f: 'N', v: 'mm/s', x: 'mm' }[el.dataset.c], vs?.trace.t, vs?.trace[el.dataset.c]);
  AFTER.forEach(f => f()); $('panel').scrollTop = top;
  if (keep && document.activeElement?.id !== keep) $(keep)?.focus({ preventScroll: true });
}
const go = tab => { S.tab = tab; m.said = ''; m.rub = 0; save(); draw(); requestAnimationFrame(() => $('panel').scrollTop = 0); };
const setCfg = (k, v) => {
  const [lo, hi] = k === 'speed' ? [100, 1100] : [500, 3500]; v = Math.round(Math.min(hi, Math.max(lo, +v || lo)) / 10) * 10; const c = m.cfg;
  c[k] = v; if (c.link && k !== 'speed') c.acc = c.dec = v; m.touched = true;
  for (const q of ['speed', 'acc', 'dec']) { $(q).value = c[q]; if (document.activeElement !== $(q + 'N') || q !== k) $(q + 'N').value = c[q]; }
  const p = SIM.predict(model(m.rp), m.virt, c.speed, c.acc, c.dec); $('pv').textContent = verdict(p); $('pp').textContent = `Success confidence ${(p * 100).toFixed(0)}%`; $('pb').innerHTML = bar(p);
};
const noted = () => { if (m.rp !== 'factory' && m.phase === 1) { const c = m.cfg, p = SIM.predict(model(m.rp), m.virt, c.speed, c.acc, c.dec), t = { m: model(m.rp).name, k: model(m.rp).type, tower: [...m.virt], acc: c.acc, p }; S.tests = [...S.tests.filter(q => !(q.m === t.m && q.acc === t.acc && same(q.tower, t.tower))), t].slice(-30); save(); } };

const CLICK = {
  photo: L.photo, predict: L.predict, launch: L.launch, cancel: L.cancel, validate: L.validate, replay: L.replay, savel: L.save, ropen: () => L.back(true), rclosed: () => L.back(false),
  fEstop: ops.estop, fReset: ops.reset, fHome: () => L.back(false), collect: ops.collect, collect2: ops.collect, pop() { m.tower.pop(); M.popPiece(); toPhase(0); }, shut: ops.door, opend: ops.door,
  brk: ops.brake, all() { m.all = !m.all; draw(); }, reodd() { const r = space().runs.find(x => x.id === m.open); r.anomaly = !r.anomaly; save(); draw(); }, // the label decides whether the launch is used for training
  flip() { m.val.pic ^= 1; draw(); }, wadd() { m.virt.push('P'); m.whatif = true; draw(); noted(); }, wdel() { m.virt.pop(); draw(); noted(); }, wreal() { m.virt = [...m.tower]; draw(); },
  relabel() { const r = space().runs.find(x => x.id === m.open); r.success = !r.success; save(); draw(); }, del() { const w = space(); w.runs = w.runs.filter(x => x.id !== m.open); m.open = null; save(); draw(); },
  man() { m.man = !managing(); draw(); }, sieve() { m.sieve = !m.sieve; draw(); }, rubs() { if (m.rub !== 'sel') m.rub = 'sel'; else { m.rub = 0; rubOut(m.pick); } draw(); }
};
const rubOut = l => { const w = space(); w.runs = w.runs.filter(x => !l.includes(x.id)); if (l.includes(m.open)) m.open = null; m.pick = (m.pick || []).filter(i => !l.includes(i)); save(); };
const stored = (n, o) => { try { o ||= JSON.parse(localStorage.getItem(keyOf(n))); } catch { } const f = fresh(); return o?.v === 1 ? { ...f, ...o } : f; };
// open another experiment: the machine is cleared and that experiment's own work comes back
function enter(n) {
  if (n === N) return true; if (m.busy || m.cut) { say(m.cut ? 'Put the machine right first, then change the experiment.' : 'Wait for the machine to finish.'); return false; }
  save(); N = n; S = stored(n); if (m.brake) M.brake(false); M.clearTower(); if (!m.home) M.returnHome(false); if (m.door) M.door(false); if (m.estop) M.estop(false);
  Object.assign(m, { tower: [], fallen: false, picked: false, door: false, estop: false, ready: true, home: true, brake: false, why: '', cfg: { speed: 1100, acc: 1000, dec: 1000, link: true }, touched: false, rp: 'factory', ap: 'factory', tr: 'factory', fi: 'factory', ad: 'factory', open: null, vs: null, step: undefined, trained: null, said: '', all: false, sure: 0, man: undefined, sort: null, filt: null, sieve: false, pick: [], rub: 0, edit: false });
  M.lamp('reset', false); M.lamp('start', true); M.env(S.env); S.tab = 'guide'; try { history.replaceState(null, '', '#nocode-0' + n); } catch { } EXP().open?.(); toPhase(0); M.view('work'); requestAnimationFrame(() => $('panel').scrollTop = 0); return true;
}
function boot(old) {
  N = old?.N || +(/^#nocode-0([1-6])$/.exec(location.hash) || [0, 1])[1]; S = stored(N, old?.S);
  try { document.createElement('canvas').getContext('webgl2').getExtension('x'); } catch { $('state').textContent = '3D is switched off'; $('body').innerHTML = '<h2>This browser cannot show the 3D machine</h2><p>Open the page in the latest Chrome or Edge. In the browser settings, turn on graphics acceleration, then reload.</p>'; return; }
  M = createMachine($('c'), id => {
    if (id === 'screen' && !M.isTouch() && !docked.matches) { M.touch(true); if (S.tab === 'guide') picked(id); return; }
    if (id.startsWith('piece:')) return S.tab === 'launcher' && !m.phase ? addPiece(id[6]) : picked('tray');
    if (id === 'tower' && m.fallen && S.tab !== 'guide') return ops.collect(); // a fallen piece can be selected on the machine
    if (S.tab === 'guide') return picked(id); // while exploring, parts are named, not operated
    if (id === 'door') ops.door(); else if (id === 'estop') ops.estop(); else if (id === 'reset') ops.reset(); else if (id === 'brake' && N === 6) ops.brake(); picked(id);
  });
  M.lamp('start', true); M.env(S.env); EXP().open?.();
  $('exp').innerHTML = Object.entries(EXPS).map(([n, x]) => `<option value="${n}">NOCODE_0${n}: ${x.title}</option>`).join(''); $('exp').value = N; $('exp').onchange = e => { if (!enter(+e.target.value)) e.target.value = N; };
  addEventListener('hashchange', () => { const n = /^#nocode-0([1-6])$/.exec(location.hash); if (n && enter(+n[1])) $('exp').value = N; });
  const V = [['touch', 'Touchscreen'], ['machine', 'Whole machine'], ['work', 'Work area'], ['tower', 'Tower'], ['panel', 'Buttons']], P = $('panel');
  $('views').innerHTML = V.map(v => `<button data-v="${v[0]}">${v[1]}</button>`).join('') + '<button id="big">Full view</button>';
  $('views').onclick = e => { const v = e.target.dataset.v; if (v === 'touch') M.touch(true); else if (v) M.view(v); else if (e.target.id === 'big') M.touch(false); };
  M.onView = n => document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === n));
  M.onScreen = t => { P.style.transform = t || ''; P.style.visibility = t || docked.matches ? '' : 'hidden'; };
  M.onLayout = l => {
    if (docked.matches) { P.style.width = P.style.height = ''; return; } P.style.width = l.dw + 'px'; P.style.height = l.dh + 'px';
    const i = l.inset, q = $('live').style, st = $('stage').style; q.left = i.x + 'px'; q.top = i.y + 'px'; q.width = i.w + 'px'; q.height = i.h + 'px';
    st.setProperty('--vx', (l.beside ? i.x : i.x + i.w + 12) + 'px'); st.setProperty('--vy', (l.beside ? i.y + i.h + 10 : i.y) + 'px');
  };
  M.onTouch = (on, there) => {
    document.body.classList.toggle('touch', on); $('live').hidden = !(on && there); if (docked.matches) return;
    P.inert = !(on && there); (on ? $('bar') : $('far')).append($('ctl'));
  };
  const dock = () => { const d = docked.matches; if (d) { document.body.classList.remove('touch'); $('live').hidden = true; P.inert = false; P.style.transform = P.style.visibility = ''; $('far').append($('ctl')); } M.dock(d); if (!d) M.touch(true); };
  docked.addEventListener('change', dock);
  M.onFrame = () => { const w = m.pin && M.where(m.pin === 'tray' ? 'piece:M' : m.pin); $('pin').hidden = !w || !w.on; if (w) { const v = w.v; $('pin').style.left = Math.min(v.x + v.w - 75, Math.max(v.x + 75, w.x)) + 'px'; $('pin').style.top = Math.max(v.y + 76, Math.min(v.y + v.h, w.y)) + 'px'; } };
  $('c').onkeydown = e => { const k = { ArrowLeft: () => M.turn(-.15), ArrowRight: () => M.turn(.15), '+': () => M.zoom(.88), '-': () => M.zoom(1.14) }[e.key]; if (k) { e.preventDefault(); k(); } };
  $('bDoor').onclick = ops.door; $('bStop').onclick = ops.estop; $('bReset').onclick = ops.reset; $('bCol').onclick = ops.collect;
  $('tabs').onclick = e => { const t = e.target.dataset.tab; if (t) go(t); };
  P.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.step !== undefined) return; if (d.add) addPiece(d.add); else if (d.up) { setCfg(d.up, m.cfg[d.up] + 10); noted(); } else if (d.dn) { setCfg(d.dn, m.cfg[d.dn] - 10); noted(); }
    else if (d.open || d.edit) { const i = +(d.open || d.edit), e = !!d.edit; m.open = m.open === i && !!m.edit === e ? null : i; m.edit = e; m.rub = 0; draw(); toDetail(); }
    else if (d.rub) { if (m.rub !== +d.rub) m.rub = +d.rub; else { m.rub = 0; rubOut([+d.rub]); } draw(); } // the first press asks, the second one deletes
    else if (d.sort) { const [k, up] = m.sort || ['id', 0]; m.sort = [d.sort, d.sort === k ? !up : 0]; draw(); } else if (d.goto) go(d.goto); else if (CLICK[b.id]) CLICK[b.id]();
  });
  P.addEventListener('input', e => { const i = e.target.id; if (['speed', 'acc', 'dec'].includes(i)) setCfg(i, e.target.value); });
  P.addEventListener('change', e => {
    const t = e.target, i = t.id, d = t.dataset;
    if (['speed', 'acc', 'dec'].includes(i)) noted(); else if (/^(speed|acc|dec)N$/.test(i)) { setCfg(i.slice(0, -1), t.value); t.value = m.cfg[i.slice(0, -1)]; noted(); }
    else if (d.lv) { m.virt[d.lv] = t.value; if (m.phase) { m.whatif = true; noted(); } draw(); } else if (i === 'rp') { m.rp = t.value; draw(); noted(); }
    else if (i === 'ap') { m.ap = t.value; suggest(); m.touched = true; Object.assign(m.cfg, { acc: m.sugg, dec: m.sugg }); draw(); } else if (i === 'ad') { m.ad = t.value; draw(); }
    else if (i === 'tr') { m.tr = t.value; if (m.photo0) { m.pred = SIM.recognise(m.tower, S.seed++); if (m.tr !== 'factory') m.pred.ai = SIM.readTower(model(m.tr, 'tr'), m.feat0).slice(0, m.tower.length).map(q => q.c); m.virt = [...m.pred.ai]; } draw(); }
    else if (i === 'fi') { m.fi = t.value; const v = m.val; v.pieces = inspect(model(m.fi, 'fi'), m.feat1, m.tower.length); v.ai = [...v.pieces]; v.ok = v.pieces.every(Boolean); draw(); }
    else if (i === 'eLight') setEnv({ light: t.value }); else if (i === 'ePla') setEnv({ plastic: t.value }); else if (i === 'ePlate') setEnv({ plate: t.checked }); else if (i === 'vs') { m.vs = +t.value || null; draw(); }
    else if (i === 'link') { m.cfg.link = t.checked; if (t.checked) setCfg('acc', m.cfg.acc); } else if (d.pv) m.val.pieces[d.pv] = t.checked; else if (i === 'ok') m.val.ok = t.checked; else if (i === 'an') m.val.anomaly = t.checked;
    else if (d.pick) { const n = +d.pick; m.pick = (m.pick || []).filter(x => x !== n).concat(t.checked ? n : []); m.rub = 0; draw(); }
    else if (i === 'every') { const l = shown(space()); m.pick = t.checked ? (m.all ? l : l.slice(0, 12)).map(x => x.id) : []; m.rub = 0; draw(); }
    else if (i === 'fOk' || i === 'fOdd') { m.filt = { ...m.filt, [i === 'fOk' ? 'ok' : 'odd']: t.value }; m.pick = []; draw(); }
    else if (i === 'ws') { S.active = +t.value; m.open = null; m.pick = []; m.rub = 0; save(); draw(); }
  });
  P.addEventListener('submit', e => {
    e.preventDefault(); if (e.target.id !== 'newws') return; const n = $('wsn').value.trim(); if (!n) return say('Type a name for the workspace.');
    if (S.ws.some(w => w.name === n)) return say('That name is already used.'); const w = { id: S.next++, name: n, runs: [] }; S.ws.push(w); S.active = w.id; m.open = null; m.pick = []; m.rub = 0; m.man = undefined; save(); say(`"${n}" created. It is now the active workspace.`);
  });
  let wide = 0; const ro = new ResizeObserver(() => { if ($('panel').clientWidth !== wide) { wide = $('panel').clientWidth; draw(); } }); ro.observe($('panel'));
  self.claude?.hot?.snapshot?.(() => ({ S, N })); toPhase(0); draw();
  // start with the whole machine in view, then walk up to its touchscreen
  if (docked.matches) dock(); else { M.dock(false); P.inert = true; setTimeout(() => { if (!docked.matches && !document.body.classList.contains('touch')) { M.view('work'); M.touch(true); } }, 1100); }
}

