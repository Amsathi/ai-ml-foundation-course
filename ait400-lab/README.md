# AIT-400 virtual lab

A 3D classroom simulation of the AIT-400 AI training station. It holds the six no-code experiments, NOCODE_01 to NOCODE_06. `index.html#nocode-03` opens one directly. It is an independent simulation, not SMC software.

Open `index.html` from a web server. There is no build step.

- `machine.js`: the 3D machine, its movements and its photographs
- `sim.js`: launch physics and the models that learn from it (weights, friction and force limits are assumed values)
- `lab.js`: the Launcher and Data modules
- `guide.js`: the Training module, the guide and worksheet used by every experiment, and NOCODE_01
- `experiments.js`: the content of NOCODE_02 to NOCODE_06
- `models.js`: the supplied final inspection model, trained beforehand on simulated photos
- `three.min.js`: three.js 0.160.0 (MIT licence)

On a computer, the page's panel is laid over the touchscreen of the 3D machine, and every operation runs from there. On a narrow screen the same panel sits below the machine.

Student work is saved in the browser only. When you change a script or stylesheet, raise the `?v=` number in `index.html` so browsers do not mix old and new files.
