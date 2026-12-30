/* store.js - student progress. Saved in this browser; also sent to the backend when one is connected. */
(function () {
  'use strict';
  const KEY = 'maial.v1'; let mem = {};
  const read = k => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return mem[k] || null; } };
  const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const id = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));

  const S = window.STORE = {
    data: Object.assign({ student: { id: id(), name: '', roll: '' }, progress: {} }, read(KEY)),
    backend: { ok: false, ai: false },
    api: p => (window.LAB_CONFIG.apiBase || '').replace(/\/$/, '') + p,
    get(x) { return S.data.progress[x] = S.data.progress[x] || { observations: [], notes: '', conclusion: '', answers: {}, score: null }; },
    save() {
      const ok = write(KEY, S.data);
      if (S.backend.ok) { clearTimeout(S.t); S.t = setTimeout(S.sync, 1500); }
      return ok;
    },
    // Completed = experiment was run and recorded at least once, and the quiz was passed.
    state(x, pass) {
      const p = S.data.progress[x]; if (!p) return { pct: 0, done: false, started: false };
      const ran = p.observations.length > 0, quiz = p.score != null && p.score >= pass;
      return { pct: (p.read ? 20 : 0) + (ran ? 40 : 0) + (quiz ? 40 : 0), done: ran && quiz, started: !!(p.read || ran || p.score != null), ran, quiz };
    },
    reset() { S.data.progress = {}; S.save(); },
    draft: { get: () => read('maial.content'), set: v => write('maial.content', v), clear() { delete mem['maial.content']; try { localStorage.removeItem('maial.content'); } catch (e) { /* storage blocked */ } } },

    async connect() { // looks for the optional backend
      if (window.LAB_CONFIG.backend === 'off') return;
      try {
        const r = await fetch(S.api('/api/health'), { headers: { accept: 'application/json' } });
        const j = r.ok ? await r.json() : null;
        if (j && j.service === 'mentric-ai-automation-lab') { S.backend = { ok: true, ai: !!j.ai, model: j.model }; }
      } catch (e) { /* no backend: the lab works without one */ }
    },
    async sync() {
      const pass = window.LAB_CONFIG.passMark, rows = {};
      for (const [k, p] of Object.entries(S.data.progress)) { const s = S.state(k, pass); rows[k] = { pct: s.pct, done: s.done, score: p.score, runs: p.observations.length }; }
      if (!S.data.student.name) return; // nothing is sent until the student enters a name
      try { await fetch(S.api('/api/progress'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ student: S.data.student, progress: rows }) }); } catch (e) { /* tries again at next save */ }
    }
  };
})();
