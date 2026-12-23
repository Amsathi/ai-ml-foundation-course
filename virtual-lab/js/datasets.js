/* datasets.js - local sample data. "real" sets are published measurements; "generated" sets come from a fixed random seed. */
(function (root) {
  'use strict';
  const ML = root.ML || require('./ml.js');
  // Fisher's Iris data (1936): sepal length, sepal width, petal length, petal width (cm), species.
  const IRIS = [[5.1,3.5,1.4,0.2,0],[4.9,3.0,1.4,0.2,0],[4.7,3.2,1.3,0.2,0],[4.6,3.1,1.5,0.2,0],[5.0,3.6,1.4,0.2,0],[5.4,3.9,1.7,0.4,0],[4.6,3.4,1.4,0.3,0],[5.0,3.4,1.5,0.2,0],[4.4,2.9,1.4,0.2,0],[4.9,3.1,1.5,0.1,0],[5.4,3.7,1.5,0.2,0],[4.8,3.4,1.6,0.2,0],[4.8,3.0,1.4,0.1,0],[4.3,3.0,1.1,0.1,0],[5.8,4.0,1.2,0.2,0],[5.7,4.4,1.5,0.4,0],[5.4,3.9,1.3,0.4,0],[5.1,3.5,1.4,0.3,0],[5.7,3.8,1.7,0.3,0],[5.1,3.8,1.5,0.3,0],[5.4,3.4,1.7,0.2,0],[5.1,3.7,1.5,0.4,0],[4.6,3.6,1.0,0.2,0],[5.1,3.3,1.7,0.5,0],[4.8,3.4,1.9,0.2,0],[5.0,3.0,1.6,0.2,0],[5.0,3.4,1.6,0.4,0],[5.2,3.5,1.5,0.2,0],[5.2,3.4,1.4,0.2,0],[4.7,3.2,1.6,0.2,0],[4.8,3.1,1.6,0.2,0],[5.4,3.4,1.5,0.4,0],[5.2,4.1,1.5,0.1,0],[5.5,4.2,1.4,0.2,0],[4.9,3.1,1.5,0.2,0],[5.0,3.2,1.2,0.2,0],[5.5,3.5,1.3,0.2,0],[4.9,3.6,1.4,0.1,0],[4.4,3.0,1.3,0.2,0],[5.1,3.4,1.5,0.2,0],[5.0,3.5,1.3,0.3,0],[4.5,2.3,1.3,0.3,0],[4.4,3.2,1.3,0.2,0],[5.0,3.5,1.6,0.6,0],[5.1,3.8,1.9,0.4,0],[4.8,3.0,1.4,0.3,0],[5.1,3.8,1.6,0.2,0],[4.6,3.2,1.4,0.2,0],[5.3,3.7,1.5,0.2,0],[5.0,3.3,1.4,0.2,0],[7.0,3.2,4.7,1.4,1],[6.4,3.2,4.5,1.5,1],[6.9,3.1,4.9,1.5,1],[5.5,2.3,4.0,1.3,1],[6.5,2.8,4.6,1.5,1],[5.7,2.8,4.5,1.3,1],[6.3,3.3,4.7,1.6,1],[4.9,2.4,3.3,1.0,1],[6.6,2.9,4.6,1.3,1],[5.2,2.7,3.9,1.4,1],[5.0,2.0,3.5,1.0,1],[5.9,3.0,4.2,1.5,1],[6.0,2.2,4.0,1.0,1],[6.1,2.9,4.7,1.4,1],[5.6,2.9,3.6,1.3,1],[6.7,3.1,4.4,1.4,1],[5.6,3.0,4.5,1.5,1],[5.8,2.7,4.1,1.0,1],[6.2,2.2,4.5,1.5,1],[5.6,2.5,3.9,1.1,1],[5.9,3.2,4.8,1.8,1],[6.1,2.8,4.0,1.3,1],[6.3,2.5,4.9,1.5,1],[6.1,2.8,4.7,1.2,1],[6.4,2.9,4.3,1.3,1],[6.6,3.0,4.4,1.4,1],[6.8,2.8,4.8,1.4,1],[6.7,3.0,5.0,1.7,1],[6.0,2.9,4.5,1.5,1],[5.7,2.6,3.5,1.0,1],[5.5,2.4,3.8,1.1,1],[5.5,2.4,3.7,1.0,1],[5.8,2.7,3.9,1.2,1],[6.0,2.7,5.1,1.6,1],[5.4,3.0,4.5,1.5,1],[6.0,3.4,4.5,1.6,1],[6.7,3.1,4.7,1.5,1],[6.3,2.3,4.4,1.3,1],[5.6,3.0,4.1,1.3,1],[5.5,2.5,4.0,1.3,1],[5.5,2.6,4.4,1.2,1],[6.1,3.0,4.6,1.4,1],[5.8,2.6,4.0,1.2,1],[5.0,2.3,3.3,1.0,1],[5.6,2.7,4.2,1.3,1],[5.7,3.0,4.2,1.2,1],[5.7,2.9,4.2,1.3,1],[6.2,2.9,4.3,1.3,1],[5.1,2.5,3.0,1.1,1],[5.7,2.8,4.1,1.3,1],[6.3,3.3,6.0,2.5,2],[5.8,2.7,5.1,1.9,2],[7.1,3.0,5.9,2.1,2],[6.3,2.9,5.6,1.8,2],[6.5,3.0,5.8,2.2,2],[7.6,3.0,6.6,2.1,2],[4.9,2.5,4.5,1.7,2],[7.3,2.9,6.3,1.8,2],[6.7,2.5,5.8,1.8,2],[7.2,3.6,6.1,2.5,2],[6.5,3.2,5.1,2.0,2],[6.4,2.7,5.3,1.9,2],[6.8,3.0,5.5,2.1,2],[5.7,2.5,5.0,2.0,2],[5.8,2.8,5.1,2.4,2],[6.4,3.2,5.3,2.3,2],[6.5,3.0,5.5,1.8,2],[7.7,3.8,6.7,2.2,2],[7.7,2.6,6.9,2.3,2],[6.0,2.2,5.0,1.5,2],[6.9,3.2,5.7,2.3,2],[5.6,2.8,4.9,2.0,2],[7.7,2.8,6.7,2.0,2],[6.3,2.7,4.9,1.8,2],[6.7,3.3,5.7,2.1,2],[7.2,3.2,6.0,1.8,2],[6.2,2.8,4.8,1.8,2],[6.1,3.0,4.9,1.8,2],[6.4,2.8,5.6,2.1,2],[7.2,3.0,5.8,1.6,2],[7.4,2.8,6.1,1.9,2],[7.9,3.8,6.4,2.0,2],[6.4,2.8,5.6,2.2,2],[6.3,2.8,5.1,1.5,2],[6.1,2.6,5.6,1.4,2],[7.7,3.0,6.1,2.3,2],[6.3,3.4,5.6,2.4,2],[6.4,3.1,5.5,1.8,2],[6.0,3.0,4.8,1.8,2],[6.9,3.1,5.4,2.1,2],[6.7,3.1,5.6,2.4,2],[6.9,3.1,5.1,2.3,2],[5.8,2.7,5.1,1.9,2],[6.8,3.2,5.9,2.3,2],[6.7,3.3,5.7,2.5,2],[6.7,3.0,5.2,2.3,2],[6.3,2.5,5.0,1.9,2],[6.5,3.0,5.2,2.0,2],[6.2,3.4,5.4,2.3,2],[5.9,3.0,5.1,1.8,2]];
  const SPECIES = ['Setosa', 'Versicolor', 'Virginica'];
  const round = (v, d) => +v.toFixed(d);

  function blobs(seed, groups, clip) { // groups: [n, meanX, meanY, sdX, sdY]
    const r = ML.rng(seed), X = [], y = [];
    groups.forEach((g, c) => { for (let i = 0; i < g[0]; i++) {
      X.push([0, 1].map(j => { const v = g[1 + j] + ML.gauss(r) * g[3 + j]; return round(clip ? Math.min(clip[j][1], Math.max(clip[j][0], v)) : v, 2); })); y.push(c);
    } });
    return { X, y };
  }
  function shape(kind, n, noise, seed) {
    const r = ML.rng(seed), X = [], y = [];
    for (let i = 0; i < n; i++) {
      const c = i % 2; let a, b;
      if (kind === 'moons') { const t = Math.PI * r(); a = c ? 1 - Math.cos(t) : Math.cos(t); b = c ? 0.5 - Math.sin(t) : Math.sin(t); a -= 0.5; b -= 0.25; }
      else if (kind === 'circles') { const t = 2 * Math.PI * r(), q = c ? 0.4 : 1; a = q * Math.cos(t); b = q * Math.sin(t); }
      else if (kind === 'xor') { a = 0.12 + 0.88 * r(); b = 0.12 + 0.88 * r(); if (r() < 0.5) a = -a; b = (c ? 1 : -1) * Math.sign(a) * b; }
      else if (kind === 'spiral') { const t = 0.4 + 3.6 * Math.sqrt(r()); const g = t * 2.3 + c * Math.PI; a = t / 4 * Math.cos(g); b = t / 4 * Math.sin(g); }
      X.push([round(a + ML.gauss(r) * noise, 3), round(b + ML.gauss(r) * noise, 3)]); y.push(c);
    }
    return { X, y };
  }
  const two = (n, f, cl, o) => Object.assign({ name: n, features: f, classes: cl }, o);

  const DATA = {
    irisPetal: two('Iris petals', ['Petal length (cm)', 'Petal width (cm)'], SPECIES, { source: 'Real data: 150 flowers measured for Fisher\'s 1936 paper', X: IRIS.map(r => [r[2], r[3]]), y: IRIS.map(r => r[4]) }),
    irisSepal: two('Iris sepals (harder)', ['Sepal length (cm)', 'Sepal width (cm)'], SPECIES, { source: 'Real data: the same 150 flowers, using sepal size only', X: IRIS.map(r => [r[0], r[1]]), y: IRIS.map(r => r[4]) }),
    fruits: two('Fruits', ['Weight (g)', 'Sweetness (0-10)'], ['Lemon', 'Apple', 'Mango'], Object.assign({ source: 'Generated data: 90 made-up fruits' }, blobs(11, [[30, 105, 2.6, 14, 0.9], [30, 175, 5.8, 20, 0.9], [30, 270, 8, 32, 0.8]], [[50, 400], [0, 10]]))),
    students: two('Student results', ['Study hours per week', 'Attendance (%)'], ['Needs support', 'Pass'], Object.assign({ source: 'Generated data: 120 made-up students' }, blobs(5, [[60, 7, 61, 3, 11], [60, 14, 79, 3.6, 9]], [[0, 25], [20, 100]]))),
    moons: two('Two moons', ['x1', 'x2'], ['Class A', 'Class B'], Object.assign({ source: 'Generated data: 160 points in two curved groups' }, shape('moons', 160, 0.14, 3))),
    circles: two('Ring and centre', ['x1', 'x2'], ['Outer ring', 'Centre'], Object.assign({ source: 'Generated data: 160 points, one group inside the other' }, shape('circles', 160, 0.1, 4))),
    xor: two('XOR (four corners)', ['x1', 'x2'], ['Class A', 'Class B'], Object.assign({ source: 'Generated data: 160 points, opposite corners share a class' }, shape('xor', 160, 0.03, 8))),
    spiral: two('Spiral (hard)', ['x1', 'x2'], ['Class A', 'Class B'], Object.assign({ source: 'Generated data: 240 points in two spiral arms' }, shape('spiral', 240, 0.02, 9)))
  };

  const REGRESSION = {
    marks: { name: 'Study hours and marks', x: 'Study hours per week', y: 'Marks (out of 100)', at: 9, pts: [[2, 35], [3, 42], [4, 41], [5, 50], [6, 55], [7, 54], [8, 63], [10, 70], [11, 68], [12, 79], [14, 84], [15, 88]] },
    ohm: { name: 'Voltage and current', x: 'Voltage (V)', y: 'Current (mA)', at: 7, pts: [[1, 4.8], [2, 10.3], [3, 14.9], [4, 20.6], [5, 24.7], [6, 30.5], [8, 39.6], [9, 45.4], [10, 49.8]] },
    outlier: { name: 'Marks with one outlier', x: 'Study hours per week', y: 'Marks (out of 100)', at: 9, pts: [[2, 35], [4, 41], [5, 50], [6, 55], [8, 63], [10, 70], [12, 79], [14, 12]] },
    empty: { name: 'My own data', x: 'x', y: 'y', at: 5, pts: [] }
  };

  // Short messages written for this lab. 1 = spam, 0 = normal.
  const MESSAGES = [
    ['You have won a free prize claim now', 1], ['Claim your free cash reward today', 1], ['Urgent your account is blocked click this link', 1],
    ['Win a new phone click here now', 1], ['Limited offer buy now and get free gift', 1], ['Congratulations you are selected for a cash prize', 1],
    ['Earn money fast from home click link', 1], ['Free recharge offer click now to claim', 1], ['Your lottery ticket has won claim cash', 1],
    ['Last chance to win big money today', 1], ['Get instant loan approved now click', 1], ['Exclusive deal free entry win prize', 1],
    ['Are you coming to the lab class today', 0], ['Please submit your assignment by Monday', 0], ['Can we meet in the library at five', 0],
    ['The physics exam is on Tuesday morning', 0], ['Mom said dinner is ready come home', 0], ['Thanks for sharing the lecture notes', 0],
    ['I will call you after the meeting', 0], ['The bus is late I will reach by ten', 0], ['Did you finish the project report', 0],
    ['Happy birthday have a great day', 0], ['Is the class free this afternoon', 0], ['Please bring your lab record tomorrow', 0]
  ];

  // Sentences written for this lab. The tiny language model learns from these and nothing else.
  const CORPUS = `The student writes a program. The student trains a model. The student tests the model.
    The model learns from data. The model learns from data. The model learns from patterns. The model makes a prediction. The model learns from examples. The model makes a mistake.
    The computer learns from data. The computer reads the image. The computer stores the data.
    A neural network learns from data. A neural network has many layers. A neural network makes a prediction.
    A machine learning model learns from examples. A machine learning model needs good data.
    The teacher explains the lesson. The teacher asks a question. The teacher checks the answer.
    The student asks a question. The student reads the lesson. The student checks the answer.
    Good data makes a good model. Good data helps the model. Bad data makes a bad model.
    The robot reads the map. The robot makes a plan. The robot learns from mistakes.
    The engineer designs a bridge. The engineer tests the bridge. The engineer designs a robot. The engineer writes a program.
    The model needs good data. The model needs more examples. The network has many layers. The network learns from mistakes.`;

  const D = { DATA, REGRESSION, MESSAGES, CORPUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.DATASETS = D;
})(typeof self !== 'undefined' ? self : this);
