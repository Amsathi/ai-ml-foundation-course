/* content.js - the lab manual: all teaching text, in one place.
   theory uses a tiny markup: "## heading", "- list item", blank line = new paragraph.
   pre and quiz: a = index of the correct option (0 = first). Options are shuffled on screen. viva = [question, model answer].
   course = module of the AI and ML Foundation Course and the lessons to read first. */
window.LAB_CONTENT = [
  {
    id: 'data-preparation', no: 'AA-01', module: 'Machine data and prediction', sim: 'data', icon: 'table', title: 'Prepare Machine Data for AI', level: 'Beginner', minutes: 35, course: ['Module 3', [['module3/lesson-3.3.html', '3.3 Cleaning Data'], ['module4/lesson-4.2.html', '4.2 Preparing Your Data']]],
    summary: 'Clean a faulty file from four machines and see how errors change the result.',
    objective: 'To find and correct typical errors in machine records and to judge how cleaning changes the result.',
    outcomes: ['Recognise five typical faults in machine data', 'Choose between deleting and filling missing values', 'Explain why the order of cleaning steps matters', 'Keep a record of every change'],
    apparatus: ['Course file messy_machines.csv: 64 records from 4 machines (simulated)', 'Cleaning tool with undo', 'Data quality checklist'],
    theory: `## From sensor to dataset
In a plant, data travels from the sensor to the PLC, then to SCADA and a historian, and finally to the AI. Errors can enter at every step.

## Typical faults
- Different spelling: Drill, DRILL and drill look like three machines to a computer.
- Repeated rows: the same message was stored twice.
- Text in a number column: a faulty sensor sends "error".
- Impossible values: energy of −20 kWh, or 1450 kWh for a small machine.
- Missing values: the network was down.

## Delete or fill?
Deleting rows keeps only measured values, but you lose data. Filling with the median keeps the rows, but the filled values are estimates. The median is safer than the mean, because one extreme value hardly moves it.

If you fill before you remove impossible values, those values influence the median. The order matters.

## Be careful with "impossible"
1450 may be a typing error for 145.0, or it may be a real event. Ask the operator before you delete it. In failure prediction the strange values are often the most valuable ones.

An AI model learns whatever is in the file. If the file is wrong, the model is wrong, and it will still sound sure.`,
    standards: ['ISO/IEC 5259 series, data quality for analytics and machine learning', 'ISO 8000 series, data quality'],
    safety: ['Never change the original file. Work on a copy and record each step.', 'Do not delete alarm or failure records because they "look wrong".'],
    job: 'The energy manager says the average consumption looks far too high. Deliver a clean file, the correct average and a list of the steps you took.',
    steps: ['Read the five checks. Note the average energy of the raw file.', 'Apply the steps one by one. Watch which checks turn to OK.', 'Record a result in which missing values are filled with the median.', 'Start again. Apply the same steps, but delete the rows with missing values. Record it.', 'Compare the number of rows and the average energy.', 'Try filling before removing impossible values. What changes?'],
    conclusionHint: 'Which fault changed the average the most? Would you fill or delete here, and why?',
    pre: [
      { q: 'Which value is the median of 3, 5 and 100?', o: ['5', '36', '100', '3'], a: 0, why: 'The median is the middle value after sorting.' },
      { q: 'What does a historian store in a plant?', o: ['Process values over time', 'Only the names of operators', 'The program of the PLC', 'Spare parts for machines'], a: 0, why: 'It is a database for time-stamped plant data.' },
      { q: 'A computer compares "Mill" and "mill". What is the result?', o: ['They are different', 'They are the same', 'It asks the user', 'It corrects the spelling'], a: 0, why: 'Capital and small letters are different characters.' }],
    quiz: [
      { q: 'Why is the median often used to fill missing values?', o: ['Extreme values hardly change it', 'It is always equal to the mean', 'It makes the file smaller', 'It adds new measured data'], a: 0, why: 'One value of 1450 moves the mean a lot, but not the median.' },
      { q: 'One reading is 1450 kWh, all others are near 140. What do you do first?', o: ['Ask the operator what happened', 'Delete the whole file at once', 'Change it to 145 without a note', 'Multiply the others by ten'], a: 0, why: 'It may be a typing error or a real event. Find out and record it.' },
      { q: 'Why should impossible values be removed before filling gaps?', o: ['They would influence the filled values', 'They make the file load more slowly', 'They cannot be found after filling', 'They are always at the end of the file'], a: 0, why: 'The median or mean is calculated from the values that are still in the file.' },
      { q: 'What is the disadvantage of deleting rows with missing values?', o: ['Useful data is lost', 'The file becomes larger', 'The names are changed', 'The median becomes zero'], a: 0, why: 'The other values in these rows were correct.' },
      { q: 'A model is trained on wrong data. What is likely?', o: ['It gives wrong answers that look sure', 'It refuses to give any answers', 'It repairs the data by itself', 'It asks for better sensors'], a: 0, why: 'A model cannot know that its training data is wrong.' }],
    viva: [['What does "garbage in, garbage out" mean?', 'A model can only be as good as the data it was trained on.'], ['Why do time stamps matter in machine data?', 'Values from different systems must belong to the same moment before they can be combined.'], ['Name two causes of missing sensor values.', 'A broken cable or sensor, and a network or logging failure.'], ['Why keep the raw file?', 'So that every step can be checked, repeated or reversed.']]
  },
  {
    id: 'failure-prediction', no: 'AA-02', module: 'Machine data and prediction', sim: 'failure', icon: 'alert', title: 'Predictive Maintenance: Will It Fail?', level: 'Intermediate', minutes: 45, course: ['Module 4', [['module4/lesson-4.4.html', '4.4 Classification'], ['module4/lesson-4.5.html', '4.5 Is Your Model Lying to You?']]],
    summary: 'Train a failure model on 2,000 readings and choose the alarm limit that costs least.',
    objective: 'To train a classifier that predicts machine failure and to choose its alarm limit by cost.',
    outcomes: ['Explain why accuracy misleads when failures are rare', 'Read precision and recall in maintenance terms', 'Use class weights for rare events', 'Choose an alarm limit from the cost of errors'],
    apparatus: ['Course file machine_failure.csv: 2,000 readings, 96 failures (simulated)', 'Logistic regression trainer', 'Cost calculator'],
    theory: `## Four ways to maintain a machine
- Run to failure: repair when it breaks.
- Preventive: service at fixed intervals.
- Condition-based: service when a measured value crosses a limit.
- Predictive: a model combines several values and estimates the risk of failure.

## The accuracy trap
In this file 95 of 100 readings are normal. A "model" that always says OK is right about 95% of the time, and finds no failure at all. Accuracy is therefore a poor measure for rare events.

- Recall: of all real failures, how many did we find?
- Precision: of all alarms, how many were right?

## Alarm limit
The model gives a probability. You decide from which probability on an alarm is raised. A low limit finds more failures but causes more unnecessary checks. A high limit does the opposite. There is no limit that is best for everybody.

## Decide by cost
Total cost = missed failures × cost of a breakdown + alarms × cost of a check

If a breakdown costs 30 times more than a check, many unnecessary checks are still worth it.

## Class weight
With equal weight the model hardly cares about the few failures. If failures count 10 times, the model takes them more seriously. The probabilities then become higher and are no longer real frequencies, so the limit must be chosen again.`,
    standards: ['ISO 17359, condition monitoring: general guidelines', 'ISO 13381-1, prognostics', 'ISO/IEC 23053, framework for AI systems using machine learning'],
    safety: ['A prediction of "OK" never replaces a safety inspection required by law.', 'Lock out the machine before a check, also when the alarm came from an AI.'],
    job: 'The plant manager asks: "Is this model worth using?" Answer with recall, unnecessary checks and total cost, not with accuracy.',
    steps: ['Train the model with all five values and equal weight. Record it at a limit of 50%.', 'Compare its accuracy with "always say OK".', 'Move the alarm limit until the cost is lowest. Record it.', 'Set the weight to 10×, train again and find the new best limit. Record it.', 'Use only Vibration, then only Speed. Which sensor carries the information?', 'Double the cost of a missed failure. How does the best limit move?'],
    conclusionHint: 'Which model and limit do you recommend? What does it cost, and how many failures does it still miss?',
    pre: [
      { q: 'A model predicts "fail" or "OK". What type of task is this?', o: ['Classification', 'Regression', 'Clustering', 'Data cleaning'], a: 0, why: 'The answer is a category.' },
      { q: 'What is a missed failure called in a confusion matrix?', o: ['False negative', 'False positive', 'True negative', 'True positive'], a: 0, why: 'The model said "no failure", and that was false.' },
      { q: '10 machines fail and the model finds 8. What is the recall?', o: ['80%', '8%', '20%', '100%'], a: 0, why: '8 ÷ 10.' }],
    quiz: [
      { q: '1% of the parts are defective. A model always says "good". What is its accuracy?', o: ['99%', '1%', '50%', '0%'], a: 0, why: 'It is right for all good parts and useless for finding defects.' },
      { q: 'You lower the alarm limit from 50% to 20%. What happens?', o: ['More failures found, more unnecessary checks', 'Fewer failures found, more unnecessary checks', 'More failures found, fewer unnecessary checks', 'Fewer failures found, fewer unnecessary checks'], a: 0, why: 'More readings are above a lower limit, both right and wrong ones.' },
      { q: '40 alarms were raised and 10 machines really had a fault. What is the precision?', o: ['25%', '40%', '10%', '75%'], a: 0, why: '10 ÷ 40.' },
      { q: 'A breakdown costs ₹60,000, a check ₹2,000. What is sensible?', o: ['Accept several unnecessary checks for each failure found', 'Allow no unnecessary checks at all in any case', 'Raise the alarm limit as high as possible', 'Ignore the costs and maximise the accuracy'], a: 0, why: 'One avoided breakdown pays for 30 checks.' },
      { q: 'Why must the test readings not be used for training?', o: ['The score would look better than it is', 'The training would take much longer', 'The file would become too large', 'The sensors would lose accuracy'], a: 0, why: 'The model could simply remember them.' }],
    viva: [['What is the difference between preventive and predictive maintenance?', 'Preventive follows a calendar or running hours. Predictive follows the estimated condition of the machine.'], ['What is an imbalanced dataset?', 'One class is much rarer than the other, such as failures among normal readings.'], ['Why can a good model become worse after a year?', 'Machines, products or sensors change, so new data no longer looks like the training data. This is called drift.'], ['Who should decide the alarm limit?', 'Maintenance and production together, because it depends on cost and risk and not only on mathematics.']]
  },
  {
    id: 'vibration-diagnosis', no: 'AA-03', module: 'Machine data and prediction', sim: 'vibration', icon: 'wave', title: 'Vibration Analysis with AI', level: 'Advanced', minutes: 50, course: ['Modules 4 and 5', [['module4/lesson-4.4.html', '4.4 Classification'], ['module5/lesson-5.3.html', '5.3 Your First Neural Network']]],
    summary: 'Read a vibration spectrum, train an AI to name the fault, then compete with it.',
    objective: 'To recognise typical machine faults in a vibration spectrum and to train a classifier that does the same.',
    outcomes: ['Explain what a spectrum shows', 'Link imbalance, misalignment, looseness and bearing damage to their patterns', 'Choose features that help an AI', 'Compare your diagnosis with the AI'],
    apparatus: ['Simulated motor with vibration sensor and 6205 bearing', 'Spectrum and envelope analyser', 'Training set of 250 recordings with 5 conditions'],
    theory: `## From signal to spectrum
A vibration sensor gives a complicated curve. The Fourier transform (FFT) splits it into frequencies. Each machine fault prefers its own frequency.

Shaft frequency = speed ÷ 60. At 1500 rpm it is 25 Hz, written as 1×.

## Typical patterns
- Imbalance: a high peak at 1×.
- Misalignment: a high peak at 2×, often with 1×.
- Looseness: many peaks at 1×, 2×, 3×, 4× and so on.
- Damage to a bearing: small repeated impacts. They are hard to see in the normal spectrum.

## Envelope spectrum
Each time a ball rolls over a damaged spot, the machine rings like a small bell. The envelope shows how often this happens. For the outer ring of a 6205 bearing it is 3.585 times per turn, so 89.6 Hz at 1500 rpm. This number comes from the geometry of the bearing.

## Features for an AI
A recording has thousands of values. We calculate a few useful numbers, called features:
- RMS: how strong the vibration is in total
- Crest factor and kurtosis: how sharp the impacts are
- Peaks at 1× and 2×, the average of 4× to 6×, and the envelope peak at the bearing frequency

Good features come from engineering knowledge. With the right ones, even a simple model works well. With only RMS, the AI knows that something is wrong, but often not what.`,
    standards: ['ISO 20816 series, evaluation of machine vibration', 'ISO 13373 series, vibration condition monitoring', 'ISO 18436-2, qualification of vibration analysts'],
    safety: ['Fix sensors and cables so that they cannot touch rotating parts.', 'Never reach over a coupling guard to place a sensor.'],
    job: 'You are on call. Three machines vibrate. Name the fault of each one, so that the team brings the right spare part.',
    steps: ['Look at all five conditions at severity 1. Sketch the pattern of each.', 'Change the shaft speed. Which markers move?', 'Train the AI with RMS, crest factor and kurtosis. Record the accuracy.', 'Add the four frequency features and train again. Record it.', 'Press Unknown machine. Decide first, then compare with the AI. Record it.', 'Repeat with at least two more machines.'],
    conclusionHint: 'Which features helped the AI most? Where were you better than the AI, or worse?',
    pre: [
      { q: 'A shaft turns at 3000 rpm. What is its frequency?', o: ['50 Hz', '3000 Hz', '25 Hz', '500 Hz'], a: 0, why: '3000 ÷ 60 = 50.' },
      { q: 'What does an FFT do?', o: ['Splits a signal into its frequencies', 'Makes a signal louder', 'Removes all noise from a signal', 'Measures the temperature'], a: 0, why: 'The result is the spectrum.' },
      { q: 'What is a feature in machine learning?', o: ['A measured or calculated input value', 'The final answer of the model', 'A fault in the program', 'A type of computer chip'], a: 0, why: 'For example the peak at shaft speed.' }],
    quiz: [
      { q: 'A spectrum shows one high peak at 1×. What is the first suspect?', o: ['Imbalance', 'Bearing damage', 'Looseness', 'A loose sensor cable'], a: 0, why: 'A heavy spot pulls outward once per turn.' },
      { q: 'Why is the envelope spectrum used for bearings?', o: ['It shows how often small impacts repeat', 'It shows the temperature of the bearing', 'It removes the need for a sensor', 'It measures the speed of the shaft'], a: 0, why: 'The impacts are weak and hidden in the normal spectrum.' },
      { q: 'The AI gets 85% with RMS only and about 100% with all features. What does this show?', o: ['Good features matter more than a complicated model', 'More data is always worse for training', 'RMS is calculated in a wrong way', 'The test set was used for training'], a: 0, why: 'The algorithm stayed the same. Only the inputs improved.' },
      { q: 'The motor speed changes from 1500 to 1200 rpm. Where does the 1× peak go?', o: ['From 25 Hz to 20 Hz', 'From 25 Hz to 30 Hz', 'It stays at 25 Hz', 'It disappears'], a: 0, why: '1200 ÷ 60 = 20 Hz.' },
      { q: 'The model was trained on small motors and is used on a large gearbox. What is the risk?', o: ['The patterns differ, so results are not reliable', 'The model becomes slower but stays correct', 'The gearbox starts to vibrate more', 'There is no risk if accuracy was high'], a: 0, why: 'A model is valid only for machines like those in its training data.' }],
    viva: [['What does kurtosis tell you?', 'How strongly single sharp impacts stand out. It rises in the early stage of bearing damage.'], ['Why measure at a constant load and speed?', 'Vibration changes with load and speed, so readings are comparable only under similar conditions.'], ['What is BPFO?', 'Ball pass frequency of the outer race: how often balls pass a point on the outer ring.'], ['What should follow a diagnosis?', 'A confirmed inspection, the repair, and a new measurement to prove that the fault has gone.']]
  },
  {
    id: 'anomaly-detection', no: 'AA-04', module: 'Machine data and prediction', sim: 'anomaly', icon: 'pulse', title: 'Anomaly Detection with an Autoencoder', level: 'Advanced', minutes: 45, course: ['Modules 4 and 5', [['module4/lesson-4.6.html', '4.6 Finding Weird Stuff'], ['module5/lesson-5.2.html', '5.2 How a Network Learns']]],
    summary: 'Train a network on healthy data only and catch faults before the fixed alarm does.',
    objective: 'To detect unknown faults with a network that has learnt only normal operation, and to compare it with fixed alarm limits.',
    outcomes: ['Explain learning without fault examples', 'Describe how an autoencoder works', 'Set an alarm limit from normal data', 'Judge detection time against false alarms'],
    apparatus: ['Simulated motor with load, current, temperature and vibration sensors', 'Autoencoder with 4-6-1-6-4 neurons', 'Fixed alarm limits for comparison'],
    theory: `## The problem with fixed limits
A motor at 100% load may reach 66 °C. This is normal. At 30% load, 66 °C is a clear sign of a fault. A fixed limit of 74 °C does not notice it, because it looks at one value and ignores the load.

## Learning what is normal
Often we have a lot of healthy data and almost no fault data. An autoencoder needs only the healthy data. It has a narrow middle:
- Four sensor values go in.
- They are squeezed through a single neuron.
- Four values come out, which should equal the input.

To manage this, the network must learn how the values belong together. In a healthy motor, load, current, temperature and vibration rise together.

## The reconstruction error
error = average of (input − output)²

A normal reading is copied well, so the error is small. When the values no longer fit together, the error rises. This works for faults that nobody has seen before.

## The alarm limit
We measure the error on normal readings that were not used in training. If the limit lies above 99% of them, about 1 in 100 normal readings is still higher. Here an alarm needs three high readings in a row, which removes most false alarms.

An anomaly alarm says that something is unusual. It does not say what is wrong.`,
    standards: ['ISO 17359, condition monitoring: general guidelines', 'ISO 13379-1, data interpretation and diagnostics', 'ANSI/ISA-18.2 and IEC 62682, alarm management'],
    safety: ['Keep the fixed safety trips. The AI is an additional early warning and not a replacement.', 'Train only on data from a machine that was really healthy.'],
    job: 'A pump motor burnt out twice and the temperature alarm came too late. Show how much earlier an AI would have warned, and how often it would have been wrong.',
    steps: ['Run with No fault. Check that there are no false alarms.', 'Choose the blocked cooling fan. Compare the AI with the fixed limit. Record it.', 'Repeat with bearing wear and with the stuck current sensor. Record both.', 'Read the table: which single value was above its limit when the AI raised the alarm?', 'Train with only 20 readings, then with 1 epoch. What changes?', 'Lower the alarm limit to 80%. Record what happens.'],
    conclusionHint: 'How much earlier did the AI find each fault? What is the price of a very low alarm limit?',
    pre: [
      { q: 'Why do we often have few examples of faults?', o: ['Machines are healthy most of the time', 'Faults are not allowed to be stored', 'Sensors switch off during faults', 'Faults always look the same'], a: 0, why: 'This is good for the plant but hard for supervised learning.' },
      { q: 'Learning without labels is called what?', o: ['Unsupervised learning', 'Supervised learning', 'Prompt engineering', 'Regression testing'], a: 0, why: 'No correct answers are given.' },
      { q: 'What does a neural network change during training?', o: ['Its weights', 'Its sensor values', 'The machine speed', 'The alarm sound'], a: 0, why: 'Weights are adjusted to reduce the error.' }],
    quiz: [
      { q: 'What data does the autoencoder need for training?', o: ['Data from normal operation', 'Many examples of every fault', 'Only data from broken machines', 'The wiring diagram of the motor'], a: 0, why: 'It learns what normal looks like.' },
      { q: 'Temperature is 60 °C at 30% load. No limit is exceeded, but the error is high. Why?', o: ['The values do not fit together', 'The temperature limit is wrong', 'The network was not trained', 'The sensor is switched off'], a: 0, why: 'At low load the motor should be cooler.' },
      { q: 'What does an anomaly alarm not tell you?', o: ['The cause of the fault', 'That something is unusual', 'When the change happened', 'How large the error is'], a: 0, why: 'A person still has to find the cause.' },
      { q: 'The limit is set so that 95% of normal readings lie below it. How many normal readings are above it?', o: ['About 1 in 20', 'About 1 in 100', 'None of them', 'About half'], a: 0, why: '5% of the normal readings.' },
      { q: 'The training data secretly contains a faulty week. What is the result?', o: ['The network accepts this fault as normal', 'The network finds the fault much earlier', 'The network deletes the faulty week', 'The training stops with an error'], a: 0, why: 'It learns everything it sees as normal.' }],
    viva: [['Why does the network have a narrow middle?', 'It forces the network to learn the relationship between the values and not just to copy them.'], ['Why wait for three high readings?', 'A single high reading may be noise. Three in a row are much less likely by chance.'], ['When must the network be trained again?', 'After a repair, a new product or a change of sensors, because normal operation has changed.'], ['What is the difference between a fault and an anomaly?', 'An anomaly is anything unusual. It may be a fault, or just a new way of running the machine.']]
  },
  {
    id: 'energy-forecast', no: 'AA-05', module: 'Machine data and prediction', sim: 'forecast', icon: 'bolt', title: 'Energy Demand Forecasting', level: 'Intermediate', minutes: 40, course: ['Module 4', [['module4/lesson-4.3.html', '4.3 Regression'], ['module10/capstone.html', 'Capstone project ideas']]],
    summary: 'Forecast real electricity demand and prove that the model beats a simple rule.',
    objective: 'To forecast electricity demand from earlier values and to compare the model with a simple rule.',
    outcomes: ['Turn a time series into inputs and outputs', 'Split time data correctly', 'Calculate and explain the average percentage error', 'Test a model against a simple rule'],
    apparatus: ['Course file electricity_demand.csv: real half-hourly demand in England and Wales, June to August 2000', 'Linear regression trainer', 'Error comparison'],
    theory: `## Why plants forecast energy
Energy is bought in advance, and many tariffs charge for the highest peak of the month. A good forecast helps to shift heavy loads, start compressors at the right time and avoid penalty charges.

## From a curve to a table
A model needs inputs and an answer. For each moment we take earlier values as inputs:
- the latest known value
- the value one day earlier
- the value one week earlier
- the latest change: rising or falling

Such inputs are called lag features. One week is useful because demand on a Sunday differs from a Monday.

## Never look into the future
For a forecast one day ahead, you may use only values that are known one day before. If later values slip in, the test looks excellent and the real use fails. This mistake is called leakage.

For the same reason time data is split by date: older weeks for training, newer weeks for testing. A random split would mix past and future.

## Measuring the error
error = average of |forecast − real| ÷ real × 100%

This is called MAPE. A number alone says little. Always compare it with a simple rule such as "tomorrow will be like today". If the model does not beat it, do not use the model.`,
    standards: ['ISO 50001, energy management systems', 'ISO/IEC 23053, framework for AI systems using machine learning'],
    safety: ['Do not switch off critical loads such as cooling, ventilation or fire pumps because of a forecast.', 'Agree on a fallback for days when the forecast is wrong.'],
    job: 'The purchasing team needs tomorrow\'s demand today. Deliver a one-day-ahead forecast and state its average error on weeks the model has never seen.',
    steps: ['Forecast the next half hour with the latest value only. Record the error.', 'Add the other inputs one at a time. Which one helps most? Record the best.', 'Change to one day ahead. Record the error with one input and with all.', 'Look at Saturday and Sunday in the chart. Where does the simple rule fail?', 'Reduce the training data to one week. What happens to the error?', 'Write down which inputs you would use in practice.'],
    conclusionHint: 'How much better than the simple rule is your best model? Why is one day ahead harder than half an hour?',
    pre: [
      { q: 'A model predicts demand in megawatts. What type of task is this?', o: ['Regression', 'Classification', 'Clustering', 'Object detection'], a: 0, why: 'The answer is a number.' },
      { q: 'What is a time series?', o: ['Values recorded one after another in time', 'A list of clock types', 'A sorted table of names', 'A series of machine parts'], a: 0, why: 'For example demand every half hour.' },
      { q: 'Forecast 110, real value 100. What is the percentage error?', o: ['10%', '110%', '1%', '90%'], a: 0, why: '10 ÷ 100.' }],
    quiz: [
      { q: 'Which input helps the model to handle weekends?', o: ['The value one week earlier', 'The value half an hour earlier', 'The name of the power station', 'The number of the row'], a: 0, why: 'Last Sunday is similar to this Sunday.' },
      { q: 'How should time data be split into training and test?', o: ['Older data for training, newer for testing', 'At random, like any other data', 'Newer data for training, older for testing', 'All data for both training and testing'], a: 0, why: 'In real use the model always predicts the future from the past.' },
      { q: 'A one-day-ahead model uses the value from one hour ago. What is wrong?', o: ['This value is not known yet at forecast time', 'The value is too small for the model', 'One hour is not a round number', 'The model would become too slow'], a: 0, why: 'This is leakage. The test result would be false.' },
      { q: 'Your model has an error of 5% and the simple rule 4%. What do you do?', o: ['Use the simple rule until the model is better', 'Use the model, because it is AI', 'Report only the 5% and nothing else', 'Test the model on its training data'], a: 0, why: 'A model must earn its place.' },
      { q: 'This lab uses data from summer 2000. Can the trained model be used today?', o: ['No, demand patterns have changed', 'Yes, electricity never changes', 'Yes, if the error was below 5%', 'Only at night and on Sundays'], a: 0, why: 'A model must be trained on data like that of its later use.' }],
    viva: [['What is a baseline?', 'A simple method that a model must beat, such as "same as yesterday".'], ['What is leakage?', 'Information that would not be available in real use has slipped into the training or test.'], ['Which other inputs could improve the forecast?', 'Weather forecast, holidays and the production plan.'], ['Why is a peak in demand expensive?', 'Many tariffs charge for the highest demand of the month, not only for the energy used.']]
  },
  {
    id: 'visual-inspection', no: 'AA-06', module: 'Vision and edge AI', sim: 'inspection', icon: 'eye', title: 'Visual Inspection with a CNN', level: 'Intermediate', minutes: 45, course: ['Modules 5 and 7', [['module5/lesson-5.4.html', '5.4 CNNs: How AI Sees'], ['module7/lesson-7.2.html', '7.2 Build a Great Image Dataset']]],
    summary: 'Train a real network to find scratches and holes, then change the factory light.',
    objective: 'To train a convolutional neural network for surface inspection and to study the effect of training images on its reliability.',
    outcomes: ['Explain the parts of a CNN', 'Judge a model on new images', 'Show how a change in lighting breaks a model', 'Plan a set of training images'],
    apparatus: ['Generator for plate images: good, scratch, hole', 'CNN trainer (TensorFlow.js) on your own device', 'Drawing pad for test defects'],
    theory: `## Why cameras inspect
People get tired and judge differently. A camera with AI judges every part in the same way. But it knows only what it has seen in training.

## Inside the network
- Convolution: small filters slide over the image. They learn to react to edges, lines and dark spots.
- Pooling: keeps the strongest reactions and makes the image smaller.
- Dense layers: combine the reactions into a decision.
- Softmax: gives a probability for good, scratch and hole. They add up to 100%.

The filters are not written by hand. The network finds them during training.

## How many images?
With few images the network remembers single pictures and does not learn the pattern. Accuracy on training images is then high, and on new images low. More images, and more different ones, help.

## The light has changed
A new lamp, dirt on the lens or sunlight through a gate changes every image. If the training images never showed this, accuracy can fall sharply. The model gives no warning.

What helps:
- a fixed lamp and a cover around the camera
- training images from all shifts, products and light conditions
- a reference part that is tested at the start of each shift

## About these images
The plate images are 28 × 28 pixels and are made by a program. Real inspection uses larger photos and often a pre-trained network, as you saw in lesson 5.5.`,
    standards: ['ISO/IEC 23053, framework for AI systems using machine learning', 'ISO 9001, control of inspection and nonconforming output', 'VDI/VDE/VDMA 2632, machine vision projects'],
    safety: ['Inspection lamps can dazzle. Laser light sources need their own protection.', 'For parts that affect safety, such as brakes, an AI check needs formal validation and a second method.'],
    job: 'An inspection camera worked for months. Since the new hall lamps were fitted, it lets scratched plates pass. Find the reason and prove your solution.',
    steps: ['Look at the example images in both kinds of light.', 'Train with 20 images per class and normal light. Record the result.', 'Train with 60 or 150 images per class. Record it.', 'Compare normal and changed light. How large is the drop?', 'Choose Normal and changed for the training images and train again. Record it.', 'Draw your own scratch on a good plate. From which strength does the AI see it?'],
    conclusionHint: 'What improved the result more: more images or better chosen images? What would you tell the customer?',
    pre: [
      { q: 'What does CNN stand for?', o: ['Convolutional neural network', 'Computer news network', 'Central numeric node', 'Controlled noise number'], a: 0, why: 'It is the standard type of network for images.' },
      { q: 'What is a pixel in a grey image?', o: ['One number for brightness', 'A small camera lens', 'A type of paint defect', 'The name of the image'], a: 0, why: 'The network sees only a grid of numbers.' },
      { q: 'Why do we test with new images?', o: ['To see if the network has learnt the pattern', 'To make the training faster', 'To save storage space', 'To repair bad images'], a: 0, why: 'Old images could simply be remembered.' }],
    quiz: [
      { q: 'Accuracy is 99% on training images and 75% on new images. What is this called?', o: ['Overfitting', 'Pooling', 'Quantisation', 'Convolution'], a: 0, why: 'The network has remembered single images.' },
      { q: 'After new lamps are fitted, many defects are missed. What is the best solution?', o: ['Train again with images in the new light', 'Train again with the same old images', 'Raise the speed of the conveyor', 'Print the images in colour'], a: 0, why: 'The network must see the new conditions.' },
      { q: 'What do the filters of a CNN detect in the first layer?', o: ['Simple patterns such as edges', 'The name of the product', 'The price of the part', 'The date of the photo'], a: 0, why: 'Later layers combine them into larger shapes.' },
      { q: 'All training images of "hole" were taken in the evening. What can go wrong?', o: ['The network learns the evening light, not the hole', 'The network can work only in the morning', 'The holes become larger in the images', 'The training needs more electricity'], a: 0, why: 'It uses any difference that separates the classes.' },
      { q: 'Which is worse in the inspection of brake parts?', o: ['A defective part is passed', 'A good part is checked again', 'The image is in grey', 'The network needs 20 ms'], a: 0, why: 'The limit must be chosen so that this almost never happens.' }],
    viva: [['What is data augmentation?', 'New training images are made by turning, moving or brightening existing ones.'], ['What is transfer learning?', 'A network trained on many general images is adapted to a new task with few images.'], ['Why is a constant light source better than a cleverer model?', 'It removes the variation at its source. It is cheaper and more reliable.'], ['How do you notice that the model is getting worse in production?', 'Test reference parts every shift and compare samples with a human inspection.']]
  },
  {
    id: 'ai-plc-station', no: 'AA-07', module: 'Vision and edge AI', sim: 'station', icon: 'camera', title: 'Connect AI Vision to a PLC', level: 'Advanced', minutes: 60, course: ['Module 7', [['module7/lesson-7.3.html', '7.3 Judging Vision Models'], ['module7/lesson-7.4.html', '7.4 Edge AI']]],
    summary: 'Write the ladder logic that acts on AI results, also when the AI is unsure or silent.',
    objective: 'To program a PLC that uses the result of an AI camera safely, with a review lane and a watchdog.',
    outcomes: ['Exchange signals between a PLC and an AI computer', 'Use the confidence of the AI in the program', 'Program a watchdog for a missing answer', 'Let the PLC stay in control of the machine'],
    apparatus: ['Simulated PLC with ladder editor', 'Conveyor with camera, reject pusher and review pusher', 'Trained inspection network (AA-06)', 'Switch to take the AI computer offline'],
    theory: `## Who decides what?
The AI judges the picture. The PLC controls the machine. The AI gives only three signals:
- AIDone: a result is ready
- AIBad: the part is defective
- AISure: the confidence is above the chosen limit

The PLC decides what to do with them. It is fast, predictable and can be checked rung by rung.

## Three ways for a part
- Sure and defective: reject pusher
- Not sure, or no result: manual review by a person
- Sure and good: to the customer

An unsure answer must never be treated as "good".

## The watchdog
The AI computer can crash, or the network can fail. The PLC then waits for ever unless we limit the time:
- When a part arrives, set a memory bit "waiting".
- When the result arrives, reset it.
- If the bit stays on for 1 s, stop the conveyor and raise an alarm.

## After the alarm
The operator presses reset and starts again. The part under the camera has not been checked. It must go to manual review and not to the customer.

## Choosing the confidence limit
A high limit sends many good parts to review. A low limit lets wrong decisions pass. This is the same trade-off as the alarm limit in AA-02.`,
    standards: ['IEC 61131-3:2025, PLC programming languages', 'ISO/IEC TR 5469:2024, functional safety and AI systems', 'IEC 62443, security for industrial automation'],
    safety: ['An AI result must never be the only thing that protects a person. Guards and emergency stop stay hard-wired or safety-rated.', 'Pushers move without warning. Keep hands off the conveyor.'],
    job: 'The camera supplier delivered the AI and left. Your task is the PLC side: no unchecked part may ever reach the customer, even when the AI computer is switched off.',
    steps: ['Start the conveyor. Watch the picture, the AI result and the confidence.', 'Run the acceptance tests. Read which requirements fail.', 'Add AIDone and AISure to the reject rung.', 'Add a pulse timer and a coil for the review pusher: no result, or not sure.', 'Build the watchdog: set M1 with a rising edge of PartEye, reset it with AIDone or Reset, and use a TON of 1 s.', 'Add the Alarm rung with seal-in and reset. Stop the belt with it.', 'Run the tests. Then switch the AI computer offline and watch.', 'Change the confidence limit and compare the review lane. Record it.'],
    conclusionHint: 'What does your program do when the AI is unsure, and when it is silent? Why does the PLC keep control?',
    pre: [
      { q: 'What does a confidence of 55% mean?', o: ['The AI is not sure about its answer', 'The part is 55% defective', 'The camera has 55% of its power', 'The conveyor runs at 55% speed'], a: 0, why: 'It is the score of the most likely class.' },
      { q: 'What does a TON timer do?', o: ['Turns on after its input was on for a set time', 'Turns off after its input was on for a set time', 'Counts the parts on the conveyor', 'Measures the weight of a part'], a: 0, why: 'It is the on-delay timer.' },
      { q: 'What does a seal-in contact do?', o: ['Keeps an output on after the button is released', 'Seals the control panel against dust', 'Stops the motor in an emergency', 'Connects the camera to the network'], a: 0, why: 'A contact of the output is parallel to the start signal.' }],
    quiz: [
      { q: 'The AI is not sure about a part. Where should it go?', o: ['To manual review', 'To the customer', 'Back to the supplier', 'Nowhere, the line stops for ever'], a: 0, why: 'A person decides when the AI cannot.' },
      { q: 'What is the task of the watchdog?', o: ['To react when the AI does not answer in time', 'To improve the accuracy of the network', 'To count the good parts of a shift', 'To clean the lens of the camera'], a: 0, why: 'Without it the PLC would let unchecked parts pass or wait for ever.' },
      { q: 'Why does the PLC control the pushers and not the AI?', o: ['Its reaction is predictable and can be tested', 'It has a better camera than the AI', 'It can learn from its own mistakes', 'It needs no electric power supply'], a: 0, why: 'The logic can be checked rung by rung.' },
      { q: 'After an AI fault the operator resets the alarm. What about the part under the camera?', o: ['It has not been checked, so it goes to review', 'It is surely good, so it goes to the customer', 'It is surely bad, so it is scrapped', 'It is counted twice by the camera'], a: 0, why: 'No result exists for this part.' },
      { q: 'You raise the confidence limit from 80% to 98%. What happens?', o: ['More parts go to manual review', 'Fewer parts go to manual review', 'The conveyor runs faster', 'The network is trained again'], a: 0, why: 'Fewer answers are above the higher limit.' }],
    viva: [['What is a handshake between two systems?', 'Each side signals that it has sent or received something, such as Trigger and AIDone.'], ['Why is the old result cleared when a new part arrives?', 'Otherwise the decision for the last part could be used for the new one.'], ['Which networks connect a PLC and an AI computer?', 'For example PROFINET, EtherNet/IP, Modbus TCP or OPC UA, and simple digital signals.'], ['What is fail-safe behaviour here?', 'If the AI fails, the line stops or parts go to review. They never pass unchecked.']]
  },
  {
    id: 'edge-ai', no: 'AA-08', module: 'Vision and edge AI', sim: 'edge', icon: 'chip', title: 'Edge AI: Small, Fast and On Site', level: 'Intermediate', minutes: 35, course: ['Module 7', [['module7/lesson-7.4.html', '7.4 Edge AI']]],
    summary: 'Shrink a trained model to one eighth of its size and check if it is fast enough.',
    objective: 'To reduce the size of a trained network by quantisation and to decide between edge and cloud for a machine with a time limit.',
    outcomes: ['Explain quantisation', 'Find the smallest format that is still accurate enough', 'Calculate the time available on a conveyor', 'Decide between edge and cloud with reasons'],
    apparatus: ['Trained inspection network with about 11,000 weights', 'Quantisation tool from 32 to 2 bits', 'Time budget calculator'],
    theory: `## Quantisation
A trained network is a list of numbers, called weights. Usually each uses 32 bits. With 8 bits a number can have only 256 different levels. The model becomes about four times smaller and can run on cheaper hardware.

Rounding adds small errors. A good network tolerates them, because its answer depends on many weights together. If there are too few levels, it loses what it has learnt. The only way to know is to test again.

## How much time is there?
Time limit = distance from camera to pusher ÷ belt speed

At 40 m/min, the belt moves 0.667 mm each millisecond. For a distance of 200 mm there are 300 ms. Picture, AI, PLC and pusher must all fit in.

## Average is not enough
A network connection may take 120 ms on average and sometimes 400 ms. A late result means a missed defect. For machine control the slow cases count, not the average.

## Edge or cloud?
- Edge: near the machine. Short and steady times, works without internet, images stay on site.
- Cloud: large models, easy updates, data from many sites together.
- Both: decide at the edge, train in the cloud.`,
    standards: ['IEC 62443, security for industrial automation', 'ISO/IEC 23053, framework for AI systems using machine learning'],
    safety: ['Protect edge devices against unauthorised access and updates.', 'Test every new model version on reference parts before it goes into the line.'],
    job: 'The customer wants to add AI inspection to an existing line. The control panel has room for one small device. State the model format, the size and whether the cloud is an option.',
    steps: ['Test the 32 bit version and record it as the reference.', 'Test 8, 6, 4, 3 and 2 bits. Record the smallest one you would accept.', 'Compare the size of your choice with 32 bit.', 'Set belt speed 40 m/min and distance 200 mm. Check the time limit by hand.', 'Raise the belt speed until the edge device is too late.', 'Change the network time. When would the cloud be acceptable?'],
    conclusionHint: 'Which format do you choose and why? Under which conditions would you use the cloud?',
    pre: [
      { q: 'How many different values can 8 bits store?', o: ['256', '8', '64', '1000'], a: 0, why: '2 multiplied by itself 8 times.' },
      { q: 'What does "edge" mean in edge AI?', o: ['Near the machine', 'At the border of a country', 'At the end of the training', 'On the edge of the image'], a: 0, why: 'The calculation takes place on site.' },
      { q: 'A belt runs at 60 m/min. How far does it move in one second?', o: ['1 m', '60 m', '6 m', '0.1 m'], a: 0, why: '60 m ÷ 60 s.' }],
    quiz: [
      { q: 'A model has 4 MB with 32 bit weights. About how large is it with 8 bits?', o: ['1 MB', '2 MB', '4 MB', '8 MB'], a: 0, why: 'A quarter of the bits for each weight.' },
      { q: 'What must you always do after quantisation?', o: ['Test the accuracy again', 'Delete the original model', 'Change the camera', 'Increase the belt speed'], a: 0, why: 'The loss depends on the model and cannot be guessed.' },
      { q: 'Camera to pusher is 300 mm and the belt runs at 1 m/s. What is the time limit?', o: ['300 ms', '30 ms', '3 s', '1 s'], a: 0, why: '0.3 m ÷ 1 m/s = 0.3 s.' },
      { q: 'The cloud answers in 100 ms on average, the limit is 200 ms. Why can this still fail?', o: ['Some answers take much longer than average', 'The average is always wrong', 'The cloud works only at night', 'The belt slows down by itself'], a: 0, why: 'Single late answers let defects through.' },
      { q: 'What is a good reason to use the cloud as well?', o: ['To train with data from many sites', 'To stop the belt in an emergency', 'To make the pusher stronger', 'To avoid testing the model'], a: 0, why: 'Training needs much computing power but has no hard time limit.' }],
    viva: [['What is latency?', 'The time from the picture to the usable result.'], ['Which edge devices do you know?', 'Microcontrollers such as ESP32 or STM32, Raspberry Pi, NVIDIA Jetson and industrial PCs.'], ['What happens to an edge system when the internet fails?', 'It keeps working, because the model is stored on site.'], ['Why do two models with equal accuracy react differently to quantisation?', 'Their weights are spread differently. A few very large weights make the steps for all others coarse.']]
  },
  {
    id: 'maintenance-assistant', no: 'AA-09', module: 'Generative AI in the plant', sim: 'assistant', icon: 'chat', title: 'Maintenance Assistant with Sources', level: 'Intermediate', minutes: 40, course: ['Module 6', [['module6/lesson-6.1.html', '6.1 How GenAI Works'], ['module6/lesson-6.4.html', '6.4 Limits and Responsible Use']]],
    summary: 'Build an assistant that answers from the manual, names its source and can say no.',
    objective: 'To set up an assistant that finds the right section of a maintenance manual, and to test how reliable it is.',
    outcomes: ['Explain retrieval before answering (RAG)', 'Check an answer against its source', 'Set a limit below which the assistant refuses', 'Test an assistant with a list of questions'],
    apparatus: ['Maintenance manual with 18 sections (written for this lab, fictional machines)', 'Word-based search engine', 'Test list with 10 questions', 'Optional: live AI through your server'],
    theory: `## Why not just ask a chatbot?
A general language model does not know your pump or your drive. It may still give a fluent answer. In maintenance, an invented torque or waiting time is dangerous.

## Search first, then answer
Retrieval-augmented generation (RAG) works in three steps:
- Search the manual for sections that fit the question.
- Give these sections to the language model together with the question.
- Let it answer only from them and name the section.

The reader can then check every statement.

## How the search works here
This lab uses TF-IDF. Rare words count more than common ones: "F0002" says much more than "drive". The match lies between 0 and 1.

The search looks for equal words. If the technician says "switched itself off" and the manual says "overtemperature", it finds little. Modern systems use embeddings, which compare meanings. They still make mistakes.

## Knowing when to say no
Some questions have no answer in the manual. The search always returns the best section, even when it does not fit. A lowest match makes the assistant refuse. If it is too low, it answers nonsense. If it is too high, it refuses good questions.

## Test like an engineer
Write a list of questions with known answers, also some without an answer. Repeat this test after each change.`,
    standards: ['ISO/IEC 42001, AI management system', 'IEC/IEEE 82079-1, preparation of information for use', 'ISO 12100, safety of machinery: risk assessment'],
    safety: ['Always open the named section before you work on a machine. The assistant is a search aid.', 'Follow lockout and tagout, even if an assistant does not mention it.', 'Do not enter confidential drawings or personal data into public AI services.'],
    job: 'Technicians want a chatbot for the manuals. Test the assistant with 10 questions and decide: may it be used on the night shift, and with which settings?',
    steps: ['Ask about fault F0002. Compare the answer with the section named.', 'Ask about the warranty of the compressor. Is the answer honest?', 'Run the 10 questions with 1 section and lowest match 0. Record it.', 'Raise the lowest match until both unanswerable questions are refused. Record it.', 'Read 3 sections instead of 1. Which failed question is now solved?', 'Find the question that still fails and explain why. Ask it again in other words.'],
    conclusionHint: 'Which settings do you recommend? Which type of question still fails, and what could be done?',
    pre: [
      { q: 'What is a hallucination of a language model?', o: ['A fluent answer that is not true', 'A very slow answer', 'An answer in another language', 'A picture made by AI'], a: 0, why: 'It sounds right, but it is invented.' },
      { q: 'Which word helps most to find the right section?', o: ['F0002', 'the', 'machine', 'is'], a: 0, why: 'It is rare and appears in only one section.' },
      { q: 'What should an assistant do when the manual has no answer?', o: ['Say that it cannot find it', 'Guess the most likely number', 'Repeat the question', 'Answer with a joke'], a: 0, why: 'A wrong instruction can injure someone.' }],
    quiz: [
      { q: 'What does RAG do before the language model answers?', o: ['It searches for fitting text sections', 'It trains the model from the beginning', 'It translates the whole manual', 'It switches off the machine'], a: 0, why: 'Retrieval comes first, then generation.' },
      { q: 'Why should the assistant name the section?', o: ['So that the technician can check the answer', 'So that the answer becomes longer', 'So that the search runs faster', 'So that the manual can be deleted'], a: 0, why: 'The source is the proof.' },
      { q: 'The lowest match is set to 0. What is the risk?', o: ['It also answers when nothing fits', 'It refuses every question', 'It can read only one section', 'It becomes much slower'], a: 0, why: 'The best section is used even if it is wrong.' },
      { q: 'The question says "got too hot", the manual says "overtemperature". What happens in a word search?', o: ['The section may not be found', 'The section is always found first', 'The manual is corrected', 'The search stops with an error'], a: 0, why: 'There are no common words. A search by meaning would help.' },
      { q: 'The assistant gives a waiting time for the drive. What do you do?', o: ['Read the section in the manual before opening it', 'Open the drive at once after that time', 'Ask the assistant the same question again', 'Halve the time to work faster'], a: 0, why: 'You are responsible for your safety, not the assistant.' }],
    viva: [['What is an embedding?', 'A list of numbers that describes the meaning of a text, so that similar texts lie close together.'], ['Why can RAG still give wrong answers?', 'The search may find the wrong section, or the model may misread the right one.'], ['Who must keep the manual up to date?', 'A named person. The assistant repeats old errors faithfully.'], ['What belongs on a test list?', 'Frequent questions, dangerous ones, questions in everyday words and some without an answer.']]
  },
  {
    id: 'ai-code-review', no: 'AA-10', module: 'Generative AI in the plant', sim: 'review', icon: 'review', title: 'Review PLC Code Written by AI', level: 'Advanced', minutes: 50, course: ['Module 6', [['module6/lesson-6.2.html', '6.2 Prompt Engineering'], ['module6/lesson-6.3.html', '6.3 GenAI as Your Engineering Sidekick']]],
    summary: 'Three programs look perfect. Find what the AI got wrong before the machine does.',
    objective: 'To review ladder programs from an AI assistant, find their faults with acceptance tests and correct them.',
    outcomes: ['Read a program against its requirement', 'Name typical mistakes of AI-written PLC code', 'Use acceptance tests as proof', 'Write a request that avoids the mistakes'],
    apparatus: ['Three ladder programs with typical AI mistakes (prepared for this lab)', 'PLC simulator with machine models', 'Acceptance tests', 'Ladder editor'],
    theory: `## AI as a fast beginner
AI assistants write PLC code in seconds. The code is tidy and has good comments. Even so, it may miss an interlock, use the wrong timer or forget a reset. The AI has never seen your machine.

Treat it like the work of a fast beginner: useful, but never put into operation without a review.

## Typical mistakes
- A requirement is missing, and nothing says so.
- Two rungs should be alike, but one lacks a contact.
- The wrong timer type: a pulse in place of an off-delay.
- A time or count does not suit the machine.
- A contact is read the wrong way because the wiring is NC.
- Comments describe what the code should do, not what it does.

## A good review
- List every requirement as a sentence that can be tested.
- Tick each one in the program.
- Compare similar rungs side by side.
- Test on a simulator, also with unusual actions: press both buttons, trip the overload in both directions.
- Only then test on the machine, with a second person.

## A better request
Say which inputs and outputs exist, how they are wired (NO or NC), the exact times, and what must never happen. Ask for a test list as well. This makes good code more likely, but it does not replace the review.`,
    standards: ['IEC 61131-3:2025, PLC programming languages', 'IEC 60204-1, electrical equipment of machines', 'ISO 13849-1, safety-related parts of control systems', 'IEC 62443, secure development'],
    safety: ['Never load AI-written code into a running machine.', 'Safety functions need qualified engineers and validated tools. Do not have them written by a general AI assistant.'],
    job: 'A colleague used an AI assistant for three machine programs and wants to go home. You sign the release. Find the faults first.',
    steps: ['Choose Motor starter. Read the request and the program. Write down the faults you suspect in My notes.', 'Run the acceptance tests. Did you find everything?', 'Correct the program until all tests pass. Record it.', 'Repeat with Fan and counter, and with Conveyor.', 'Compare the comments with the code. Where do they mislead?', 'Write an improved request for one of the programs in your conclusion.'],
    conclusionHint: 'Which faults did you miss while reading? Write a better request to the AI for one program.',
    pre: [
      { q: 'What is an interlock?', o: ['It prevents two outputs from being on together', 'It locks the door of the panel', 'It joins two networks', 'It stores the program'], a: 0, why: 'For example forward and reverse of a motor.' },
      { q: 'Which timer keeps an output on after the input has turned off?', o: ['TOF', 'TON', 'TP', 'CTU'], a: 0, why: 'TOF is the off-delay timer.' },
      { q: 'What proves that a program meets the requirement?', o: ['Tests that check every requirement', 'Good comments in the program', 'A short program', 'The name of the author'], a: 0, why: 'Comments and style prove nothing.' }],
    quiz: [
      { q: 'An AI-written program has perfect comments. What does this prove?', o: ['Nothing about its function', 'That it has been tested', 'That all interlocks exist', 'That it is safe to use'], a: 0, why: 'Comments show the intention, not the behaviour.' },
      { q: 'The forward rung has an overload contact and the reverse rung does not. How is this found quickly?', o: ['Compare similar rungs side by side', 'Count the letters in the comments', 'Restart the programming computer', 'Print the program in colour'], a: 0, why: 'Missing contacts stand out when alike rungs are compared.' },
      { q: 'A fan must run with the motor and 4 s longer. The AI used TP with 4 s. What happens?', o: ['The fan stops after 4 s while the motor still runs', 'The fan never starts at all', 'The fan runs for ever', 'The motor stops after 4 s'], a: 0, why: 'TP gives one pulse of fixed length. TOF is needed.' },
      { q: 'Which request is the best?', o: ['Inputs, wiring, times and forbidden states are listed', 'Write me a good program for a motor', 'Make a safe program as fast as you can', 'Use as many comments as possible'], a: 0, why: 'The AI cannot know what you do not say.' },
      { q: 'Who is responsible for AI-written code in a machine?', o: ['The engineer who releases it', 'The AI assistant', 'Nobody, as it was generated', 'The maker of the PLC'], a: 0, why: 'A tool cannot take responsibility.' }],
    viva: [['What is an acceptance test?', 'A test that shows, requirement by requirement, that the machine does what was agreed.'], ['Why test unusual actions?', 'Most faults hide in cases that nobody mentioned, such as pressing both start buttons.'], ['For which tasks is an AI assistant really useful here?', 'First drafts, explanations of old code, comments, test lists and translation between languages.'], ['Why must confidential programs not be pasted into public AI tools?', 'They may contain know-how or security details, and they leave the control of the company.']]
  },
  {
    id: 'learning-controller', no: 'AA-11', module: 'Smart control and capstone', sim: 'learning', icon: 'loop', title: 'A Controller That Learns, Behind a Guard', level: 'Advanced', minutes: 45, course: ['Modules 4 and 5', [['module4/lesson-4.1.html', '4.1 What Is Machine Learning?'], ['module5/lesson-5.2.html', '5.2 How a Network Learns']]],
    summary: 'Let an AI learn to cool a cold store cheaply, and keep it safe with PLC limits.',
    objective: 'To train a controller by reinforcement learning, compare it with a thermostat and show why a safety guard is needed.',
    outcomes: ['Explain state, action and reward', 'Compare a learnt controller with a conventional one', 'Show the effect of the penalty', 'Separate AI optimisation from safety limits'],
    apparatus: ['Simulated cold store, 2 to 8 °C, with a 20 kW compressor', 'Electricity tariff: ₹5, ₹8 and ₹12 per kWh', 'Q-learning trainer', 'Safety guard as in a PLC'],
    theory: `## Learning by trial
In reinforcement learning there is no table of correct answers. The controller tries an action, sees what happens and gets a reward.
- State: time of day and temperature
- Action: compressor on or off
- Reward: minus the energy cost, and a penalty when the temperature is outside 2 to 8 °C

Q-learning keeps a table with the expected future reward of each action in each state. At first it tries things at random. Later it uses what it has learnt.

## Why it can beat a thermostat
A thermostat knows only the temperature. It also cools between 17:00 and 22:00, when energy is most expensive. The learnt controller can use the store like a battery: cool deeper before, then switch off during the expensive hours.

## The reward decides
The AI does exactly what is rewarded, not what you meant. With a penalty of zero, the cheapest solution is never to cool. The food spoils, and the AI has done its job perfectly.

## The guard
During training the controller makes mistakes. On a real plant that is not acceptable. So the PLC has the last word:
- 7 °C and above: compressor on
- 3 °C and below: compressor off
- in between: the AI may choose

The AI saves money inside the limits. The limits themselves are simple, tested logic.

Always check where a saving comes from. This lab also shows the cost of the guard without any AI, so you can see what the learning itself adds.`,
    standards: ['ISO/IEC TR 5469:2024, functional safety and AI systems', 'IEC 61508, functional safety', 'ISO 50001, energy management systems'],
    safety: ['Never let a controller learn by trial on a real plant without limits that it cannot change.', 'Train in a simulation first, then run in parallel without acting, and only then take control.'],
    job: 'Management wants to cut the energy cost of the cold store. Show how much AI can save, and prove that the temperature stays within limits at all times.',
    steps: ['Look at the thermostat in the chart. When does it cool?', 'Train for 10 days with the guard on. Record it and compare it with the guard without AI.', 'Train for 1000 and for 20,000 days. Record the best result. How many years is that, and why is it possible only in a simulation?', 'Switch the guard off and train again. Compare the hours outside the limits. Record it.', 'Set the penalty to 0 with the guard off and 1000 days. Explain what the AI does.', 'Look at the temperature before 17:00. What has the AI discovered?'],
    conclusionHint: 'How much was saved? Why is the guard part of the PLC and not of the AI?',
    pre: [
      { q: 'What does a thermostat react to?', o: ['The temperature', 'The electricity price', 'The day of the week', 'The number of workers'], a: 0, why: 'It switches at fixed temperatures.' },
      { q: 'A 20 kW compressor runs for 2 hours at ₹8 per kWh. What does it cost?', o: ['₹320', '₹160', '₹40', '₹80'], a: 0, why: '20 × 2 × 8.' },
      { q: 'What tells the AI in reinforcement learning whether an action was good?', o: ['The reward', 'The label', 'The file name', 'The operator manual'], a: 0, why: 'It learns to collect as much reward as possible.' }],
    quiz: [
      { q: 'What does the learnt controller do before the expensive hours?', o: ['It cools the store more', 'It opens the door', 'It switches everything off', 'It raises the limit to 12 °C'], a: 0, why: 'The cold is stored for later.' },
      { q: 'The penalty is 0 and there is no guard. What does the AI learn?', o: ['Not to cool, because this costs nothing', 'To keep exactly 5 °C all day', 'To cool as much as possible', 'To ask the operator for help'], a: 0, why: 'It follows the reward, not your intention.' },
      { q: 'Why is the guard placed in the PLC?', o: ['It works even if the AI makes a mistake', 'It makes the training more random', 'It lowers the price of electricity', 'It replaces the temperature sensor'], a: 0, why: 'It is independent, simple and tested.' },
      { q: 'What is the safest order for a real plant?', o: ['Simulation, parallel run, then control with limits', 'Control at once, then simulation if needed', 'Parallel run without any temperature sensor', 'Training on the plant with random actions'], a: 0, why: 'Each step gives proof before the risk grows.' },
      { q: 'The tariff changes next year. What about the learnt controller?', o: ['It must be trained again', 'It stays the best solution', 'It changes the tariff back', 'It turns into a thermostat'], a: 0, why: 'It has learnt the old prices.' }],
    viva: [['What is exploration?', 'Trying actions that may not be the best so far, in order to find better ones.'], ['What is the difference between supervised and reinforcement learning?', 'Supervised learning gets correct answers. Reinforcement learning gets only a reward for what it did.'], ['What is reward hacking?', 'The AI finds a way to a high reward that nobody intended.'], ['Where else can this idea be used in a plant?', 'Compressed air, pumping into tanks, ventilation and battery charging, always inside fixed limits.']]
  },
  {
    id: 'smart-factory', no: 'AA-12', module: 'Smart control and capstone', sim: 'factory', icon: 'factory', title: 'Capstone: Run a Smart Factory', level: 'Advanced', minutes: 60, course: ['Module 10', [['module10/capstone.html', 'Capstone project'], ['module4/lesson-4.5.html', '4.5 Is Your Model Lying to You?']]],
    summary: 'Combine failure prediction and vision, set the limits and defend your result in rupees.',
    objective: 'To combine the AI systems of this lab in one factory and to find settings that improve profit, quality and availability together.',
    outcomes: ['Calculate and explain OEE', 'Choose AI limits by their effect on the whole plant', 'Compare AI fairly with a well-planned conventional method', 'Present a recommendation with its limits'],
    apparatus: ['Simulated factory with 5 machines, 24 hours a day', 'Failure model from AA-02 and inspection network from AA-06', 'Cost model for breakdown, service, scrap and customer complaints'],
    theory: `## OEE
OEE (overall equipment effectiveness) = availability × performance × quality
- Availability: share of the time in which the machines run
- Performance: speed compared with the planned speed
- Quality: share of good parts

90% × 95% × 98% gives an OEE of 84%.

## Limits work together
- A low failure limit prevents breakdowns, but causes many early services.
- A low reject limit stops all defects, but scraps good parts.
- A higher speed makes more parts, but wears the machines and spoils quality.

A setting that looks best for one department may be bad for the plant.

## Compare fairly
AI against "repair after failure" is an easy win. The honest question is: does it also beat a well-chosen fixed interval? Sometimes the difference is small. Then cost, training and upkeep of the AI decide.

## One result is not proof
Breakdowns contain chance. This simulation therefore runs 12 different months and shows the average. In a real plant you would start with one machine, measure for some months and only then extend it.

## A good recommendation
- What is proposed, in one sentence
- The benefit in rupees, and compared with what
- What was assumed
- What can go wrong, and who watches it`,
    standards: ['ISO 22400-2, key performance indicators for manufacturing', 'ISO 55001, asset management', 'ISO/IEC 42001, AI management system'],
    safety: ['A higher OEE never justifies skipping a safety check.', 'Tell the people who work at the machines what the AI does and what it does not do.'],
    job: 'You have five minutes with the board. Recommend a maintenance strategy, a reject limit and a line speed, and compare them with the present situation and with a good fixed interval.',
    steps: ['Run the factory with repair after failure, reject limit 50% and speed 100%. Record it as the reference.', 'Try fixed intervals. Find the best one and record it.', 'Use AI prediction. Try at least three limits and record the best.', 'Change the reject limit to 5% and to 95%. What does each error cost?', 'Change the line speed. Where is the best profit?', 'Record your final recommendation and write a five-sentence summary as conclusion.'],
    conclusionHint: 'Write your recommendation to the board: proposal, benefit in rupees, compared with what, assumptions and risks.',
    pre: [
      { q: 'What does OEE describe?', o: ['How well a machine is used', 'The electricity used by a plant', 'The number of employees', 'The size of an AI model'], a: 0, why: 'It combines availability, performance and quality.' },
      { q: 'What does a breakdown cost besides the repair?', o: ['Lost production', 'Nothing else', 'Only the electricity', 'Only the oil'], a: 0, why: 'The standstill is often the larger part.' },
      { q: 'Why compare a new method with the present one?', o: ['To show the real benefit', 'To make the report longer', 'To avoid using numbers', 'To slow down the project'], a: 0, why: 'A benefit exists only in comparison.' }],
    quiz: [
      { q: 'Availability 90%, performance 100%, quality 90%. What is the OEE?', o: ['81%', '90%', '93%', '100%'], a: 0, why: '0.9 × 1 × 0.9.' },
      { q: 'The reject limit is set to 1%. What happens?', o: ['Many good parts are scrapped', 'Many defects reach the customer', 'The machines run faster', 'The failure model improves'], a: 0, why: 'Even a slight suspicion leads to rejection.' },
      { q: 'AI earns 2% more than the best fixed interval. What do you do?', o: ['Compare the gain with the cost of running the AI', 'Report only the gain against repair after failure', 'Introduce it in all plants on the same day', 'Say that AI is always much better'], a: 0, why: 'A small gain may not cover sensors, training and upkeep.' },
      { q: 'Why does the simulation run 12 months and not one?', o: ['A single month contains too much chance', 'The computer needs more time', 'A year has better machines', 'The costs are lower in a year'], a: 0, why: 'The average is more reliable than one lucky or unlucky month.' },
      { q: 'What belongs in every AI recommendation?', o: ['Its assumptions and limits', 'As many technical terms as possible', 'Only the best single result', 'A promise that it never fails'], a: 0, why: 'The board must know under which conditions the result holds.' }],
    viva: [['How would you start in a real plant?', 'With one important machine, a clear goal, a reference measurement and the people who work there.'], ['What is a pilot project?', 'A small, limited trial that shows whether the benefit is real.'], ['Who looks after the models after the start?', 'A named owner who checks accuracy, new data and changes in the process.'], ['When would you advise against AI?', 'When a simple rule is as good, when data is missing, or when nobody can look after it.']]
  }
];
