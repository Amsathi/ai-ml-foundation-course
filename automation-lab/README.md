# Mentric Industrial Automation Lab

Twelve browser-based experiments for diploma, ITI and engineering students and for working technicians. Plain HTML, CSS and JavaScript. No build step and no packages to install.

| No. | Experiment | Folder of the simulator |
| --- | --- | --- |
| IA-01 | PLC Scan Cycle and Logic Gates | `js/sims/plc-bench.js` |
| IA-02 | Motor Start, Stop and Reversing | same |
| IA-03 | Timers and Counters | same |
| IA-04 | Traffic Light Sequence | same |
| IA-05 | Conveyor Sorting and Batch Counting | same |
| IA-06 | P&ID Tags and Transmitter Calibration | `js/sims/instruments.js` |
| IA-07 | PID Control and Tuning | `js/sims/pid.js` |
| IA-08 | Electro-Pneumatic Sequencing | `js/sims/plc-bench.js` |
| IA-09 | Motor Starting and VFD Control | `js/sims/drives.js` |
| IA-10 | Control Circuit Fault Finding | `js/sims/fault.js` |
| IA-11 | SCADA, HMI and Alarm Management | `js/sims/scada.js` |
| IA-12 | Modbus and MQTT Communication | `js/sims/modbus.js` |

Every experiment has: aim, workplace task, apparatus, theory, safety, standards, pre-test, procedure, simulation, observations, post-test, viva questions, and a PDF or web page report with signature lines.

## Quick start

**Only the lab.** Upload everything inside `public/` to a folder on your website, for example `/automation-lab/`. Any hosting works. You can also open `public/index.html` directly from disk.

**With the optional server** (student list, one-click publishing). Node.js 18 or later:

    cp server/.env.example server/.env     # set ADMIN_TOKEN
    npm start                              # http://localhost:8080

## Add it to your website

```html
<iframe src="https://your-domain.com/automation-lab/" title="Mentric Industrial Automation Lab"
        width="100%" height="850" style="border:0" allowfullscreen></iframe>
```

Frame that grows with its content (better on phones):

```html
<script src="https://your-domain.com/automation-lab/embed.js" defer></script>
<mentric-automation-lab></mentric-automation-lab>
```

One experiment only: `<mentric-automation-lab experiment="motor-control"></mentric-automation-lab>`, or add `#motor-control` to the iframe address. The names are the `id` values in `js/content.js`.

It can be used on the same site as the Mentric AI Virtual Lab. Their saved data is kept apart. If you use the server for both, start each on its own port.

Host the lab on the same domain as your website if you can. Some browsers clear storage for frames from another domain, and students would lose their progress.

## What is real and what is a model

- The PLC engine really scans the student's ladder program: contacts, coils, set/reset, TON, TOF, TP, CTU and compare. It covers the teaching subset of IEC 61131-3 ladder diagram and is not a certified implementation. Machines are models.
- Acceptance tests operate the machine with the student's own program. If a student opens the worked solution, the report says so.
- PID, motor, circuit and alarm results are calculated from models in `js/process.js`. The motor model leaves out very short switching peaks.
- Modbus frames and CRC follow the published protocol. No real device is contacted.

Simulation prepares students for practical work. It does not replace supervised training on live equipment.

## Standards

The lab names the standards that apply to each topic. It is teaching material, not certified by IEC, ISO or ISA. Check for the current edition before professional use.

## Admin

Open `#admin`. Without the server, edits stay in your browser until you download `content.json` and upload it to `public/data/`. With the server, set `ADMIN_TOKEN`, sign in and publish. Use HTTPS. Students do not log in, so use scores for practice and not for final marks. Names and roll numbers are personal data: tell students and delete them when no longer needed.

## Change or extend

- Text, tests and viva: `js/content.js` or the Admin page
- PLC tasks, solutions and acceptance tests: `js/tasks.js`; machine drawings: `js/scenes.js`
- Name, logo and pass mark: `js/config.js`; colours: top of `css/styles.css`

`npm test` checks the engines and the server. Libraries: Chart.js 4.6.3 (MIT), jsPDF 4.2.1 (MIT), Red Hat fonts (SIL OFL 1.1).

## 3D equipment

`js/view3d.js` (viewer and parts) and `js/equipment3d.js` (one model per experiment) draw the equipment with three.js 0.188.0 (MIT, `vendor/three-lab.min.js`). The models are generic: they follow the usual shape and colours of industrial devices, but are not copies of a make. They need WebGL. Without it, the PLC experiments show the 2D diagram and all experiments still work. P&ID, circuit, ladder and operator-screen drawings stay flat because that is how the standards draw them.

## Use in an LMS

Use the SCORM 1.2 package (`...-scorm.zip`), or host the `public` folder on an https address and embed it with an iframe. The SCORM package reports status, score (percentage of experiments completed) and time.
