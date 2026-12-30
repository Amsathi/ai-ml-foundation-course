/* Sign-in, saved progress and AI marking. Talks only to the course server set in config.js. */
(() => {
const URL_ = window.COURSE_SERVER || '', ME = 'course-me', QUEUE = 'course-queue';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const newId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
let me = get(ME), box, busy = false;
const C = window.Course = {on: !!URL_, get me() { return me; }, newId, submit, listeners: []};
if (!C.on) return;

async function call(data) {
  const r = await fetch(URL_, {method: 'POST', body: JSON.stringify(data)}); // plain text body, so the browser needs no extra permission request
  if (!r.ok) throw new Error('Server answered ' + r.status);
  return r.json();
}
async function mine(data) {
  const r = await call({...data, id: me.id, token: me.token});
  if (r.signIn) { setMe(null); draw('Please sign in again.'); }
  return r;
}
function setMe(v) { me = v; put(ME, v); }
function progress(p) { if (me && p) { setMe({...me, progress: p}); C.listeners.forEach(f => f(p)); } }
async function submit(data) { const r = await mine({action: 'submit', ...data}); progress(r.progress); draw(); return r; }

const page = location.pathname.match(/(lesson|quiz)-(\d+(?:\.\d+)?)\.html$/) || [];
async function flush() {
  if (!me || busy) return; busy = true;
  try { for (let q = get(QUEUE) || []; me && q.length; q = get(QUEUE) || []) { const r = await mine({action: 'event', ...q[0]}); if (!r.ok && !r.drop) break; progress(r.progress); put(QUEUE, (get(QUEUE) || []).filter(x => x.rid !== q[0].rid)); } }
  catch (e) { /* offline: the queue is sent next time */ }
  busy = false; draw();
}
function record(e) { put(QUEUE, [...(get(QUEUE) || []), {...e, rid: newId()}]); draw(); flush(); }

const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const k in a) k in e ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids); return e; };
function draw(msg) {
  const queue = get(QUEUE) || [], [, kind, item] = page, waiting = queue.some(q => q.what === kind && q.item === item);
  box.replaceChildren(el('h2', {textContent: 'My progress'}));
  if (!me) {
    const id = el('input', {id: 'cId', type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: false, required: true, maxLength: 120}), pin = el('input', {id: 'cPin', type: 'password', inputMode: 'numeric', autocomplete: 'current-password', pattern: '\\d{4}', maxLength: 4, required: true, title: '4 numbers'});
    const out = el('p', {className: 'cmsg', role: 'status', textContent: msg || ''}), go = el('button', {type: 'submit', textContent: 'Sign in'});
    const f = el('form', {}, el('p', {textContent: 'Sign in once on this device to save your lessons, quiz scores and marks.' + (waiting ? ' Your score on this page is kept until you sign in.' : '')}),
      el('label', {htmlFor: 'cId', textContent: 'The email or roll number you use on Explenet'}), id, el('label', {htmlFor: 'cPin', textContent: 'Your PIN of 4 numbers (the first time, choose one and remember it)'}), pin, go, out,
      el('p', {className: 'csmall', textContent: 'Your teacher can see your name, progress, answers and marks. When you submit a task, an AI service marks your answers. It does not get your name or email, so leave personal details out of your answers.'}));
    f.addEventListener('submit', async e => {
      e.preventDefault(); go.disabled = true; out.textContent = 'Signing in…';
      try { const r = await call({action: 'login', id: id.value, pin: pin.value}); if (r.ok) { setMe({id: r.id, name: r.name, token: r.token, progress: r.progress}); C.listeners.forEach(l => l(r.progress)); draw(); flush(); return; } out.textContent = r.error; }
      catch (x) { out.textContent = 'We could not reach the course server. Check your internet and try again.'; }
      go.disabled = false;
    });
    box.append(f); return;
  }
  const p = me.progress || {lessons: [], quizzes: {}};
  const q = Object.values(p.quizzes).length;
  box.append(el('p', {}, 'Signed in as ', el('b', {textContent: me.name || me.id}), `. Lessons done: ${new Set(p.lessons).size}. Quizzes done: ${q} of 7.`));
  if (kind === 'lesson') {
    if (p.lessons.includes(item)) box.append(el('p', {className: 'cdone', textContent: `✓ Lesson ${item} is complete.`}));
    else if (waiting) box.append(el('p', {role: 'status', textContent: 'Saving… If you are offline, this is saved the next time you open a lesson.'}));
    else { const b = el('button', {type: 'button', textContent: `Mark lesson ${item} as complete`}); b.addEventListener('click', () => { record({what: 'lesson', item}); }); box.append(b); }
  }
  if (kind === 'quiz') { const s = p.quizzes[item]; box.append(el('p', {role: 'status', textContent: waiting ? 'Saving your score…' : s ? `Your best saved score for this quiz: ${s.score} / ${s.max}.` : 'Answer every question and your score is saved here.'})); }
  if (msg) box.append(el('p', {className: 'cmsg', textContent: msg}));
  const out = el('button', {type: 'button', className: 'cout', textContent: 'Sign out and clear my answers from this device'});
  out.addEventListener('click', () => { try { Object.keys(localStorage).filter(k => /^(course-|mentric-(m1-case|capstone))/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); });
  box.append(out);
}
async function refresh() { if (!me) return; try { const r = await mine({action: 'status'}); if (r.ok) { setMe({...me, name: r.name}); progress(r.progress); draw(); } } catch (e) {} }

document.head.append(el('style', {textContent: `#my-progress{position:relative;z-index:4;border:2px solid var(--ink);border-radius:16px;background:var(--bg);color:var(--ink);padding:18px 20px;margin:32px 0;scroll-margin-top:16px}#my-progress h2{margin:0 0 8px;font-size:24px}#my-progress p{margin:8px 0}#my-progress label{display:block;font-weight:700;font-size:16px;margin:12px 0 4px}#my-progress input{font:inherit;font-size:16px;width:100%;max-width:420px;min-height:44px;border:1.5px solid var(--soft);border-radius:10px;background:var(--bg);color:var(--ink);padding:8px 12px;display:block}#my-progress form button{margin-top:14px}#my-progress .cmsg{font-weight:700}#my-progress .cdone{font-weight:700;color:var(--ok)}#my-progress .csmall{font-size:15px;color:var(--soft)}#my-progress .cout{display:block;margin-top:14px;padding:4px 0;min-height:44px;border:0;background:none;color:var(--soft);font-weight:500;font-size:15px;text-decoration:underline;text-align:left}`}));
document.querySelectorAll('[data-local]').forEach(e => e.hidden = true); document.querySelectorAll('[data-server]').forEach(e => e.hidden = false);
box = el('section', {id: 'my-progress'}); box.setAttribute('aria-label', 'My progress');
const navs = document.querySelectorAll('nav.navl'), nav = navs[navs.length - 1], main = document.querySelector('main') || document.body;
nav ? nav.before(box) : main.append(box);
draw();
const fin = page[1] === 'quiz' && document.getElementById('final');
if (fin) { let sent = false; const look = () => { const m = !sent && !fin.hidden && (fin.querySelector('b') || fin).textContent.match(/(\d+)\s*\/\s*(\d+)/); if (m) { sent = true; record({what: 'quiz', item: page[2], score: +m[1], max: +m[2]}); } };
  new MutationObserver(look).observe(fin, {attributes: true, childList: true, characterData: true, subtree: true}); }
flush().then(refresh); addEventListener('online', flush);
})();
