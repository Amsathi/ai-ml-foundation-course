/* Experiment 6: filters and real object detection (COCO-SSD on TensorFlow.js, hosted with the lab). */
(function () {
  let model = null; // kept while the page is open
  SIMS['computer-vision'] = host => {
    const { h, fill } = UI; let base = null, name = '', dets = null, ms = 0, view = 'photo', alive = true, size = '';
    const SAMPLES = [['dogs', 'Two dogs'], ['coffee', 'Coffee cup'], ['beach', 'Beach'], ['cat', 'Cat face']];
    const cv = h('canvas', { class: 'photo', role: 'img', 'aria-label': 'Selected image' }), out = h('div', { 'aria-live': 'polite' }), nums = h('div'), status = h('p', { class: 'hint', 'aria-live': 'polite' }), bar = h('progress', { max: 1, value: 0, hidden: true, 'aria-label': 'Model download' });
    const thr = UI.slider({ id: 'x6t', label: 'Confidence threshold', min: 20, max: 95, step: 5, value: 50, fmt: v => v + '%', on: () => draw() });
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
