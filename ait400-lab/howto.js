// "How to complete this step": instructions for every step of the six experiments.
// Shown open in the Guide, on request above the other modules, and all together at the end of the Guide.
// **words** are the names of buttons and fields exactly as they appear on the screen, or values to set.
const B = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const BUILD = (t, open) => `Open **Launcher**${open ? '' : ' and select **Open door** at the top'}. ${t} Then select **Close door** and **Reset**.`;
const PHOTO = 'Select **Take photo**. Compare the photo with **Camera reads** and **AI reads**, and correct any level that is wrong. Then select **Predict**.';
const BACK = 'Select **With grippers open** if every piece stayed in place, or **With grippers closed** after a fall. Then select **Save launch**.';
const FELL = 'After a fall, select **Collect pieces** at the top and build the tower again, as in the first instruction. If nothing fell, the tower is back at the start, so begin with **Take photo**.';
const NEXT = 'The step turns blue in the Guide. Select the blue **Next** button.';
const SPACE = n => ({ do: ['Open **Data**.', `Under **New workspace name**, type a name such as **B1-M1-G1-NC0${n}**. If you don't see this field, select **Manage workspaces**.`, 'Select **Create**.'], done: 'your new name appears at the top left of the Data page. Launches saved in the default workspace do not count.' });
const ASKS = (first, done = 'every line is marked "correct".') => ({ do: [first, 'Select **Check my answers**.', 'Change every line marked "try again" and check once more.'], done });
const TELL = (n, where) => ({ do: [`Answer the ${n} questions. You see at once if an answer is right, and you can choose again. ${where}`, 'In the box at the end, write your own answer in at least one full sentence (40 characters or more).', 'Click outside the box.'], done: 'every answer says "Correct" and your own sentence is long enough.' });
const HAND = { do: ['Type your **Name or group**.', 'Read the worksheet. It is filled in from your own launches and answers.', 'Select **Copy worksheet** and paste it into your lab record.', 'For the next group on this computer, select **Start the experiment again** two times. This erases all the work of this experiment, so copy the worksheet first.'], done: 'the message says that the worksheet is copied.' };

const HOW = {
  1: {
    parts: { do: ['In **Guide**, select a part in the list. The live picture shows where it is, and the list tells you what it does.', 'Select at least **6** different parts.'], done: 'the counter says "6 of 6 found".' },
    table: { do: ['For each of the five AI jobs, choose the **Input**, the **Type** and the **Area**.', 'Tip: classification picks a category, regression predicts a number, and anomaly detection finds behaviour that is not normal.', 'Select **Check my table**.', 'Change every box marked "try again" and check once more.'], done: 'the message says "All five are correct."' },
    ws: SPACE(1),
    l1: { do: [BUILD('Select **Big plastic** two times.'), 'Select **Take photo**. Both levels must say Big plastic. Correct a level if it does not. Then select **Predict**.', 'Set **Acceleration** to **1000**. Deceleration changes with it.', 'Select **Launch** and watch the tower move from right to left.', 'Select **Validate** and check that **Successful launch** is ticked.', 'Select **With grippers open**, then **Save launch**.'], done: 'the launch at 1000 is saved in your own workspace.' },
    l2: { do: ['In **Guide**, choose **My guess**: will the tower stand or fall?', 'Open **Launcher**. The same tower is back at the start, so you do not need to open the door.', 'Select **Take photo**, check the levels, then select **Predict**.', 'Set **Acceleration** to **3000** and select **Launch**.', 'Select **Slow-motion replay** to see how the tower falls.', 'Select **Validate**. Leave **Successful launch** without a tick.', 'Select **With grippers closed**, then **Save launch**. Open grippers are refused after a fall, because they could cause damage.'], done: 'the launch at 3000 is saved as not successful.' },
    ml: { do: ['Open **Training**.', 'Keep the **Base model** ML_result_prediction.pkl.', 'Keep the name **ML_two_launches**.', 'Keep the **Test set size** at **0%**, because two launches are too few to split.', 'Select **Start training** and read the scores.'], done: 'the scores of your new model appear.' },
    try: { do: ['Select **Collect pieces** at the top to clear the fallen tower. The door opens too.', BUILD('Select **Big plastic** two times.', 1), PHOTO, 'Check that your model is chosen under **Result prediction model**.', 'Set the acceleration to **1500**, **1900**, **2100** and **2500**, one after the other, and note the success confidence. Do not launch.', 'Open **Test the model on another tower** and change one piece.'], done: 'at least four predictions are listed in the Guide, and one of them is for a different tower.' },
    dl: { do: ['Open **Training**. Under **Base model**, choose the Untrained DL model. The name changes to **DL_two_launches**.', 'Keep the test set at **0%** and select **Start training**.', 'Open **Launcher**. If the acceleration is not on the screen, select **Take photo** and **Predict**.', 'Check that the DL model is chosen under **Result prediction model**. Try three accelerations, such as **1500**, **2000** and **2600**.', 'Go back to **Training** and scroll to **Compare models**. Change the pieces and watch both curves.'], done: 'the DL model is trained and has made at least three predictions.' },
    quiz: TELL('four', 'The curves in **Training** help you.'), sheet: HAND
  },
  2: {
    weigh: ASKS('For each sentence, choose whether it describes a programmed camera or a trained AI model.'),
    vision: ASKS('Match each part of the vision system with its job. For the last line, count the kinds of piece, and remember that a level can also be empty.'),
    ws: SPACE(2),
    three: { do: [BUILD('Select four or five pieces.'), PHOTO + ' Your corrections are the labels that the new model learns from.', 'Set **Acceleration** to **600** and select **Launch**.', 'Select **Validate**, then **With grippers open**, then **Save launch**.', 'Do this three times, each time with a different tower: select **Open door** and **Remove the top piece** to change it. Use every kind of piece at least once: big and small, in blue, metallic and plastic.'], done: 'the counter says "3 of 3 launches, 6 of 6 pieces".' },
    first: { do: ['Open **Training**. Keep **Tower recognition** and **Untrained model**.', 'Keep the name **NOCODE2** and the **Test set size** at **0%**, so that every photo is used.', 'Select **Start training**.', 'Select **Check on 20 new towers**. The machine photographs 20 towers that the model has never seen.', 'If you like, choose your model under **Tower recognition model** in the Launcher and photograph a tower yourself.'], done: 'the first line appears under "Checks so far". A low score is normal with three photos.' },
    more: { do: ['Open **Data** and select **Add 10 launches**.', 'Open **Training**, keep **Untrained model** and the name **NOCODE2**, and select **Start training**. The lab asks if you want to replace the model: select **Start training** again.', 'Select **Check on 20 new towers**.', 'Repeat these steps and watch how the score grows. Later photos help less than the first ones.'], done: 'you have at least three checks, and one of them has 18 or more of the 20 towers fully right.' },
    rule: { do: ['In **Guide**, move the three limits. The table shows how the camera reads your last photo.', 'Stop when **Camera says** and **Really is** are the same on every level.', 'Select **Check the limits on 20 towers**.', 'Change the limits and check again. Can you reach 20 of 20?'], done: 'a check of the programmed camera is in the table.' },
    plate: { do: ['Open **Launcher**. Under **Working conditions (trainer)**, remove the tick at **Black backplates fitted**.', 'Select **Take photo** and look at the background. If there is no tower, build one first.', 'Open **Training**, keep your best model under **Model to check** and select **Check on 20 new towers**.'], done: 'a check with "no backplate" is in the table.' },
    again: { do: ['Leave the backplates off.', 'Open **Data** and select **Add 10 launches**, or do it twice for a better result.', 'Open **Training** and select **Start training** two times to replace NOCODE2.', 'Select **Check on 20 new towers**.', 'Compare how many photos the model needed with the backplate and without it. Do not expect a perfect score now.'], done: 'a model that learned from at least 10 photos without the backplate has been checked.' },
    quiz: TELL('four', 'Your checks in **Training** help you.'), sheet: HAND
  },
  3: {
    frame: ASKS('For each line, choose whether the model gets it, must predict it, or cannot know it before the launch. Then choose how the model learns and the type of problem.'),
    ws: SPACE(3),
    four: { do: [BUILD('Select three or more pieces.') + ' Write the tower down, because you use the same one four times.', PHOTO, 'Set **Acceleration** to **800**, select **Launch**, then **Validate**. It should stand.', BACK, 'Do the same again at **3000**. It should fall.', FELL, 'Go back to **Guide**. The grey box gives the next two accelerations. Launch the same tower at both.'], done: 'the same tower stood two times and fell two times. If the results are not two and two, launch again at the values in the grey box.' },
    packs: { do: ['Open **Data**. Select **Group A**, **Group B** and **Group C**, one after the other.', 'Read the balance of stands and falls. It must not go beyond 80 to 20.', 'Open **How often each piece was used at each level** and look for gaps.'], done: 'you have at least 150 launches, and stands and falls are balanced.' },
    both: { do: ['Open **Training**. Keep the **Base model** ML_result_prediction.pkl, the name **ML_NC03** and the **Test set size** at **20%**. The models never see these launches while they learn.', 'Select **Start training**.', 'Under **Base model**, choose the Untrained DL model. The name changes to **DL_NC03**. Keep **20%**.', 'Select **Start training**.'], done: 'both models are trained.' },
    cut: { do: ['Open **Training** and scroll to the ROC curves. The closer a curve is to the top left corner, the better.', 'Move the slider **Call it safe when the success chance is at least**.', 'Watch the red number: these towers fell although the model called them safe.', 'Choose a threshold for a delicate, expensive product and select **Keep this threshold**.'], done: 'the Guide says which threshold you kept.' },
    use: { do: ['If fallen pieces are in the way, select **Collect pieces** at the top.', BUILD('If the door is closed, select **Open door**. Remove the old pieces and select pieces for a tower you have not launched yet.', 1), PHOTO, 'Under **Result prediction model**, choose your best model.', 'Raise the acceleration until the success confidence is just above your threshold.', 'Select **Launch**, then **Validate**.', BACK], done: 'your launch is in the table of the Guide. Was the model right?' },
    quiz: TELL('five', 'Your score table and the curves in **Training** help you.'), sheet: HAND
  },
  4: {
    frame: ASKS('Choose what the model gets, what it must predict and the type of problem. Then decide which of the three launches it may learn from.'),
    ws: SPACE(4),
    find: { do: [BUILD('Select the pieces of one tower.') + ' Write it down, because you launch the same tower several times.', PHOTO, 'Keep the acceleration that the supplied model suggests. Select **Launch**, then **Validate**.', BACK, 'If the tower stood, launch it again with a higher acceleration. If it fell, use a lower one.', FELL, 'When you have one stand and one fall, the grey box in **Guide** gives you the next value. Go on until it says "Close enough."'], done: 'the highest launch that stood and the lowest that fell are within 100 mm/s², or within 10%. Close to the limit the same launch can end differently, as on the real machine.' },
    packs: { do: ['Open **Data**. Select **Group A**, **Group B** and **Group C**, one after the other.', 'If you did NOCODE_03 in this browser, you can also select **Copy my launches from NOCODE_03**.', 'Look at the table. The faded launches are left out of the training: falls, and launches slower than another success of the same tower.'], done: 'at least 40 usable examples are counted in the Guide.' },
    both: { do: ['Open **Training**. Keep **Acceleration prediction**, the **Base model** ML_acceleration_prediction.pkl, the name **ML_NC04** and **20%** for the test.', 'Select **Start training**.', 'Under **Base model**, choose the Untrained DL model. The name changes to **DL_NC04**. Select **Start training**.', 'Look at the graph. On the dashed line a prediction is exact. Which marks are far from it?', 'Compare the errors. MAE and RMSE are in mm/s², and lower is better. For R², closer to 1 is better.'], done: 'both models are trained.' },
    use: { do: ['If fallen pieces are in the way, select **Collect pieces** at the top.', BUILD('If the door is closed, select **Open door**. Remove the old pieces and select pieces for a new tower.', 1), PHOTO, 'Under **Acceleration prediction model**, choose your best model. The sliders move to its suggestion.', 'Do not change the acceleration. Select **Launch**, then **Validate**.', BACK, 'Do the same with a second new tower.'], done: 'two launches at the suggested acceleration are in the table of the Guide. A fall also counts.' },
    quiz: TELL('five', 'Your table of errors helps you.'), sheet: HAND
  },
  5: {
    frame: ASKS('Answer the five lines about the final inspection model.'),
    ws: SPACE(5),
    three: { do: [BUILD('Select two to five pieces.'), PHOTO, '**Nothing moves:** set **Acceleration** to **600**. Select **Launch**, then **Validate**.', 'Compare the ticks of the model with the shift in pixels. Valid means under 50 px. Correct any tick that is wrong.', BACK, '**A piece moves, but nothing falls:** take a new photo and use the suggested acceleration, or up to 5% more. If no piece moves by 15 px or more, try a little faster.', '**Pieces fall:** do the same at **3000**.', FELL], done: 'all three situations in the Guide say "done".' },
    check: { do: ['Do not change the working conditions yet.', 'Open **Training**. Under **Model to check**, keep the supplied model.', 'Select **Check on 20 new launches**.'], done: 'a line with "normal conditions" is in the table. This is your reference.' },
    drift: { do: ['Open **Launcher** and find **Working conditions (trainer)**.', 'Make one change: another **Camera light**, the new orange batch under **Plastic pieces**, or no tick at **Black backplates fitted**.', 'Open **Training**, keep the supplied model and select **Check on 20 new launches**.', 'Compare the new line with your reference.', 'If you have time, try the other changes too. Finish on the one that hurts the model most, because you repair that one.'], done: 'the supplied model has been checked in changed conditions.' },
    collect: { do: ['Leave the changed conditions on.', 'Open **Data** and select **Add 20 launches**. Select it again if you want a better result.'], done: 'at least 20 photos in changed conditions are counted in the Guide.' },
    both: { do: ['Open **Training**. Keep the **Base model** tower_final_inspection.keras (continue training), the name **FI_retrained** and **20%** for the test.', 'Select **Start training**, then **Check on 20 new launches**.', 'Under **Base model**, choose Untrained model (random parameters). The name changes to **FI_scratch**.', 'Select **Start training**, then **Check on 20 new launches**.', 'Compare the lines in the table.'], done: 'both models have been checked in the same changed conditions.' },
    cycle: ASKS('Choose the place of each stage, from 1st to 8th. Think of the order in which you worked today.'),
    quiz: TELL('four', 'Your checks in **Training** help you.'), sheet: HAND
  },
  6: {
    frame: ASKS('Answer the five lines about the anomaly detection model.'),
    ws: SPACE(6),
    two: { do: [BUILD('Select **one** piece.'), PHOTO, 'Keep **Speed** at **1100**. Set **Acceleration** to **1200**. Leave the brake off.', 'Select **Launch**, then **Validate**. Do not tick **Anomalous launch**.', BACK, 'Do the same again with the same piece at **2300**.'], done: 'one launch at 1200 and one at 2300 are saved.' },
    graphs: { do: ['Open **Data** and select the eye button of the launch at 1200.', 'Under **Compare with**, choose the launch at 2300. Point at a graph to read values.', '**Force:** where is it highest, and where is the 2300 line flat?', '**Speed:** is the slope constant, and what is the top speed of each launch?', '**Position:** why does it look like an S?', 'Go back to **Guide**. Choose the force and describe the difference in one full sentence.'], done: 'the force is right and your sentence has 40 characters or more.' },
    brake: { do: ['Open **Launcher**. ' + PHOTO, 'Set **Speed** to **1100** and **Acceleration** to **1200**.', 'Select **Engage the brake**, then **Reset**.', 'Select **Launch**, then **Validate**. Read what the model says, and tick **Anomalous launch**.', BACK, 'Do the same again at **2300**. The brake stays engaged until you release it.', 'Take a new photo, select **Predict**, then **Release the brake** and **Reset**.', 'In **Data**, compare a launch with the brake to the same launch without it.'], done: 'two launches with the brake are saved as anomalous.' },
    typ: { do: ['Open **Training**. Check that the model learns from your normal launches only. The launches marked as anomalous are left out.', 'Keep the name **NOC06_typical**.', 'Select **Start training**.'], done: 'the model NOC06_typical is trained.' },
    slow: { do: ['Open **Launcher**. ' + PHOTO, 'If the brake is engaged, select **Release the brake**, then **Reset**.', 'Set **Speed** to **600** and **Acceleration** to **1500**. Select **Launch**, then **Validate**.', 'Read what the model says. Do not tick **Anomalous launch**, because the actuator is healthy.', BACK, 'Open **Training**, keep the name **NOC06_atypical** and select **Start training**.'], done: 'the slow launch is saved and the model NOC06_atypical is trained.' },
    bad: { do: ['Open **Data**. The launches with the brake say "brake" under the acceleration.', 'Select the pencil button of the first one, then **Mark as not anomalous**.', 'Do the same with the other one.', 'Open **Training**, keep the name **NOC06_anomalous** and select **Start training**.'], done: 'the model NOC06_anomalous is trained on all your launches.' },
    grid: { do: ['Open **Launcher** and use one piece, as before. Take a photo before each launch and save each one.', '**Typical:** speed **1100**, acceleration **1200**, brake off.', '**Atypical:** speed **600**, acceleration **1500**, brake off.', '**With the brake:** speed **1100**, acceleration **1200**. Select **Engage the brake**, then **Reset**, and launch.', 'Go back to **Guide** and read the table. It fills itself.'], done: 'every box of the table in the Guide has a result.' },
    quiz: TELL('five', 'The graphs in **Data** and your table help you.'), sheet: HAND
  }
};

// why each step is needed, and what the student learns from it. No answers to the questions of the experiment here.
const WS = ['Launches from different exercises must not mix. A model learns from everything in its dataset, also from data that does not belong there.', 'How to keep a dataset clean and give it a clear name.'];
const PAPER = ['The worksheet is the record of your work. A result that is not written down cannot be checked or repeated by others.', 'How to document an experiment: the data, the models, the results and the conclusion.'];
const WHY = {
  1: {
    parts: ['You must know the parts of a machine before you operate it, above all the ones that stop it.', 'The name and the job of the main parts, and how the machine is stopped and made ready again.'],
    table: ['Before you use AI, you must know what goes in, what comes out and which kind of problem it is. This decides which data and which model you need.', 'To tell classification, regression and anomaly detection apart on a real machine.'],
    ws: WS,
    l1: ['A model learns from examples. This first launch gives it an example of a tower that stands.', 'The full launch routine, from placing the pieces to saving the result, and how one launch becomes one line of data.'],
    l2: ['A model that has seen only successes cannot know what a fall is. It needs an example of both results.', 'How acceleration affects a tower, and why failures are useful data too.'],
    ml: ['The two launches are only data. In training, the model looks for a rule that links the settings to the result.', 'How to train a machine learning model, and what the base model, the test set and the scores are.'],
    try: ['High scores do not prove that a model is useful. You find out by asking it about cases it has not seen.', 'How to test a model with new values, and how to notice where its knowledge ends.'],
    dl: ['The same data can give different predictions with another type of model. You see this only when you compare them.', 'How a random forest and a neural network behave between two known points.'],
    quiz: ['Seeing a result is not the same as understanding it. Here you find the reasons behind what you saw.', 'To judge critically whether a model can be trusted, and to explain why.'], sheet: PAPER
  },
  2: {
    weigh: ['AI is not always the best solution. A programmed camera can be simpler and cheaper for some jobs.', 'The strengths and limits of both solutions, so that you can choose with reasons.'],
    vision: ['A model can only be as good as the picture it gets. Every part of the vision system affects that picture.', 'What the camera, the light, the shields and the backplate do, and what the model has to decide.'],
    ws: WS,
    three: ['The model starts without any knowledge of the pieces. It needs photos with the correct name of every piece at each level.', 'What a labelled dataset is, and why careful labels and variety matter.'],
    first: ['You need a first result to compare with. It shows how far three photos can take you.', 'How to train an image model from scratch, and to check it on towers it has never seen.'],
    more: ['Photos cost time. In a factory you must know when you have enough of them.', 'How the score grows with more data, and why the gain gets smaller each time.'],
    rule: ['To judge AI fairly, you must compare it with the classic solution on the same towers.', 'How a camera is programmed with limits, and which pieces are difficult for fixed rules.'],
    plate: ['In a factory the surroundings change. You must know what happens to a good model then.', 'How strongly a model depends on the conditions in which its photos were taken.'],
    again: ['A model that fails in new conditions can be repaired with data from those conditions.', 'How to extend a dataset, and why a changing background needs more photos than a plain one.'],
    quiz: ['Now you connect your results: photos, scores, limits and backgrounds.', 'To give reasons for choosing AI or a programmed camera for an inspection job.'], sheet: PAPER
  },
  3: {
    frame: ['A model may only use what is known before the launch. If it gets anything from after the launch, its predictions are worthless in practice.', 'To separate inputs from the result, and to describe a problem in terms of data.'],
    ws: WS,
    four: ['If only the acceleration changes, you can be sure that it causes the different result. Launches near the limit tell the model most.', 'To plan an experiment: change one thing at a time and close in on the limit.'],
    packs: ['Four launches of one tower are too few. The model must see many towers, with enough stands and falls.', 'To check a dataset for balance and gaps before training.'],
    both: ['You train two types of model on the same launches, so that the comparison is fair. The test launches are kept apart to measure them honestly.', 'Why data is split into training and test, and how to train an ML and a DL model.'],
    cut: ['The model gives a chance, not a decision. Somebody must decide which chance is safe enough, and this depends on the cost of a mistake.', 'To read the confusion matrix, precision, recall and the ROC curve, and to use them to choose a threshold.'],
    use: ['Scores come from old launches. The real test is a decision about a tower that nobody has launched yet.', 'To use a prediction and a threshold for a real decision, and to compare it with what happens.'],
    quiz: ['The best metric depends on the situation. Here you practise this choice for different products.', 'To choose a model and a metric, and to defend your choice.'], sheet: PAPER
  },
  4: {
    frame: ['In NOCODE_03 the model answered "stands" or "falls". Now it must give a number, so it needs a different kind of example.', 'To recognise a regression problem, and to think about which launches teach the model the right thing.'],
    ws: WS,
    find: ['The model must learn the best acceleration, but nobody can measure it directly. You have to close in on it, launch by launch.', 'To find a limit in few launches by halving the gap, and to see how much work one good example costs.'],
    packs: ['One tower gives one example. To predict new towers, the model needs the best acceleration of many different ones.', 'The difference between a large amount of data and a large amount of useful data.'],
    both: ['You compare two types of model on the same towers and see how far their predictions are from the real values.', 'To read a graph of predictions, and to measure an error with MAE, RMSE and R².'],
    use: ['An average error on paper becomes a standing or a fallen tower on the machine. Here you see what the error means.', 'To use a predicted value in production, and to think about a safety margin.'],
    quiz: ['Each error measure tells you something different. You must know which one fits the situation.', 'To choose an error measure and to justify a safety margin.'], sheet: PAPER
  },
  5: {
    frame: ['Before you trust an inspection model, you must know what it sees, what it decides and what it cannot know.', 'To describe an inspection task, and to notice the limits of the information a model gets.'],
    ws: WS,
    three: ['An inspection model must be right in easy and in difficult cases. The shift in pixels lets you check its decisions.', 'To compare the decision of a model with a measurement, and to correct wrong labels.'],
    check: ['You can only notice that a model gets worse if you know how good it was at the start.', 'To measure a reference on launches that the model has never seen.'],
    drift: ['Lamps age and suppliers change. A model does not tell you that it no longer understands its photos.', 'To find out with a measurement which change harms a model, and how much.'],
    collect: ['The old photos do not show the new situation. The model can only learn it from new photos.', 'To collect data in the conditions in which the model will work.'],
    both: ['You can continue the training of the old model or begin again. Both cost time, so you compare them on the same photos.', 'What retraining is, and how it differs from training from scratch.'],
    cycle: ['You have done every stage once, but in a factory they come back again and again.', 'The complete life cycle of an AI model, from the problem to its replacement.'],
    quiz: ['A model needs maintenance, like a machine. Here you prepare for that.', 'To write a simple maintenance plan for an AI model.'], sheet: PAPER
  },
  6: {
    frame: ['This model works differently from the others: it does not predict a result, it notices that something is unusual.', 'To describe an anomaly detection problem, and how it differs from classification.'],
    ws: WS,
    two: ['To recognise a fault, you must first know how the healthy machine moves. These launches are your reference.', 'To record reference data under fixed conditions.'],
    graphs: ['The model works with these signals. If you can read them, you can check what it says.', 'To read force, speed and position graphs, and to connect them with the movement.'],
    brake: ['A real fault is rare and expensive. The brake imitates a worn actuator safely.', 'How wear shows in the signals, although the settings are the same.'],
    typ: ['The model must learn what is normal, so the launches with the fault are left out.', 'To choose the training data of an anomaly detection model.'],
    slow: ['A machine does not always run in the same way. A good model must not raise an alarm at every unusual but healthy movement.', 'What a false alarm is, and how new normal data can prevent it.'],
    bad: ['Wrong labels happen in real factories. Here you make the mistake on purpose, to see its effect safely.', 'How labels decide what a model takes for normal.'],
    grid: ['All models get the same three launches. Only then can you see what the choice of data did to each one.', 'To compare models fairly, and to recognise both false alarms and missed faults.'],
    quiz: ['Predictive maintenance only helps if people trust the warnings for good reasons.', 'To choose a model for predictive maintenance, and to decide when to train it again.'], sheet: PAPER
  }
};

const howFor = s => HOW[N][s.id];
const howList = q => `<ol>${q.do.map(x => `<li>${B(x)}</li>`).join('')}</ol><p><b class="good">Done when</b> ${B(q.done)}</p>`;
const whyBox = s => { const w = WHY[N][s.id]; return w ? `<dl class="why"><div><dt>Why this step</dt><dd>${w[0]}</dd></div><div><dt>What you learn</dt><dd>${w[1]}</dd></div></dl>` : ''; };
// the learner's choice to keep the instructions open or closed is remembered for all experiments
const keepHow = (k, v) => { try { if (v === undefined) return localStorage.getItem('ait400-how-' + k); localStorage.setItem('ait400-how-' + k, v); } catch { } };
const howBox = (s, last) => { const q = howFor(s); return q ? `${whyBox(s)}<details class="howto" data-how="guide" ${keepHow('guide') === '0' ? '' : 'open'}><summary>How to complete this step</summary>${howList(q)}${last || s.ok() ? '' : `<p class="note">${B(NEXT)}</p>`}</details>` : ''; };
const howAll = () => `<details class="howto all" data-how="all" ${m.howAll ? 'open' : ''}><summary>Reasons and instructions for all ${steps().length} steps</summary>${steps().map((s, i) => `<h3>Step ${i + 1}: ${s.t}</h3>${whyBox(s)}${howList(howFor(s))}`).join('')}</details>`;
const howBar = s => keepHow('bar') === '1' ? `<div class="howbar" tabindex="0" role="region" aria-label="How to complete this step">${howList(howFor(s))}${whyBox(s)}</div>` : '';
document.addEventListener('toggle', e => { const k = e.target.dataset?.how; if (k === 'guide') keepHow('guide', e.target.open ? 1 : 0); else if (k === 'all') m.howAll = e.target.open; }, true);
$('panel').addEventListener('click', e => { if (e.target.closest('#howTo')) { keepHow('bar', keepHow('bar') === '1' ? 0 : 1); draw(); } });
