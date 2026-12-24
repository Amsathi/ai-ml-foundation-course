/* data.js - the picture on the lab's home page shows a network learning these two spirals. */
window.DATASETS = { DATA: { spiral: (() => { const d = M1.spiral(240, 7); return { X: d.X, y: d.y }; })() } };
