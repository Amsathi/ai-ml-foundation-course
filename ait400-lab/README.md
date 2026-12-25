# AIT-400 virtual lab

A 3D classroom simulation of the AIT-400 AI training station. The first experiment is NOCODE_01, Getting to know the AIT-400. It is an independent simulation, not SMC software.

Open `index.html` from a web server. There is no build step.

- `machine.js`: the 3D machine and its movements
- `sim.js`: launch physics and the models that learn from it (weights, friction and force limits are assumed values)
- `lab.js`: the Launcher and Data modules
- `guide.js`: the ten steps, the Training module and the worksheet
- `three.min.js`: three.js 0.160.0 (MIT licence)

On a computer, the page's panel is laid over the touchscreen of the 3D machine, and every operation runs from there. On a narrow screen the same panel sits below the machine.

Student work is saved in the browser only. When you change a script or stylesheet, raise the `?v=` number in `index.html` so browsers do not mix old and new files.
