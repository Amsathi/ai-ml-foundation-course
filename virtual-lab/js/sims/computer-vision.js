/* Experiment 6: filters and real object detection (COCO-SSD on TensorFlow.js, hosted with the lab). */
(function () {
  let model = null; // kept while the page is open
  SIMS['computer-vision'] = host => {
    const { h, fill } = UI; let base = null, name = '', dets = null, ms = 0, view = 'photo', alive = true, size = '';
    const SAMPLES = [['dogs', 'Two dogs'], ['coffee', 'Coffee cup'], ['beach', 'Beach'], ['cat', 'Cat face']];
    const cv = h('canvas', { class: 'photo', role: 'img', 'aria-label': 'Selected image' }), out = h('div', { 'aria-live': 'polite' }), nums = h('div'), status = h('p', { class: 'hint', 'aria-live': 'polite' }), bar = h('progress', { max: 1, value: 0, hidden: true, 'aria-label': 'Model download' });
    const thr = UI.slider({ id: 'x6t', label: 'Confidence threshold', min: 20, max: 95, step: 5, value: 50, fmt: v => v + '%', about: ['sets the lowest confidence score a box needs to be shown.', 'a low threshold shows more boxes, but more of them can be wrong. A high threshold shows fewer boxes and can hide correct ones.'], on: () => draw() });
    const seg = UI.seg({ label: 'View', value: view, options: [['photo', 'Photo'], ['gray', 'Grey'], ['blur', 'Blur'], ['edge', 'Edges']], on: v => { view = v; draw(); } });
    const K = { blur: Array(9).fill(1 / 9), edge: [-1, -1, -1, -1, 8, -1, -1, -1, -1] };
    const file = h('input', { type: 'file', id: 'x6f', accept: 'image/*', onchange: () => { if (file.files[0]) open(URL.createObjectURL(file.files[0]), 'Uploaded photo', true); } });
    const load = UI.btn('Load model (18 MB)', loadModel, 'main'), run = UI.btn('Detect objects', detect, 'main', { disabled: !model });
    function open(src, label, mine) {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)); base = document.createElement('canvas'); base.width = Math.max(3, Math.round(im.naturalWidth * k)); base.height = Math.max(3, Math.round(im.naturalHeight * k));
        base.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, base.width, base.height); size = `${im.naturalWidth} × ${im.naturalHeight}`; name = label; dets = null; if (mine) URL.revokeObjectURL(src); draw();
      };
      im.onerror = () => UI.toast('This file could not be opened as an image. Try a JPG or PNG.');
      im.src = src;
    }
    async function loadModel() {
      load.disabled = true; bar.hidden = false; status.textContent = 'Downloading TensorFlow.js…';
      try {
        await UI.script('vendor/tf.min.js'); await UI.script('vendor/coco-ssd.min.js'); await tf.ready();
        status.textContent = 'Downloading the detection model…';
        const m = await cocoSsd.load({ modelUrl: tf.io.browserHTTPRequest('models/coco-ssd/model.json', { onProgress: p => { bar.value = p; } }) });
        model = m; status.textContent = `Model ready. It runs on your device (${tf.getBackend()}).`; load.hidden = true; run.disabled = false;
      } catch (e) {
        console.error(e); load.disabled = false;
        status.textContent = location.protocol === 'file:' ? 'The model needs a web server. Run "npm start" or upload the lab to your site. The filters still work.' : 'The model could not be loaded, so no detection result can be shown. Check the connection and try again. The filters still work.';
      }
      bar.hidden = true;
    }
    async function detect() {
      if (!base || !model) return; run.disabled = true; status.textContent = 'Detecting…'; await new Promise(r => setTimeout(r, 30));
      try { const img = base, t = performance.now(), r = await model.detect(img, 20, .2); if (!alive || img !== base) return; ms = performance.now() - t; dets = r; view = 'photo'; seg.set(view); status.textContent = `Finished in ${Math.round(ms)} ms on your device.`; draw(); }
      catch (e) { console.error(e); status.textContent = 'Detection failed on this device: ' + e.message; } finally { run.disabled = false; }
    }
    const shown = () => (dets || []).filter(x => x.score >= thr.value / 100);
    function draw() {
      if (!base) return; const w = base.width, H = base.height, g = cv.getContext('2d'); cv.width = w; cv.height = H; g.drawImage(base, 0, 0);
      if (view !== 'photo') {
        const im = g.getImageData(0, 0, w, H), G = new Float32Array(w * H); for (let i = 0; i < G.length; i++) G[i] = .299 * im.data[i * 4] + .587 * im.data[i * 4 + 1] + .114 * im.data[i * 4 + 2];
        let o = G; if (view !== 'gray') for (let n = 0; n < (view === 'blur' ? 4 : 1); n++) o = ML.convolve(o, w, H, K[view]);
        for (let i = 0; i < G.length; i++) { const v = view === 'edge' ? Math.min(255, Math.abs(o[i]) * 1.6) : o[i]; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; } g.putImageData(im, 0, 0);
      } else shown().forEach(x => {
        const [a, b, bw, bh] = x.bbox, c = UI.COLORS[[...new Set(dets.map(q => q.class))].indexOf(x.class) % 6], f = Math.max(14, w / 34), t = `${x.class} ${UI.pct(x.score)}`;
        g.lineWidth = Math.max(3, w / 220); g.strokeStyle = c; g.strokeRect(a, b, bw, bh); g.font = `700 ${f}px "Red Hat Text", system-ui, sans-serif`; const tw = g.measureText(t).width + 12, ty = b < f * 1.5 ? b : b - f * 1.4, tx = Math.max(0, Math.min(a, w - tw)); g.fillStyle = c; g.fillRect(tx, ty, tw, f * 1.4); g.fillStyle = '#fff'; g.fillText(t, tx + 6, ty + f);
      });
      const px = base.getContext('2d').getImageData(w >> 1, H >> 1, 1, 1).data;
      fill(nums, h('p', { class: 'hint' }, `Original size ${size} pixels. The centre pixel is stored as red ${px[0]}, green ${px[1]}, blue ${px[2]}.` + ({ blur: ' Blur: a 3 × 3 average filter, applied four times.', edge: ' Edges: filter with 8 in the centre and −1 around it. Flat areas give 0, so they turn black.', gray: ' Grey: one brightness number per pixel.' }[view] || '')));
      const v = shown();
      fill(out, dets ? (v.length ? UI.table(['Object', 'Confidence'], v.map(x => [x.class, UI.pct(x.score)])) : h('p', {}, dets.length ? 'No object is above this threshold. Lower it to see doubtful detections.' : 'The model found none of its 80 known objects in this image.')) : h('p', {}, model ? 'Press Detect objects.' : 'Load the model once, then detect objects.'));
      if (dets && dets.length > v.length) out.append(h('p', { class: 'hint' }, `${dets.length - v.length} weaker detection${dets.length - v.length > 1 ? 's are' : ' is'} hidden by the threshold.`));
    }
    if (model) { load.hidden = true; status.textContent = 'Model ready.'; }
    host.append(UI.badge('real', 'A pre-trained COCO-SSD network runs on your device. Your photo is never uploaded. The model was trained earlier by its authors, not in this lab.'), h('div', { class: 'bench' },
      h('div', { class: 'controls' }, h('div', { class: 'field' }, h('span', { class: 'label' }, 'Sample images'), h('div', { class: 'thumbs' }, SAMPLES.map(([f, t]) => h('button', { type: 'button', onclick: () => open(`assets/samples/${f}.jpg`, t) }, h('img', { src: `assets/samples/${f}.jpg`, alt: t, loading: 'lazy' }), t)))),
        h('div', { class: 'field' }, h('label', { for: 'x6f' }, 'Or use your own photo'), file), h('div', { class: 'row' }, load, run), bar, status, thr.el),
      h('div', { class: 'stage' }, seg.el, cv, nums, out)));
    open('assets/samples/dogs.jpg', 'Two dogs');
    return {
      observe: () => dets && { canvas: cv, row: { Image: name, Threshold: thr.value + '%', 'Objects found': shown().length, Detections: shown().map(x => `${x.class} ${UI.pct(x.score)}`).join(', ') || 'none' } },
      missing: 'Detect objects first, then record.', destroy() { alive = false; }
    };
  };
})();

/* Pictures for the Learn tab. The theory text places them with [[name]]. The filters run live on the sample photos. */
(function () {
  'use strict';
  const { h, s, fill } = UI, NAVY = '#400063', n = v => (v < 0 ? '−' : '') + Math.abs(v);
  const BLUR = Array(9).fill(1 / 9), EDGE = [-1, -1, -1, -1, 8, -1, -1, -1, -1];
  // An SVG that is redrawn at its real width, so text keeps its size on a phone. k = height / width.
  function pic(k, paint) {
    const svg = s('svg', { role: 'img' }), box = h('div', {}, svg); let W = 0;
    const draw = () => { if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${W * k}`); svg.style.height = W * k + 'px'; fill(svg, paint(W).flat(Infinity)); };
    new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== W) { W = w; draw(); } }).observe(box);
    return { box, draw, label: t => svg.setAttribute('aria-label', t) };
  }
  // A detection box with its label, kept inside the picture. Sizes are in screen pixels.
  function tagged(W, x, y, w, ht, t, col, below, f = 14) { // f = size of the label text
    const tw = t.length * f * .56 + f * .7, th = f * 1.4, tx = Math.max(0, Math.min(x, W - tw)), ty = below ? y + ht : Math.max(0, y - th);
    return [s('rect', { x, y, width: w, height: ht, fill: 'none', stroke: col, 'stroke-width': 2.5 }), s('rect', { x: tx, y: ty, width: tw, height: th, fill: col }), s('text', { x: tx + tw / 2, y: ty + f * 1.06, 'text-anchor': 'middle', class: 'inv', style: `font-size:${f}px` }, t)];
  }

  // ---------- real example: a self-driving car ----------
  UI.FIGURES['cv-example'] = () => {
    const R = (x, y, width, height, f, rx) => s('rect', { x, y, width, height, fill: f, rx }), P = (d, f, o) => s('path', { d, fill: f, 'fill-opacity': o }), C = (cx, cy, r, f) => s('circle', { cx, cy, r, fill: f });
    const limb = (d, c) => s('path', { d, fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const OBJ = [['traffic light 88%', 104, 52, 36, 82, '#0b6e5f'], ['person 94%', 268, 142, 62, 142, '#b3261e'], ['car 91%', 390, 156, 112, 78, '#1f5fd6', true]];
    const STEPS = [
      ['Camera: take a picture', 'A camera behind the windscreen takes many pictures every second. To the computer, each picture is only a grid of numbers.'],
      ['Computer vision: find the objects', 'A trained model finds each object, draws a box around it, names it, and gives a confidence score.'],
      ['Decision: act on the result', 'The box marked "person" is inside the path of the car, shown in yellow. The car brakes. The red signal is one more reason to stop. The other car is in its own lane.']];
    let at = 0; const cap = h('div', { class: 'step', style: 'min-height:7em', 'aria-live': 'polite' });
    const p = pic(.5625, W => {
      const k = W / 640;
      return [s('g', { transform: `scale(${k})` }, [R(0, 0, 640, 170, '#d9ecf7'), P('M0 150L70 118L150 146L260 112L380 148L500 116L640 150V190H0Z', '#a9c9a4'), R(0, 168, 640, 192, '#8fb586'), P('M280 168H400L720 360H-40Z', '#5c5a66'),
        P('M338 168H342L348 360H332Z', '#fff'), at === 2 && P('M284 168H336L328 360H-24Z', '#fec901', .5),
        R(118, 130, 8, 122, '#3f3b47'), R(106, 54, 32, 78, '#2c2933', 6), C(122, 69, 9, '#e5372b'), C(122, 93, 9, '#6b5a1c'), C(122, 117, 9, '#1f5a37'),
        s('g', { transform: 'translate(-34)' }, [P('M446 160H514L528 192H432Z', '#23508f'), P('M452 165H508L518 189H442Z', '#cfe4f5'), R(426, 190, 108, 32, '#2f6cc0', 8), R(434, 216, 18, 16, '#222', 4), R(508, 216, 18, 16, '#222', 4), C(440, 203, 6, '#fff3b0'), C(520, 203, 6, '#fff3b0')]),
        limb('M298 222L282 276', '#2f3b63'), limb('M300 222L318 276', '#3b4a7a'), limb('M298 184L276 214', '#c98d62'), limb('M302 184L322 210', '#c98d62'), R(286, 172, 26, 56, '#c2247a', 10), C(299, 157, 12, '#c98d62'), P('M287 155A12 12 0 0 1 311 155L305 149H292Z', '#2a1a14')].filter(Boolean)),
        at > 0 && OBJ.map(([t, x, y, w, ht, c, below], i) => (at === 1 || i === 1) && tagged(W, x * k, y * k, w * k, ht * k, t, c, below, W < 420 ? 12 : 14)),
        at === 2 && [s('rect', { x: W / 2 - 46, y: W * .5625 - 38, width: 92, height: 30, rx: 6, fill: '#b3261e' }), s('text', { x: W / 2, y: W * .5625 - 18, 'text-anchor': 'middle', class: 'inv' }, 'BRAKE')]].flat(Infinity).filter(Boolean);
    });
    const back = UI.btn('Back', () => { at--; show(); }), fwd = UI.btn('Next', () => { at = (at + 1) % 3; show(); }, 'main');
    const show = () => {
      const [t, d] = STEPS[at]; p.draw(); back.disabled = !at; fwd.textContent = at === 2 ? 'Start again' : 'Next'; fill(cap, h('h4', {}, `Step ${at + 1} of 3. ${t}`), h('p', {}, d));
      p.label('Road seen from a self-driving car: a person crossing in front, a car in the other lane and a red traffic light.' + ['', ' Each one has a box, a name and a confidence score.', ' The person is in the path of the car, so the car brakes.'][at]);
    };
    show();
    return h('div', { class: 'fig' }, p.box, h('div', { class: 'row' }, back, fwd), cap, h('p', { class: 'hint' }, 'This is a drawing, and its scores are examples. In the Experiment tab, a real model gives real scores on photos. A real car also uses other information, such as distance and speed, before it decides.'));
  };

  // ---------- before and after ----------
  const M = 21, VW = 420; // M: hidden margin, because the filters cannot fill the outermost pixels
  function photo(f, ready) { // gives the photo as grey numbers and paints the visible part of any result
    const im = new Image(); im.onload = () => {
      const w = VW + 2 * M, H = Math.round(w * im.naturalHeight / im.naturalWidth), c = h('canvas', { width: w, height: H }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, H);
      const px = g.getImageData(0, 0, w, H).data, grey = new Float32Array(w * H); for (let i = 0; i < grey.length; i++) grey[i] = .299 * px[i * 4] + .587 * px[i * 4 + 1] + .114 * px[i * 4 + 2];
      const paint = (cv, v) => { // v(i, channel) = brightness of pixel i
        cv.width = VW; cv.height = H - 2 * M; const o = cv.getContext('2d'), d = o.createImageData(cv.width, cv.height);
        for (let y = 0, q = 0; y < cv.height; y++) for (let x = 0; x < VW; x++, q += 4) { const i = (y + M) * w + x + M; for (let j = 0; j < 3; j++) d.data[q + j] = v(i, j); d.data[q + 3] = 255; } o.putImageData(d, 0, 0);
      };
      ready({ w, H, px, grey, paint, times: (a, k, t) => { for (let i = 0; i < t; i++) a = ML.convolve(a, w, H, k); return a; } });
    };
    im.src = `assets/samples/${f}.jpg`;
  }
  const canvas = label => h('canvas', { width: VW, height: 270, role: 'img', 'aria-label': label });
  const pair = (a, ta, b, tb) => h('div', { class: 'pair' }, [[a, 'Before', ta], [b, 'After', tb]].map(([c, t, d]) => h('div', {}, h('p', {}, h('b', {}, t + ': '), d), c)));
  const grid = (v, name, f = n) => h('div', { class: 'kern' }, h('div', { role: 'img', 'aria-label': `${name}: ${v.map(f).join(', ')}` }, v.map(x => h('span', name === 'Pixels' ? { style: `background:rgb(${x},${x},${x});color:${x > 120 ? '#211529' : '#fff'}` } : {}, f(x)))), h('small', {}, name));
  const sum = (v, k) => Math.round(v.reduce((t, x, i) => t + x * k[i], 0)), SIDE = [50, 50, 200, 50, 50, 200, 50, 50, 200], FLAT = Array(9).fill(50);
  const work = (v, k, f, say) => h('div', { class: 'work' }, grid(v, 'Pixels'), h('b', {}, '×'), grid(k, 'Filter', f), h('p', {}, h('b', {}, '= ' + n(sum(v, k))), h('br'), say));

  UI.FIGURES['cv-gray'] = () => {
    const a = canvas('Colour photo of two dogs'), b = canvas('The same photo in shades of grey'), one = h('div', { class: 'swap' });
    photo('dogs', P => {
      P.paint(a, (i, j) => P.px[i * 4 + j]); P.paint(b, i => P.grey[i]);
      const i = Math.round(P.H * .4) * P.w + Math.round(P.w * .765), [r, g, bl] = P.px.slice(i * 4, i * 4 + 3), v = Math.round(P.grey[i]), sw = c => h('i', { style: `background:rgb(${c})` });
      fill(one, h('p', {}, h('b', {}, 'One pixel of brown fur: ')), h('p', {}, sw([r, g, bl]), `red ${r}, green ${g}, blue ${bl}`), h('p', {}, sw([v, v, v]), `grey = 0.299 × ${r} + 0.587 × ${g} + 0.114 × ${bl} = ${v}`));
    });
    return h('div', { class: 'fig' }, pair(a, 'three numbers per pixel', b, 'one number per pixel'), one, h('p', { class: 'hint' }, 'Green counts most because our eyes are most sensitive to green light.'));
  };

  UI.FIGURES['cv-blur'] = () => {
    const a = canvas('Grey photo of a cat face with sharp whiskers and fur'), b = canvas('The same photo after the blur filter: fur and whiskers are smooth'), note = h('span', {}, 'small details are gone'); let P = null;
    const show = () => { if (!P) return; const o = P.times(P.grey, BLUR, sl.value); P.paint(b, i => o[i]); note.textContent = !sl.value ? 'no blur yet' : sl.value < 6 ? 'fine details are softer' : 'small details are gone'; };
    const sl = UI.slider({ id: 'cvb', label: 'Times the blur filter is applied', min: 0, max: 20, step: 1, value: 10, on: show });
    photo('cat', q => { P = q; P.paint(a, i => P.grey[i]); show(); });
    return h('div', { class: 'fig' }, pair(a, 'every hair is sharp', b, note), sl.el, h('h4', {}, 'How one new pixel is calculated'),
      work(SIDE, BLUR, () => '1/9', 'The new centre pixel is the average of all nine pixels. The sharp jump from 50 to 200 becomes softer.'));
  };

  UI.FIGURES['cv-edge'] = () => {
    const a = canvas('Grey photo of a coffee cup on a wooden table'), b = canvas('The same photo after the edge filter: bright outlines on black'); let P = null, soft = false;
    const show = () => { if (!P) return; const o = P.times(soft ? P.times(P.grey, BLUR, 3) : P.grey, EDGE, 1), k = soft ? 5 : 1.6; P.paint(b, i => Math.min(255, Math.abs(o[i]) * k)); };
    photo('coffee', q => { P = q; P.paint(a, i => P.grey[i]); show(); });
    return h('div', { class: 'fig' }, pair(a, 'a full grey photo', b, 'only the outlines are left'),
      h('div', { class: 'checks' }, h('label', {}, h('input', { type: 'checkbox', onchange: e => { soft = e.target.checked; show(); } }), 'Blur the photo first')),
      h('p', { class: 'hint' }, 'Tick the box to see why blur is often used before edge detection: the fine grain of the wood fades, and the outline of the cup stays. The edges are brightened so that you can see them.'),
      h('h4', {}, 'How one new pixel is calculated'), work(FLAT, EDGE, n, 'All nine pixels are the same, so there is no edge. The result is black.'), work(SIDE, EDGE, n, 'The brightness jumps here, so there is an edge. The minus sign is ignored, and a large number is shown as a bright pixel.'));
  };

  // ---------- confidence ----------
  // Recorded from the COCO-SSD model of this lab on beach.jpg (600 x 399): name, score in %, box. The last one is wrong: it is a red kite.
  const FOUND = [['kite', 85.0, 265, 32, 37, 36], ['kite', 84.5, 208, 148, 10, 13], ['person', 79.0, 236, 224, 10, 13], ['person', 71.9, 36, 227, 12, 22], ['person', 70.0, 48, 268, 28, 67], ['person', 63.5, 16, 228, 11, 21, , 1], ['kite', 60.5, 123, 108, 13, 15], ['person', 55.0, 94, 303, 28, 77], ['kite', 51.3, 256, 154, 12, 10], ['person', 43.7, 79, 239, 7, 11], ['person', 32.6, 480, 175, 12, 15, true]];
  UI.FIGURES['cv-confidence'] = () => {
    const COL = { person: '#1f5fd6', kite: '#a34a00' }, say = h('p', { class: 'answer', 'aria-live': 'polite' }), list = h('div', { class: 'conf' }), on = q => q[1] >= sl.value;
    const p = pic(399 / 600, W => { const k = W / 600; return [s('image', { href: 'assets/samples/beach.jpg', width: W, height: W * 399 / 600 }), FOUND.map((q, i) => on(q) ? tagged(W, q[2] * k, q[3] * k, q[4] * k, q[5] * k, String(i + 1), q[6] ? '#b3261e' : COL[q[0]], q[7], W < 420 ? 10 : 14) : [])]; });
    const sl = UI.slider({ id: 'cvc', label: 'Confidence threshold', min: 20, max: 95, step: 5, value: 50, fmt: v => v + '%', on: () => show() });
    const show = () => {
      const yes = FOUND.filter(on), bad = yes.some(q => q[6]), lost = FOUND.filter(q => !on(q) && !q[6]).length, t = sl.value; p.draw(); p.label(`Beach photo with ${yes.length} detection boxes at a threshold of ${t}%`);
      fill(list, FOUND.map((q, i) => h('div', { class: on(q) ? '' : 'off' }, h('span', {}, `${i + 1}. ${q[0]}`), h('div', { class: 'track' }, h('i', { style: `width:${q[1]}%;background:${q[6] ? '#b3261e' : COL[q[0]]}` }), h('u', { style: `left:${t}%` })), h('b', {}, q[1].toFixed(1) + '%'), h('span', {}, on(q) ? (q[6] ? 'shown, wrong' : 'shown') : 'hidden'))));
      fill(say, h('b', {}, `Threshold ${t}%: ${yes.length} of ${FOUND.length} boxes are shown. `), !yes.length ? 'Every box is hidden, also the correct ones. This threshold is too high.' : bad ? 'Box 11 is a mistake: it is a red kite, but the model called it a person. A higher threshold hides it.' : lost ? `The mistake is hidden, but so ${lost > 1 ? `are ${lost} correct boxes` : 'is 1 correct box'}.` : 'The mistake is hidden, and every correct box is still shown.');
    };
    show();
    return h('div', { class: 'fig' }, p.box, sl.el, say, list, h('p', { class: 'hint' }, 'The bar is the confidence score. The yellow line is the threshold. A box is shown when its bar reaches the line. These scores were recorded from the detection model of this lab.'));
  };
})();
