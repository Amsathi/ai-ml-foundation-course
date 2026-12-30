/* report.js - builds the downloadable experiment report. */
(function () {
  'use strict';
  const C = window.LAB_CONFIG, esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const file = (e, u, x) => ['Mentric-AI-Automation-Lab', e.no || e.id, u.roll || u.name].filter(Boolean).join('_').replace(/[^A-Za-z0-9_.-]+/g, '-') + x;
  const day = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const quizRows = (e, p) => p.score == null ? [] : e.quiz.map((q, i) => ({ q: `${i + 1}. ${q.q}`, a: q.o[p.answers[i]] ?? 'Not answered', ok: p.answers[i] === q.a, right: q.o[q.a] }));
  const warnEmpty = p => { if (!p.observations.length) { UI.toast('Record at least one observation first.'); return true; } return false; };
  const done = async (name, blob) => { try { await UI.save(name, blob); } catch (err) { UI.toast('The download did not finish. Please try again.'); } };
  // The logo as data, so the report file is complete on its own. Null if it cannot be read (lab opened from disk).
  const logo = () => new Promise(ok => { const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0); ok({ src: c.toDataURL('image/png'), r: c.height / c.width }); } catch (e) { ok(null); } }; i.onerror = () => ok(null); i.src = C.logo; });
  const FOOT = 'Results were produced and marked on the student\'s own device by the virtual lab.';

  window.REPORT = {
    async html(e, p, u) {
      if (warnEmpty(p)) return;
      const L = await logo(), doc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(e.title)} report</title><style>body{font:16px/1.55 system-ui,sans-serif;color:#10223a;max-width:760px;margin:24px auto;padding:0 16px}h1{color:#400063;margin:0}h2{color:#400063;font-size:19px;border-bottom:2px solid #400063;margin-top:28px}img{max-width:100%}li{margin-bottom:8px}.o{border-bottom:1px solid #ccd;padding:6px 0}p.t{white-space:pre-wrap}</style></head><body>${L ? `<p><img alt="${esc(C.institution)}" src="${L.src}" style="height:60px"></p>` : ''}<p><b>${esc(C.title)}</b></p><h1>${e.no ? esc(e.no) + ' ' : ''}${esc(e.title)}</h1><p><b>Name:</b> ${esc(u.name || '____________')} &nbsp; <b>Roll number:</b> ${esc(u.roll || '____________')} &nbsp; <b>Date:</b> ${day()}</p><h2>Aim</h2><p>${esc(e.objective)}</p>${e.job ? `<p><b>Workplace task:</b> ${esc(e.job)}</p>` : ''}${(e.apparatus || []).length ? `<h2>Apparatus</h2><ul>${e.apparatus.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<h2>Procedure</h2><ol>${e.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol><h2>Observations</h2>${p.observations.map((o, i) => `<div class="o"><b>${i + 1}.</b> ${Object.entries(o.row).map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('; ')}</div>`).join('')}${p.figure ? `<p><img alt="Last recorded result" src="${esc(p.figure.src)}"><br>Figure: last recorded result</p>` : ''}${p.notes ? `<p class="t"><b>Notes:</b> ${esc(p.notes)}</p>` : ''}<h2>Result and conclusion</h2><p class="t">${esc(p.conclusion || 'Not written.')}</p><h2>Assessment</h2>${p.score == null ? '<p>Post-test not submitted.</p>' : `<p>${p.pre && p.pre.score != null ? `Pre-test: ${p.pre.score} of ${e.pre.length} (not graded)<br>` : ''}<b>Post-test: ${p.score} of ${e.quiz.length}</b></p>${quizRows(e, p).map(r => `<p>${esc(r.q)}<br>Answer: ${esc(r.a)} (${r.ok ? 'correct' : 'incorrect; correct answer: ' + esc(r.right)})</p>`).join('')}`}${(e.standards || []).length ? `<h2>Standards</h2><ul>${e.standards.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p style="margin-top:48px">Student signature: ____________________ &nbsp; Faculty signature: ____________________</p><p><small>${esc(C.title)}. ${FOOT}</small></p></body></html>`;
      await done(file(e, u, '.html'), new Blob([doc], { type: 'text/html' }));
    },
    async pdf(e, p, u) {
      if (warnEmpty(p)) return;
      try { await UI.script('vendor/jspdf.umd.min.js'); } catch (err) { UI.toast('The PDF tool could not load. Use Download web page.'); return; }
      // The built-in PDF fonts cover Latin letters only.
      const MAP = { '−': '-', '…': '...', '×': 'x', '÷': '/', 'Ω': 'ohm', '₁': '1', '₂': '2', '–': '-', '—': '-', '‘': "'", '’': "'", '“': '"', '”': '"', '→': '->', '·': '*', '³': '3', '√': 'sqrt ', '→': '->', '∫': 'integral', '\u00a0': ' ' };
      const t = v => String(v).replace(/[−…×÷Ω₁₂–—‘’“”→·√∫\u00a0]/g, c => MAP[c]);
      if (/[^\x00-\xff]/.test(t([u.name, u.roll, p.notes, p.conclusion, C.institution].join('')))) { UI.toast('The PDF supports English letters only. Your text has other characters, so please use Download web page.'); return; }
      const d = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 18; let y = 0;
      const room = n => { if (y + n > 280) { d.addPage(); y = 20; } };
      const put = (v, o = {}) => {
        const z = o.size || 11, lh = z * .48, x = M + (o.in || 0); d.setFont('helvetica', o.bold ? 'bold' : 'normal'); d.setFontSize(z); d.setTextColor(...(o.color || [16, 34, 58]));
        d.splitTextToSize(t(v), W - M - x).forEach(l => { room(lh); d.text(l, x, y); y += lh; }); y += o.gap ?? 1.5;
      };
      const head = v => { room(24); y += 4; put(v, { bold: true, size: 13.5, color: [64, 0, 99], gap: 0 }); d.setDrawColor(64, 0, 99); d.setLineWidth(.4); d.line(M, y - 3.6, W - M, y - 3.6); y += 2.5; };
      d.setFillColor(64, 0, 99); d.rect(0, 27, W, 28, 'F'); const L = await logo(); if (L) d.addImage(L.src, 'PNG', M, 6, 16 / L.r, 16); else { y = 16; put(C.institution, { bold: true, size: 18 }); } y = 37; put(C.title, { size: 11, color: [255, 255, 255], gap: 3 }); put(`${e.no ? e.no + '  ' : ''}${e.title}`, { bold: true, size: 17, color: [255, 255, 255] });
      y = 64; put(`Name: ${u.name || '______________________'}      Roll number: ${u.roll || '____________'}      Date: ${day()}`);
      head('Aim'); put(e.objective); if (e.job) put('Workplace task: ' + e.job); if ((e.apparatus || []).length) { head('Apparatus'); e.apparatus.forEach(q => put('-  ' + q)); }
      head('Procedure'); e.steps.forEach((q, i) => put(`${i + 1}. ${q}`));
      head('Observations'); p.observations.forEach((o, i) => put(`${i + 1}. ` + Object.entries(o.row).map(([k, v]) => `${k}: ${v}`).join('; ')));
      if (p.figure) { let w = Math.min(150, p.figure.w * .26), ht = w * p.figure.h / p.figure.w; if (ht > 235) { w *= 235 / ht; ht = 235; } room(ht + 10); d.addImage(p.figure.src, 'JPEG', M, y, w, ht); y += ht + 5; put('Figure: last recorded result', { size: 10 }); }
      if (p.notes) put('Notes: ' + p.notes);
      head('Result and conclusion'); put(p.conclusion || 'Not written.');
      head('Assessment'); put(p.score == null ? 'Post-test not submitted.' : `${p.pre && p.pre.score != null ? `Pre-test: ${p.pre.score} of ${e.pre.length} (not graded).  ` : ''}Post-test: ${p.score} of ${e.quiz.length}`, { bold: true });
      quizRows(e, p).forEach(r => { room(14); put(r.q, { gap: 0 }); put(`Answer: ${r.a} (${r.ok ? 'correct' : 'incorrect; correct answer: ' + r.right})`, { in: 5, gap: 2.5 }); });
      if ((e.standards || []).length) { head('Standards'); e.standards.forEach(q => put('-  ' + q)); }
      room(30); y += 16; put('Student signature: ______________________          Faculty signature: ______________________'); y += 3; put(FOOT, { size: 9.5 });
      const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setFontSize(9.5); d.text(C.title, M, 290); d.text(`Page ${i} of ${n}`, W - M, 290, { align: 'right' }); }
      await done(file(e, u, '.pdf'), d.output('blob'));
    }
  };
})();
