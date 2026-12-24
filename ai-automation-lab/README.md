# Mentric AI in Industrial Automation Lab

Twelve browser-based experiments that bring AI to the factory floor. Made to go with the AI and ML Foundation Course. Plain HTML, CSS and JavaScript. No build step and no packages to install.

## Course plan

| After course module | Experiments |
| --- | --- |
| Module 3, Data | AA-01 Prepare Machine Data for AI |
| Module 4, Machine learning | AA-02 Predictive Maintenance, AA-05 Energy Demand Forecasting |
| Modules 4 and 5 | AA-03 Vibration Analysis, AA-04 Anomaly Detection, AA-11 A Controller That Learns |
| Modules 5 and 7 | AA-06 Visual Inspection with a CNN |
| Module 6, Generative AI | AA-09 Maintenance Assistant, AA-10 Review PLC Code Written by AI |
| Module 7, Vision and edge | AA-07 Connect AI Vision to a PLC, AA-08 Edge AI |
| Module 10, Capstone | AA-12 Run a Smart Factory |

Total time is about 9 hours. Every experiment has: aim, workplace task, apparatus, theory, safety, standards, pre-test, procedure, simulation, observations, post-test, viva questions, and a PDF or web page report with signature lines.

AA-07 and AA-10 use ladder logic. Students without PLC experience should first do IA-01 to IA-03 of the Mentric Industrial Automation Lab.

## Quick start

**Only the lab.** Upload everything inside `public/` to a folder on your website, for example `/ai-automation-lab/`. Any hosting works. `public/index.html` also opens directly from disk.

**Link it to the course.** Set `courseUrl` in `public/js/config.js` to the course address (`'../'` if the lab is in a folder of the course site). The lesson names then become links.

**With the optional server** (live AI in AA-09, student list, one-click publishing). Node.js 18 or later:

    cp server/.env.example server/.env     # set ADMIN_TOKEN and, if wanted, AI_API_KEY
    npm start                              # http://localhost:8080

## Add it to your website

```html
<iframe src="https://your-domain.com/ai-automation-lab/" title="Mentric AI in Industrial Automation Lab"
        width="100%" height="850" style="border:0" allowfullscreen></iframe>
```

Frame that grows with its content (better on phones):

```html
<script src="https://your-domain.com/ai-automation-lab/embed.js" defer></script>
<mentric-ai-automation-lab></mentric-ai-automation-lab>
```

One experiment only: add `experiment="failure-prediction"`, or `#failure-prediction` to the iframe address. The names are the `id` values in `js/content.js`.

The three Mentric labs can be used on one website. Their saved data is kept apart. Host them on the same domain as your site if you can, because some browsers clear storage for frames from another domain.

## What is real and what is a model

| Experiment | Real calculation | Simulated part |
| --- | --- | --- |
| AA-01, AA-02 | Cleaning, training, scores | The two course files were made for the course |
| AA-03 | Fourier transform, features, training | Vibration signals |
| AA-04 | Autoencoder training and detection | Motor and faults |
| AA-05 | Training and test on real demand data (England and Wales, 2000) | nothing |
| AA-06 | CNN training on the student's device | Plate images are drawn by a program |
| AA-07 | Ladder program, network decision on each picture | Conveyor. Some pictures are noisy on purpose |
| AA-08 | Quantisation, accuracy, time on the device | Network times are the student's assumptions |
| AA-09 | Search and test | Manual of fictional machines. Live AI only with a server |
| AA-10 | PLC engine and tests | Programs were written with typical AI mistakes, not generated live |
| AA-11 | Q-learning | Cold store and tariff |
| AA-12 | Both AI models | Factory and all costs |

Results on simulated machines show the method. They do not predict savings in a real plant.

## Standards

The lab names the standards that apply to each topic. It is teaching material, not certified by ISO, IEC or ISA. Check for the current edition before professional use.

## Admin

Open `#admin`. Without the server, edits stay in your browser until you download `content.json` and upload it to `public/data/`. With the server, set `ADMIN_TOKEN`, sign in and publish. Use HTTPS. Students do not log in, so use scores for practice and not for final marks. Names and roll numbers are personal data: tell students and delete them when no longer needed.

## Change or extend

- Text, tests, viva, course modules: `js/content.js` or the Admin page
- AI engines: `js/ai.js` and `js/ml.js`; course data: `js/course-data.js`; vision weights: `js/vision-model.js`
- PLC tasks and tests: `js/tasks.js`; machine drawings: `js/scenes.js`; assistant manual and questions: `js/manual.js`
- Name, logo, pass mark: `js/config.js`; colours: top of `css/styles.css`

`npm test` checks the engines and the server. Libraries: TensorFlow.js 4.22.0 (Apache-2.0), Chart.js 4.6.3 (MIT), jsPDF 4.2.1 (MIT), Red Hat fonts (SIL OFL 1.1). Demand data: Taylor, J.W. (2003), Journal of the Operational Research Society, 54, 799-805.
