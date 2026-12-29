// 3D model of the AIT-400 station. Units are metres: x = travel, y = up, z = towards the learner.
// Travel (550 mm) is worked out from the 1.356 s move at 1200 mm/s² in the Practice Manual.
// Other sizes are estimated from photographs.
const PIECES = {
  B: { name: 'Big blue', w: .045, mat: 'blue' }, b: { name: 'Small blue', w: .030, mat: 'blue' },
  M: { name: 'Big metallic', w: .045, mat: 'metal' }, m: { name: 'Small metallic', w: .030, mat: 'metal' },
  P: { name: 'Big plastic', w: .045, mat: 'plastic' }, p: { name: 'Small plastic', w: .030, mat: 'plastic' }
};
const PIECE_H = .030, /* the launch runs from right to left */ TRAVEL = .55, X0 = TRAVEL / 2, STAGE_Y = 1.115, DECK_Y = 1.03;

function createMachine(canvas, onPick) {
  const T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  scene.background = new T.Color('#171b1f');
  scene.fog = new T.Fog('#171b1f', 4.5, 9);
  const cam = new T.PerspectiveCamera(34, 1, .02, 30);

  // ---- reflections for metal and glass: a small studio with light panels
  {
    const room = new T.Scene();
    room.background = new T.Color('#30363c');
    const panel = (w, h, x, y, z, i) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    };
    panel(5, 2, 0, 5, 1, 5); panel(2, 4, -5, 1, 2, 3); panel(2, 4, 5, 1, 2, 2); panel(5, 1.5, 0, 1, 6, 1.4);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, .03).texture;
  }
  const hemi = new T.HemisphereLight('#ffffff', '#454b50', .7); scene.add(hemi);
  const sun = new T.DirectionalLight('#ffffff', 2.1);
  sun.position.set(-1.6, 3.6, 2.8); sun.target.position.set(0, .9, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.4, bottom: -1.3, near: .5, far: 8 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .008;
  scene.add(sun, sun.target);

  // ---- materials
  const std = (color, roughness = .5, metalness = 0, extra) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const mat = {
    blueBody: std('#0b76c9', .42), white: std('#eef0f0', .45), black: std('#15171a', .55), dark: std('#22262a', .7),
    alu: std('#c3c8cc', .32, .9), steel: std('#8d949a', .35, .9), grey: std('#6d7378', .5, .5), rubber: std('#b9802e', .7),
    red: std('#d5201f', .35), glass: new T.MeshPhysicalMaterial({ color: '#cfe6f7', transparent: true, opacity: .13, roughness: .05, depthWrite: false })
  };
  const speckle = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), d = g.createImageData(128, 128); let s = 7;
    for (let i = 0; i < d.data.length; i += 4) { s = s * 16807 % 2147483647; const v = 120 + s % 110; d.data.set([v, v, v, 255], i); }
    g.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(22, 22); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const pieceMat = { blue: std('#174e96', .45, .2), metal: std('#e3e5e6', .24, 1, { envMapIntensity: 1.7 }), plastic: std('#b9b9b4', .85, 0, { map: speckle }) };

  // ---- helpers
  const root = new T.Group(); scene.add(root);
  const parts = {};
  const add = (geo, m, x, y, z, parent = root, shadow = true) => {
    const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; parent.add(o); return o;
  };
  const box = (w, h, d, m, x, y, z, parent, shadow) => add(new T.BoxGeometry(w, h, d), m, x, y, z, parent, shadow);
  const cyl = (r1, r2, h, m, x, y, z, parent) => add(new T.CylinderGeometry(r1, r2, h, 28), m, x, y, z, parent);
  const tag = (o, id) => { o.traverse(n => n.userData.pick = id); (parts[id] ||= []).push(o); return o; };
  const poly = pts => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return s; };
  const hole = pts => { const s = new T.Path(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return s; };
  const decal = (w, h, px, draw) => {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const redraw = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, ...a); t.needsUpdate = true; dirty = true; };
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 }));
    return { mesh: m, redraw, tex: t };
  };
  const FONT = '"Barlow", "Arial Narrow", Arial, sans-serif';
  let dirty = true;

  // ---- floor
  const floor = add(new T.CircleGeometry(6, 64), std('#2b3036', .85), 0, 0, 0, scene); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  // ---- cabinet
  const side = new T.ExtrudeGeometry(poly([[-.36, .14], [.33, .14], [.36, .30], [.36, .93], [.43, 1.0], [.43, 1.14], [.37, 1.18], [.155, 1.58], [.20, 1.63], [.20, 1.86], [.13, 1.9], [-.36, 1.9]]),
    { depth: .045, bevelEnabled: true, bevelSize: .008, bevelThickness: .006, bevelSegments: 3 });
  for (const s of [-1, 1]) {
    const p = add(side, mat.blueBody, s < 0 ? -.585 : .54, 0, 0); p.rotation.y = -Math.PI / 2; p.position.x = s < 0 ? -.54 : .585;
  }
  box(1.08, .03, .68, mat.white, 0, .155, -.01);
  box(1.08, 1.74, .02, mat.white, 0, 1.02, -.345);
  // front panel with the cabinet window
  const front = new T.Shape([[-.54, 0], [.54, 0], [.54, .86], [-.54, .86]].map(p => new T.Vector2(...p)));
  front.holes.push(hole([[-.36, .27], [.36, .27], [.36, .63], [-.36, .63]]));
  add(new T.ExtrudeGeometry(front, { depth: .02, bevelEnabled: false }), mat.white, 0, .15, .31);
  box(.72, .36, .02, std('#0a1430', .8), 0, .60, -.12, root, false);
  for (const [w, h, x, y, c] of [[.16, .13, -.24, .55, '#1b1e22'], [.15, .15, -.03, .6, '#26292e'], [.09, .22, .15, .58, '#d8dcdf'], [.09, .22, .255, .58, '#d8dcdf'], [.2, .05, -.22, .7, '#38506d']])
    box(w, h, .12, std(c, .6), x, y, -.02);
  for (let i = 0; i < 12; i++) box(.006, .006, .004, new T.MeshBasicMaterial({ color: i % 3 ? '#49e07d' : '#ffd23a' }), -.30 + i * .015, .59, .043, root, false);
  const glow = new T.PointLight('#3257ff', .9, .46, 1.4); glow.position.set(0, .57, .1); root.add(glow);
  // white cross and octagon over the window
  for (const s of [-1, 1]) for (const v of [-1, 1]) {
    const b = box(.33, .035, .014, mat.white, s * .215, .6 + v * .107, .325); b.rotation.z = s * v * .47;
  }
  const oct = r => Array.from({ length: 8 }, (_, i) => [r * Math.cos((i + .5) * Math.PI / 4), r * Math.sin((i + .5) * Math.PI / 4)]);
  const ring = poly(oct(.098)); ring.holes.push(hole(oct(.068)));
  add(new T.ExtrudeGeometry(ring, { depth: .014, bevelEnabled: false }), mat.white, 0, .6, .318);
  add(new T.PlaneGeometry(.72, .36), mat.glass, 0, .6, .316, root, false);
  const name = decal(.44, .11, 1024, (g, w, h) => {
    g.textBaseline = 'middle'; g.fillStyle = '#0b76c9'; g.font = `700 ${h * .82}px ${FONT}`; g.fillText('AIT-400', w * .12, h * .54);
  });
  name.mesh.position.set(0, .30, .3315); root.add(name.mesh);
  for (const x of [-.5, .5]) for (const z of [-.29, .28]) {
    const w = cyl(.048, .048, .035, mat.rubber, x, .05, z); w.rotation.z = Math.PI / 2;
    box(.05, .06, .05, mat.steel, x, .11, z);
  }

  // ---- work area
  box(1.08, .02, .66, mat.white, 0, DECK_Y - .01, -.01);
  box(1.08, .14, .02, mat.white, 0, 1.08, .365);
  const wall = decal(1.07, .56, 1600, (g, w, h) => {
    g.fillStyle = '#0a66b4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(w * .1, h * .52, h * .62, -1.2, 1.2); g.stroke();
    g.fillStyle = '#fff'; g.font = `500 ${h * .075}px ${FONT}`; g.fillText('Create  |  Train  |  Apply', w * .17, h * .20);
    g.font = `600 ${h * .13}px ${FONT}`; g.fillText('Artificial Intelligence', w * .17, h * .335);
  });
  wall.mesh.position.set(0, 1.31, -.33); wall.mesh.receiveShadow = true; root.add(wall.mesh);
  box(1.08, .28, .30, mat.blueBody, 0, 1.75, -.02);
  // black backplates: they stand at the front, at the start and at the end, facing the camera behind the tower.
  // Drawn see-through for the learner, who would otherwise not see the tower. They are solid black in the photograph.
  const smoke = new T.MeshStandardMaterial({ color: '#15171a', roughness: .6, transparent: true, opacity: .34, depthWrite: false });
  const plates = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * X0, DECK_Y, .17); root.add(g); const b = box(.10, .27, .004, smoke, 0, .135, 0, g); b.castShadow = false; box(.10, .012, .016, mat.black, 0, .006, 0, g); return tag(g, 'backplate'); });
  // START and FINISH: white letters on the two plates, read from bottom to top, near the top right corner, as on the real station.
  // They belong to the plates, so they go when the trainer takes the backplates away.
  // snap() hides them, so the photographs and the models that learn from them do not change.
  const signs = [['FINISH', plates[0]], ['START', plates[1]]].map(([text, plate]) => {
    const g = new T.Group(), d = decal(.144, .044, 768, (c, w, h) => { // the strip behind the word is darker than the see-through plate, so that it can be read
      c.fillStyle = 'rgba(16,18,21,.86)'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = `700 ${h * .8}px ${FONT}`; c.fillText(text, w * .95, h * .54);
    });
    g.position.set(.028, .198, .0032); g.rotation.z = Math.PI / 2; plate.add(g); g.add(d.mesh);
    g.traverse(o => o.raycast = () => { }); // a click goes through to the part behind
    return { g, redraw: d.redraw };
  });
  // main actuator: rail and carriage
  const rail = new T.Group(); root.add(rail);
  box(.86, .034, .07, mat.alu, 0, DECK_Y + .017, 0, rail);
  for (const z of [-.02, .02]) box(.84, .006, .012, mat.dark, 0, DECK_Y + .036, z, rail);
  box(.05, .055, .085, mat.black, -.44, DECK_Y + .028, 0, rail); box(.09, .06, .085, mat.black, .465, DECK_Y + .03, 0, rail);
  tag(rail, 'actuator');
  const carriage = new T.Group(); root.add(carriage);
  const cBody = new T.Group(); carriage.add(cBody);
  box(.13, .022, .10, mat.alu, 0, DECK_Y + .05, 0, cBody);
  box(.075, .024, .075, mat.grey, 0, STAGE_Y - .012, 0, cBody);
  box(.03, .03, .05, mat.black, 0, DECK_Y + .055, -.07, cBody);
  tag(cBody, 'actuator');
  const jaws = [-1, 1].map(s => {
    const j = new T.Group(); carriage.add(j);
    box(.018, .03, .03, mat.alu, s * .012, STAGE_Y + .006, 0, j);
    box(.006, .034, .034, mat.black, 0, STAGE_Y + .02, 0, j);
    cyl(.004, .004, .012, mat.steel, s * .014, STAGE_Y + .026, 0, j);
    return tag(j, 'gripper');
  });
  // energy chain: a U of links that follows the carriage
  const links = Array.from({ length: 34 }, () => box(.019, .013, .022, mat.black, 0, 0, -.085));
  links.forEach(l => tag(l, 'actuator'));
  const chain = x => {
    const r = .045, L = .72, xa = -.02, y0 = DECK_Y + .01, up = (L - Math.PI * r + (xa - x)) / 2, bend = xa - up; // bend sits left of the carriage
    links.forEach((l, i) => {
      let s = i / 33 * L, a = 0;
      if (s < up) l.position.set(xa - s, y0, -.085);
      else if (s < up + Math.PI * r) { a = (s - up) / r; l.position.set(bend - r * Math.sin(a), y0 + r - r * Math.cos(a), -.085); }
      else { l.position.set(bend + (s - up - Math.PI * r), y0 + 2 * r, -.085); a = Math.PI; }
      l.position.x *= -1; l.rotation.z = a; // the chain trails to the right
    });
  };
  // smart camera: behind the tower inside its black light shields, as in the photograph of the station.
  // It rides with the carriage and moves forwards to take the picture (Software Manual, maintenance mode).
  const CAM_BACK = -.225, CAM_FRONT = -.185, tunnel = new T.Group(), eye = new T.Group(); carriage.add(tunnel, eye);
  for (const s of [-1, 1]) box(.004, .20, .13, mat.black, s * .062, STAGE_Y + .075, -.135, tunnel);
  box(.128, .004, .13, mat.black, 0, STAGE_Y + .177, -.135, tunnel); box(.128, .012, .20, mat.alu, 0, DECK_Y + .068, -.16, tunnel);
  tag(tunnel, 'camera');
  box(.062, .08, .05, mat.white, 0, STAGE_Y + .06, 0, eye); box(.03, .045, .03, mat.alu, 0, STAGE_Y, 0, eye);
  const lens = cyl(.02, .024, .022, mat.black, 0, STAGE_Y + .06, .035, eye); lens.rotation.x = Math.PI / 2;
  const led = add(new T.TorusGeometry(.021, .003, 10, 32), new T.MeshBasicMaterial({ color: '#dfe9ee' }), 0, STAGE_Y + .06, .046, eye, false);
  tag(eye, 'camera'); eye.position.z = CAM_BACK;
  const flash = new T.SpotLight('#fff8ec', 0, 1, .55, .6, 1); flash.position.set(0, STAGE_Y + .07, -.29); root.add(flash, flash.target);

  // ---- enclosure door, hinged at the top
  const door = new T.Group(); door.position.set(0, 1.585, .165); root.add(door);
  const HW = .53, LEN = .50;
  const outline = [[-HW, -LEN], [HW, -LEN], [HW, 0], [.27, 0], [.27, -.075], [-.27, -.075], [-.27, 0], [-HW, 0]];
  const inner = [[-HW + .05, -LEN + .04], [HW - .05, -LEN + .04], [HW - .05, -.05], [.32, -.05], [.32, -.12], [-.32, -.12], [-.32, -.05], [-HW + .05, -.05]];
  const fr = poly(outline); fr.holes.push(hole(inner));
  const leaf = new T.Group(); door.add(leaf);
  add(new T.ExtrudeGeometry(fr, { depth: .014, bevelEnabled: false }), mat.white, 0, 0, 0, leaf);
  const glass = add(new T.ShapeGeometry(poly(inner)), mat.glass, 0, 0, .008, leaf, false);
  box(.17, .022, .03, mat.white, 0, -LEN + .02, .03, leaf);
  for (const s of [-1, 1]) box(.07, .06, .012, mat.black, s * .42, -.005, .02, leaf);
  tag(leaf, 'door');
  const SHUT = -Math.atan2(.21, .40), OPEN = -1.42 /* the open door stays below the touchscreen */; leaf.rotation.x = SHUT;

  // ---- screen
  const mon = new T.Group(); mon.position.set(0, 1.70, .23); mon.rotation.x = -.10; root.add(mon);
  box(.50, .30, .025, mat.black, 0, 0, 0, mon);
  const scr = decal(.472, .272, 1024, (g, w, h, s) => {
    g.fillStyle = '#063f73'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b76c9'; g.fillRect(0, 0, w, h * .16);
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = `600 ${h * .085}px ${FONT}`; g.fillText('AIT-400 virtual lab', w * .04, h * .085);
    if (!s) return;
    const names = ['Recognition', 'Configuration', 'Launch', 'Validation'];
    names.forEach((n, i) => {
      const x = w * (.14 + i * .24); g.globalAlpha = i <= s.phase ? 1 : .35;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, h * .31, h * .05, 0, 7); g.fill();
      if (i) g.fillRect(x - w * .2, h * .305, w * .16, h * .012);
      g.fillStyle = '#063f73'; g.textAlign = 'center'; g.font = `700 ${h * .06}px ${FONT}`; g.fillText(i + 1, x, h * .315);
      g.fillStyle = '#fff'; g.font = `500 ${h * .055}px ${FONT}`; g.fillText(n, x, h * .41); g.textAlign = 'left';
    });
    g.globalAlpha = 1; g.textAlign = 'center'; g.font = `700 ${h * .135}px ${FONT}`; g.fillText(s.title, w / 2, h * .63, w * .92);
    g.font = `500 ${h * .075}px ${FONT}`; g.fillText(s.sub || '', w / 2, h * .81, w * .92); g.textAlign = 'left';
  });
  scr.mesh.material = new T.MeshBasicMaterial({ map: scr.tex, toneMapped: false }); scr.mesh.position.z = .0135; mon.add(scr.mesh); tag(mon, 'screen');

  // ---- button panel
  const pan = new T.Group(); pan.position.set(.33, 1.085, .43); root.add(pan);
  box(.38, .11, .12, mat.white, 0, 0, 0, pan);
  const estop = new T.Group(); estop.position.set(-.145, .055, 0); pan.add(estop);
  cyl(.026, .026, .008, std('#e8c31c', .5), 0, .004, 0, estop); cyl(.013, .013, .03, mat.steel, 0, .018, 0, estop);
  const mush = cyl(.024, .021, .018, mat.red, 0, .04, 0, estop); tag(estop, 'estop');
  const key = new T.Group(); key.position.set(-.075, .055, 0); pan.add(key);
  cyl(.014, .015, .02, mat.black, 0, .01, 0, key); box(.006, .024, .016, mat.steel, 0, .028, 0, key); tag(key, 'key');
  const lamps = {};
  [['reset', '#2f8be0', -.01], ['stop', '#d5201f', .06], ['start', '#e9eef0', .13]].forEach(([id, c, x]) => {
    const b = new T.Group(); b.position.set(x, .055, 0); pan.add(b);
    cyl(.018, .018, .008, mat.steel, 0, .004, 0, b);
    lamps[id] = cyl(.0135, .0135, .01, std(c, .35, 0, { emissive: c, emissiveIntensity: .1 }), 0, .011, 0, b); tag(b, id);
  });
  const brake = new T.Group(); brake.position.set(.05, 0, .06); pan.add(brake);
  const k1 = cyl(.021, .023, .024, mat.black, 0, 0, .012, brake); k1.rotation.x = Math.PI / 2; box(.007, .036, .012, mat.dark, 0, 0, .028, brake); tag(brake, 'brake');

  // ---- piece geometry: a block with a groove down each face
  const blockGeo = w => {
    const a = w / 2, n = w / 6, d = w * .10, P = [];
    for (let i = 0; i < 4; i++) for (const [x, z] of [[-a, a], [-n, a], [-n * .75, a - d], [n * .75, a - d], [n, a]]) {
      const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i]; P.unshift([x * c + z * s, -x * s + z * c]);
    }
    const g = new T.ExtrudeGeometry(poly(P), { depth: PIECE_H - .0016, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0008, bevelSegments: 1 });
    g.translate(0, 0, -(PIECE_H - .0016) / 2); g.rotateX(-Math.PI / 2); return g;
  };
  const geo = { [.045]: blockGeo(.045), [.030]: blockGeo(.030) };
  const makePiece = c => { const m = new T.Mesh(geo[PIECES[c].w], pieceMat[PIECES[c].mat]); m.castShadow = m.receiveShadow = true; m.userData.code = c; return m; };
  // parts tray on the front ledge
  const tray = new T.Group(); tray.position.set(-.24, 1.09, .445); root.add(tray);
  box(.44, .008, .07, mat.dark, 0, 0, 0, tray); box(.44, .02, .005, mat.dark, 0, .008, .035, tray);
  'BbMmPp'.split('').forEach((c, i) => { const m = makePiece(c); m.position.set(-.178 + i * .071, .004 + PIECE_H / 2, 0); tray.add(m); tag(m, 'piece:' + c); });

  // ---- tower
  let tower = [];
  const rest = i => STAGE_Y + PIECE_H * (i + .5);
  const setCarriage = x => { carriage.position.x = X0 - x; chain(x - X0); };
  const setJaws = w => jaws.forEach((j, i) => j.position.x = (i ? 1 : -1) * w);
  const JAW_OPEN = .052; let jaw = .024;
  setCarriage(0); setJaws(jaw);

  // ---- clock: everything that moves is a tween, so nothing is drawn while the machine is still
  const tweens = new Set();
  const M = { speed: 1, parts, busy: false };
  const tween = (dur, fn) => new Promise(done => tweens.add({ t: 0, dur, fn, done }));
  const camTween = (dur, fn) => new Promise(done => tweens.add({ t: 0, dur, fn, done, cam: true })); // the learner's eyes keep moving when the machine is stopped
  const ease = k => k * k * (3 - 2 * k);
  const slide = (dur, from, to, fn) => tween(dur, k => fn(from + (to - from) * ease(k)));
  let last = 0;
  M.frozen = false;
  M.tick = dt => {
    for (const w of [...tweens]) { const rate = w.cam ? 1 : M.frozen ? 0 : M.speed; if (!rate) continue; w.t += dt * rate; const k = Math.min(1, w.t / w.dur); w.fn(k, Math.min(w.t, w.dur)); dirty = true; if (k >= 1) { tweens.delete(w); w.done(); } }
    if (dirty) { dirty = false; render(); M.onFrame?.(); }
  };
  // Movements keep real time on any computer. On a slow one the picture gets simpler instead of the machine getting slower.
  let slow = 0, level = 0;
  const simpler = () => {
    level++; slow = 0;
    if (level === 1) { sun.castShadow = false; renderer.setPixelRatio(Math.min(1, devicePixelRatio)); } else renderer.setPixelRatio(.75);
    size();
  };
  const loop = now => {
    const gap = (now - last) / 1000, moving = tweens.size > 0; M.tick(Math.min(.4, gap)); last = now;
    if (moving && gap < 2) { slow = gap > .07 ? slow + 1 : Math.max(0, slow - 1); if (slow > 4 && level < 2) simpler(); } if (!M.stopped) requestAnimationFrame(loop); };

  const v3 = new T.Vector3(); let doorOpen = false;
  // ---- camera control: drag to turn, wheel or pinch to zoom
  const VIEWS = {
    machine: { t: [0, .92, 0], r: 3.75, a: -.50, e: .14 }, work: { t: [0, 1.17, .12], r: 1.40, a: 0, e: .44 },
    tower: { t: [0, 1.15, 0], r: .62, a: -.25, e: .26 }, camera: { t: [0, 1.17, -.09], r: .60, a: -1.02, e: .28 }, panel: { t: [.32, 1.13, .42], r: .85, a: .12, e: .62 }, screen: { t: [0, 1.68, .2], r: 1.05, a: 0, e: .08 }
  };
  const orb = { t: new T.Vector3(0, .97, 0), r: 3.65, a: -.5, e: .14 };
  let follow = false, viewName = 'machine', viewId = 0;
  const place = () => {
    const ax = cam.aspect, fit = follow ? 1 : Math.max(1, (viewName === 'machine' ? .72 : blend === 1 ? 1.12 : 1.35) / ax), r = orb.r * fit, tx = orb.t.x + (follow ? carriage.position.x : 0);
    cam.position.set(tx + r * Math.cos(orb.e) * Math.sin(orb.a), Math.max(.08, orb.t.y + r * Math.sin(orb.e)), orb.t.z + r * Math.cos(orb.e) * Math.cos(orb.a));
    cam.lookAt(tx, orb.t.y, orb.t.z); dirty = true;
  };
  M.view = (n, now) => {
    const v = { ...VIEWS[n] }, f = { t: orb.t.clone(), r: orb.r, a: orb.a, e: orb.e }, id = ++viewId;
    if (n === 'camera' && carriage.position.x < 0) v.a *= -1; // stay inside the cabinet
    const ride = n === 'tower' || n === 'camera'; if (follow && !ride) f.t.x += carriage.position.x; else if (!follow && ride) f.t.x -= carriage.position.x;
    follow = ride; viewName = n; M.onView?.(n);
    const to = new T.Vector3(...v.t), go = k => { if (id !== viewId) return; orb.t.lerpVectors(f.t, to, k); for (const p of ['r', 'a', 'e']) orb[p] = f[p] + (v[p] - f[p]) * k; place(); };
    if (now || calm) { go(1); return Promise.resolve(); }
    return camTween(.9, k => go(ease(k)));
  };
  // ---- the touchscreen: the page's own panel is laid exactly over the screen of the 3D machine.
  // Close to the screen, a second picture beside it shows the machine live.
  const SW = .472, SH = .272, eyeCam = new T.PerspectiveCamera(34, 1, .02, 30), tcam = new T.PerspectiveCamera(34, 1, .02, 30);
  let blend = 0, touchId = 0, near = true, lay = null, dock = false;
  M.isTouch = () => blend === 1;
  const layout = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight, A = SW / SH, g = 12, rim = 1.06, iw = Math.max(250, W * .24), ih = Math.max(170, H * .25);
    const side = Math.min((H - 2 * g) / 1.10 * A, (W - 3 * g - iw) / rim), stack = Math.min((W - 2 * g) / rim, (H - 3 * g - ih) / 1.10 * A), w = Math.round(Math.max(side, stack)), h = Math.round(w / A), beside = side >= stack;
    const x = Math.round(g + w * .03), y = beside ? Math.round((H - h) / 2) : Math.round(g + h * .05), k = Math.min(1, w / 700);
    const ix = beside ? Math.round(x + w * 1.03 + g) : g, iy = beside ? Math.round(y - h * .05) : Math.round(y + h * 1.05 + g);
    const inset = beside ? { x: ix, y: iy, w: W - g - ix, h: Math.round(Math.min(h * .72, W - g - ix)) } : { x: ix, y: iy, w: Math.round((W - 3 * g) * .55), h: H - g - iy };
    lay = { W, H, w, h, x, y, k, dw: Math.round(w / k), dh: Math.round(h / k), beside, inset };
    const d = H * SW / (2 * Math.tan(17 * Math.PI / 180) * w); mon.updateWorldMatrix(true, true);
    tcam.aspect = W / H; tcam.updateProjectionMatrix(); const e = tcam.projectionMatrix.elements; e[8] = 1 - (x + w / 2) / W * 2; e[9] = (y + h / 2) / H * 2 - 1;
    scr.mesh.getWorldQuaternion(tcam.quaternion); tcam.position.set(0, 0, d).applyMatrix4(scr.mesh.matrixWorld);
    M.onLayout?.(lay);
  };
  const vp = () => blend === 1 ? lay.inset : { x: 0, y: 0, w: canvas.clientWidth, h: canvas.clientHeight };
  const toPx = new T.Matrix4(), full = new T.Matrix4();
  const overlay = c => {
    if (dock) return M.onScreen?.(null);
    if (blend === 1) return M.onScreen?.(`translate(${lay.x}px,${lay.y}px) scale(${lay.k})`);
    const { W, H, dw, dh } = lay; c.updateMatrixWorld(); // panel pixels -> screen plane -> camera -> page pixels
    full.set(W / 2, 0, 0, W / 2, 0, -H / 2, 0, H / 2, 0, 0, 1, 0, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(toPx.copy(c.matrixWorld).invert()).multiply(scr.mesh.matrixWorld).multiply(toPx.set(SW / dw, 0, 0, -SW / 2, 0, -SH / dh, 0, SH / 2, 0, 0, 1, 0, 0, 0, 0, 1));
    const e = full.elements, at = (x, y) => e[3] * x + e[7] * y + e[15]; let ok = [at(0, 0), at(dw, 0), at(0, dh), at(dw, dh)].every(v => v > .03);
    const n = v3.set(0, 0, 1).transformDirection(scr.mesh.matrixWorld), p = scr.mesh.getWorldPosition(new T.Vector3()).sub(c.position).normalize(); ok &&= n.dot(p) < -.05 && !(doorOpen && c.position.y < 1.55);
    const q = e[15]; M.onScreen?.(ok ? `matrix3d(${[e[0], e[1], 0, e[3], e[4], e[5], 0, e[7], 0, 0, q, 0, e[12], e[13], 0, q].map(v => +(v / q).toFixed(9)).join()})` : null);
  };
  const render = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight; let c = cam;
    if (blend === 1) c = tcam;
    else if (blend) {
      c = eyeCam; c.position.lerpVectors(cam.position, tcam.position, blend); c.quaternion.slerpQuaternions(cam.quaternion, tcam.quaternion, blend);
      const a = cam.projectionMatrix.elements, b = tcam.projectionMatrix.elements; c.projectionMatrix.elements.forEach((_, i, o) => o[i] = a[i] + (b[i] - a[i]) * blend); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    }
    if (blend < 1 || near) { renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); door.visible = blend < 1; renderer.render(scene, c); door.visible = true; near = false; } // up close only the live picture changes
    if (blend === 1) { const i = lay.inset, y = H - i.y - i.h; renderer.setScissorTest(true); renderer.setScissor(i.x, y, i.w, i.h); renderer.setViewport(i.x, y, i.w, i.h); renderer.render(scene, cam); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); }
    overlay(c);
  };
  M.touch = on => {
    if (dock || !lay) return Promise.resolve(); const id = ++touchId, from = blend, to = on ? 1 : 0, set = b => { if (id !== touchId) return; const was = blend === 1; blend = b; near = true; dirty = true; if (was !== (b === 1)) aim(); };
    M.onTouch?.(on, false); if (from === to) { M.onTouch?.(on, true); return Promise.resolve(); }
    const end = () => { if (id === touchId) M.onTouch?.(on, true); };
    if (calm) { set(to); end(); return Promise.resolve(); }
    return camTween(1, k => set(k >= 1 ? to : from + (to - from) * ease(k))).then(end);
  };
  M.dock = v => { dock = v; if (v) { touchId++; blend = 0; } near = dirty = true; size(); };
  const aim = () => { const v = vp(); cam.aspect = v.w / v.h; cam.updateProjectionMatrix(); place(); };
  const ptr = new Map(); let moved = 0, gap = 0;
  const inside = e => { const b = canvas.getBoundingClientRect(), v = vp(), x = e.clientX - b.left - v.x, y = e.clientY - b.top - v.y; return x >= 0 && y >= 0 && x <= v.w && y <= v.h; };
  canvas.addEventListener('pointerdown', e => { if (!inside(e)) return; ptr.set(e.pointerId, e); canvas.setPointerCapture(e.pointerId); if (ptr.size === 1) moved = 0; gap = 0; });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (!p) { const h = hit(e); canvas.style.cursor = h ? 'pointer' : inside(e) ? 'grab' : 'default'; M.onHover?.(h, e); return; }
    const dx = e.clientX - p.clientX, dy = e.clientY - p.clientY; ptr.set(e.pointerId, e); moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6) viewId++;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (gap) M.zoom(gap / d); gap = d; }
    else if (moved > 6) { orb.a -= dx * .006; orb.e = Math.min(1.35, Math.max(-.05, orb.e + dy * .005)); place(); }
  });
  const up = e => { if (ptr.delete(e.pointerId) && e.type === 'pointerup' && moved <= 6) { const h = hit(e); if (h) onPick(h); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  M.zoom = k => { viewId++; orb.r = Math.min(5, Math.max(.35, orb.r * k)); place(); };
  M.turn = d => { viewId++; orb.a += d; place(); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (inside(e)) M.zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
  const ray = new T.Raycaster();
  const hit = e => {
    const r = canvas.getBoundingClientRect(), v = vp(), x = (e.clientX - r.left - v.x) / v.w, y = (e.clientY - r.top - v.y) / v.h;
    if (x < 0 || y < 0 || x > 1 || y > 1) return null;
    ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), cam);
    const hs = ray.intersectObjects([root], true).filter(h => h.object !== glass && h.object.visible);
    return hs[0]?.object.userData.pick || null;
  };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); layout(); near = true; aim(); };
  M.size = size;
  const roSize = new ResizeObserver(size); roSize.observe(canvas); size();

  // position of a part on screen, for labels
  const bb = new T.Box3();
  M.where = id => {
    const o = parts[id]?.[id === 'camera' ? 1 : 0]; if (!o) return null;
    bb.setFromObject(o).getCenter(v3).project(cam);
    const v = vp(); return { x: v.x + (v3.x + 1) / 2 * v.w, y: v.y + (1 - v3.y) / 2 * v.h, on: v3.z < 1, v };
  };
  const lit = new Map();
  M.highlight = id => {
    lit.forEach((m, o) => o.material = m); lit.clear();
    for (const g of parts[id] || []) g.traverse(o => { if (o.isMesh && o !== glass && o.material.emissive) { lit.set(o, o.material); o.material = o.material.clone(); o.material.emissive.set('#ffd400'); o.material.emissiveIntensity = .38; } });
    dirty = true;
  };
  M.screen = s => scr.redraw(s);
  M.lamp = (id, on) => { lamps[id].material.emissiveIntensity = on ? 1.6 : .1; dirty = true; };
  M.redraw = () => { name.redraw(); wall.redraw(); signs.forEach(q => q.redraw()); };

  // ---- machine actions
  M.door = open => { if (open === doorOpen) return Promise.resolve(); doorOpen = open; const a = leaf.rotation.x, b = open ? OPEN : SHUT; return slide(.8, a, b, v => { leaf.rotation.x = v; near = true; }); };
  M.brake = on => slide(.4, brake.rotation.z, on ? Math.PI / 2 : 0, v => { brake.rotation.z = v; brake.position.z = .06 + .008 * Math.sin(v * 2); });
  M.estop = down => { mush.position.y = down ? .031 : .04; dirty = true; };
  M.press = id => { const l = lamps[id]; return tween(.25, k => l.position.y = .011 - .005 * Math.sin(k * Math.PI)); };
  const local = m => { carriage.add(m); };
  M.addPiece = c => {
    const m = makePiece(c), i = tower.length; tower.push(m); local(m); tag(m, 'tower');
    return tween(.45, k => m.position.set(0, rest(i) + .10 * (1 - k * k), 0));
  };
  M.popPiece = () => { const m = tower.pop(); if (m) { m.removeFromParent(); parts.tower = parts.tower.filter(o => o !== m); dirty = true; } };
  M.clearTower = () => { while (tower.length) M.popPiece(); };
  // the fallen pieces are lifted out of the work area and go back to their places in the tray; the movement goes on whatever happens at the machine
  M.collect = (wait = 0) => {
    const list = tower.splice(0); parts.tower = (parts.tower || []).filter(o => !list.includes(o));
    list.forEach((m, i) => {
      scene.attach(m); m.traverse(o => o.userData.pick = null); const from = m.position.clone(), turn = m.quaternion.clone(), flat = new T.Quaternion(), to = tray.localToWorld(new T.Vector3(-.178 + 'BbMmPp'.indexOf(m.userData.code) * .071, .004 + PIECE_H / 2, 0)), t0 = wait + i * .22, len = 1.1;
      camTween(t0 + len, (_, t) => { const k = Math.min(1, Math.max(0, (t - t0) / len)), e = ease(k); m.position.lerpVectors(from, to, e); m.position.y += .20 * Math.sin(k * Math.PI); m.quaternion.slerpQuaternions(turn, flat, e); }).then(() => { m.removeFromParent(); dirty = true; });
    });
  };
  M.setTower = codes => { M.clearTower(); for (const c of codes) { const m = makePiece(c); m.position.set(0, rest(tower.length), 0); tower.push(m); local(m); tag(m, 'tower'); } dirty = true; };
  M.grip = async open => { const to = open ? JAW_OPEN : .024; await slide(.35, jaw, to, setJaws); jaw = to; };

  // the photograph is a real render of this scene from the smart camera's position
  const PW = 330, PH = 441, shot = new T.WebGLRenderTarget(PW, PH, { samples: 4 }), pcam = new T.PerspectiveCamera(33.7, PW / PH, .02, 3);
  const lut = Uint8Array.from({ length: 256 }, (_, i) => { const v = Math.min(1, i / 255 * 1.05); return 255 * (v < .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055); });
  // what the trainer can change in NOCODE_02 and NOCODE_05: the camera light, the black backplates and the plastic pieces
  const LIGHT = { normal: 1, dim: .38, bright: 2.3 }, env = { light: 'normal', plate: true, plastic: 'grey' };
  M.env = o => {
    Object.assign(env, o); plates.forEach(q => q.visible = env.plate); const c = pieceMat.plastic; c.color.set(env.plastic === 'grey' ? '#b9b9b4' : '#e2632a'); dirty = true; return { ...env };
  };
  // without the plates the camera looks past the tower into the room, where something different stands every time
  const room = document.createElement('canvas'), roomTex = new T.CanvasTexture(room); room.width = 66; room.height = 88; roomTex.colorSpace = T.SRGBColorSpace;
  const paintRoom = r => {
    const g = room.getContext('2d'), c = () => `hsl(${r() * 360},${20 + r() * 55}%,${18 + r() * 62}%)`; g.fillStyle = c(); g.fillRect(0, 0, 66, 88);
    for (let i = 0; i < 7; i++) { g.fillStyle = c(); g.fillRect(r() * 66 - 12, r() * 88 - 12, 8 + r() * 34, 8 + r() * 46); } roomTex.needsUpdate = true; return roomTex;
  };
  // Every photograph differs a little, as on the real station: pieces are never placed twice alike and the light wavers.
  // other: { codes, shift (mm), gone[] } photographs another tower without touching the one on the machine
  const TX = 24, TY = 4, snap = (seed, other) => {
    const r = SIM.rng(seed), x = carriage.position.x, keep = [hemi.intensity, sun.intensity, scene.environment, scene.background], light = LIGHT[env.light] * (.9 + .2 * r());
    pcam.position.set(x, STAGE_Y + .07, -.30); pcam.lookAt(x, STAGE_Y + .07, 0);
    hemi.intensity = .12 * light; sun.intensity = 0; flash.intensity = .42 * light; flash.position.x = flash.target.position.x = x; flash.target.position.y = STAGE_Y + .07; flash.target.updateMatrixWorld();
    const mats = [...Object.values(pieceMat), ...Object.values(mat)]; mats.forEach(m => m.envMapIntensity = (m === pieceMat.metal ? .3 + .5 * r() : .12) * light);
    const set = other ? other.codes.map((c, i) => { const m = makePiece(c); m.position.set((other.shift?.[i] || 0) / 1000, rest(i), 0); m.visible = !other.gone?.[i]; carriage.add(m); return m; }) : tower, turn = set.map(m => m.rotation.y);
    set.forEach(m => m.rotation.y += (r() - .5) * .10);
    const hide = [eye, tunnel, door, tray, pan, wall.mesh, mon, ...signs.map(q => q.g), ...links, ...(other ? tower : [])]; hide.forEach(o => o.visible = false); smoke.opacity = 1; plates.forEach(o => o.scale.set(2.2, 1.3, 1)); scene.background = env.plate ? new T.Color('#050607') : paintRoom(r);
    renderer.setRenderTarget(shot); renderer.render(scene, pcam);
    const px = new Uint8Array(PW * PH * 4); renderer.readRenderTargetPixels(shot, 0, 0, PW, PH, px); renderer.setRenderTarget(null);
    hide.forEach(o => o.visible = true); smoke.opacity = .34; plates.forEach(o => o.scale.set(1, 1, 1)); [hemi.intensity, sun.intensity, scene.environment, scene.background] = keep; flash.intensity = 0; mats.forEach(m => m.envMapIntensity = m === pieceMat.metal ? 1.7 : 1); dirty = true;
    set.forEach((m, i) => { m.rotation.y = turn[i]; if (other) m.removeFromParent(); });
    // the tiles the models look at: a strip per level, 75 mm wide and 30 mm high, cut into 24 x 4 colour averages
    const k = PH / 2 / (Math.tan(33.7 * Math.PI / 360) * .2775), feat = new Uint8Array(5 * TX * TY * 3), cw = .075 * k / TX, ch = .03 * k / TY;
    for (let l = 0, n = 0; l < 5; l++) for (let b = 0; b < TY; b++) for (let a = 0; a < TX; a++) {
      const x0 = Math.round(PW / 2 - .0375 * k + a * cw), x1 = Math.round(PW / 2 - .0375 * k + (a + 1) * cw), y0 = Math.max(0, Math.round(PH / 2 + (l * .03 - .07) * k + b * ch)), y1 = Math.round(PH / 2 + (l * .03 - .07) * k + (b + 1) * ch), q = [0, 0, 0];
      for (let y = y0; y < y1; y++) for (let i = x0; i < x1; i++) for (let c = 0; c < 3; c++) q[c] += lut[px[(y * PW + i) * 4 + c]];
      for (let c = 0; c < 3; c++) feat[n++] = Math.max(0, Math.min(255, q[c] / ((y1 - y0) * (x1 - x0)) + (r() - .5) * 8));
    }
    const out = { feat: btoa(String.fromCharCode(...feat)) }; if (other && !other.url) return out;
    const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'), d = g.createImageData(PW, PH);
    for (let y = 0; y < PH; y++) for (let i = 0; i < PW * 4; i++) d.data[y * PW * 4 + i] = i % 4 === 3 ? 255 : lut[px[(PH - 1 - y) * PW * 4 + i]];
    g.putImageData(d, 0, 0); out.url = c.toDataURL('image/jpeg', .8); return out;
  };
  M.snap = snap;
  M.photo = async seed => {
    await slide(.7, eye.position.z, CAM_FRONT, v => eye.position.z = v);
    led.material.color.set('#ffffff'); flash.position.x = flash.target.position.x = carriage.position.x; flash.target.position.y = STAGE_Y + .06;
    await tween(.22, k => flash.intensity = 3 * Math.sin(k * Math.PI)); flash.intensity = 0; led.material.color.set('#dfe9ee');
    const url = snap(seed); await slide(.6, eye.position.z, CAM_BACK, v => eye.position.z = v); return url;
  };

  // run: { T, t[], x[] (mm), fail: null | { from, at, dir }, shift[] (mm) }
  M.launch = async (run, codes) => {
    await M.grip(true);
    const sample = t => { const i = Math.min(run.t.length - 2, Math.max(0, Math.floor(t / (run.t[1] - run.t[0])))), f = Math.min(1, (t - run.t[i]) / (run.t[i + 1] - run.t[i])); return (run.x[i] + (run.x[i + 1] - run.x[i]) * f) / 1000; };
    const F = run.fail, fall = tower.map(() => null), extra = F ? 1.1 : .15;
    await tween(run.T + extra, (k, t) => {
      const x = sample(Math.min(t, run.T)); setCarriage(x);
      tower.forEach((m, i) => {
        const done = Math.min(1, t / run.T), hi = i - (F ? F.from : 99);
        if (!F || i < F.from) { m.position.x = run.shift[i] / 1000 * ease(done); return; }
        const t0 = F.at, dt = t - t0; if (dt < 0) return;
        const lean = .20 + .03 * hi;
        if (dt < lean) { // the group above the failing joint tips about its edge
          const a = .55 * (dt / lean) ** 2 * F.dir, px = F.dir * -.4 * PIECES[codes[i]].w, py = STAGE_Y + PIECE_H * F.from, y = rest(i) - py, qx = -px;
          m.position.set(px + qx * Math.cos(a) + y * Math.sin(a), py + y * Math.cos(a) - qx * Math.sin(a) + Math.abs(qx * Math.sin(a)), 0); m.rotation.z = -a; return;
        }
        if (!fall[i]) { // then each piece flies freely to its own place on the deck
          scene.attach(m); const w = PIECES[codes[i]].w;
          fall[i] = { t: t, p: m.position.clone(), r: m.rotation.z, x: Math.max(-.47, Math.min(.47, m.position.x + F.dir * [.062, .117, .172, .117, .172][hi])), z: [.075, .087, .075, .135, .135][hi], y: DECK_Y + w / 2, rot: -F.dir * Math.PI / 2, yaw: (i % 2 ? 1 : -1) * .25 };
        }
        const f = fall[i], d = Math.min(1, (t - f.t) / (.30 + .03 * hi)), b = Math.min(1, Math.max(0, (t - f.t) / (.30 + .03 * hi) - 1) / .6);
        m.position.set(f.p.x + (f.x - f.p.x) * d, f.p.y + (f.y - f.p.y) * d * d + (b ? .012 * Math.sin(b * Math.PI) : 0), f.p.z + (f.z - f.p.z) * d);
        m.rotation.set(0, f.yaw * d, f.r + (f.rot - f.r) * d);
      });
      if (follow) place();
    });
  };
  M.returnHome = async open => {
    if (!open) await M.grip(false); const x = X0 - carriage.position.x;
    await slide(1.6, x, 0, v => { setCarriage(v); if (follow) place(); });
    const up = tower.filter(m => m.parent === carriage), from = up.map(m => m.position.x); // closing the grippers centres what still stands
    await Promise.all([open && M.grip(false), slide(.35, 1, 0, k => up.forEach((m, i) => m.position.x = from[i] * k))]);
  };
  // stop everything where it is, then bring the carriage home with the tower as it was
  M.abort = async codes => {
    for (const w of [...tweens]) if (!w.cam) tweens.delete(w); M.frozen = false; M.speed = 1; flash.intensity = 0; M.setTower(codes);
    const e = eye.position.z; await Promise.all([M.returnHome(false), slide(.6, e, CAM_BACK, v => eye.position.z = v)]);
  };
  M.replay = async (run, codes, speed) => {
    M.setTower(codes); setCarriage(0); if (follow) place(); M.speed = speed; await M.launch(run, codes); M.speed = 1;
  };
  requestAnimationFrame(loop);
  M.atStart = () => Math.abs(carriage.position.x - X0) < .001;
  M.redraw(); M.screen({ phase: -1, title: 'Welcome', sub: 'Turn the machine and select a part' }); M.view('machine', true);
  document.fonts?.load(`700 20px "Barlow"`).then(() => { M.redraw(); M.onFonts?.(); }).catch(() => { });
  return M;
}
