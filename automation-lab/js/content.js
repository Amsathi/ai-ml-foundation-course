/* content.js - the lab manual: all teaching text, in one place.
   theory uses a tiny markup: "## heading", "- list item", blank line = new paragraph.
   pre and quiz: a = index of the correct option (0 = first). Options are shuffled on screen. viva = [question, model answer]. */
window.LAB_CONTENT = [
  {
    id: 'plc-logic-gates', no: 'IA-01', module: 'PLC programming', sim: 'plc-gates', icon: 'ladder', title: 'PLC Scan Cycle and Logic Gates', level: 'Beginner', minutes: 40,
    summary: 'Build AND, OR, NOT and XOR in ladder logic and watch the power flow.',
    objective: 'To write basic logic functions in ladder diagram and verify them against their truth tables.',
    outcomes: ['Describe the PLC scan cycle', 'Use normally open and normally closed contacts correctly', 'Convert a truth table into a ladder rung', 'Test a program against a written requirement'],
    apparatus: ['Simulated PLC with 2 digital inputs and 4 digital outputs', 'Two selector switches, A and B', 'Four indicator lamps, H1 to H4', 'Ladder editor with online monitoring'],
    theory: `## What a PLC does
A Programmable Logic Controller (PLC) is an industrial computer that controls machines. It repeats the same cycle many times each second:
- Read all inputs and store them in memory.
- Solve the program, rung by rung, from top to bottom.
- Write the results to the outputs.

This is the scan cycle. An input that changes in the middle of a scan is seen only in the next scan.

## Contacts and coils
- A normally open contact (NO) conducts when its variable is TRUE.
- A normally closed contact (NC) conducts when its variable is FALSE.
- A coil becomes TRUE when power reaches it from the left.

Contacts in series make AND. Contacts in parallel make OR. An NC contact makes NOT.

## XOR
XOR is TRUE when exactly one input is TRUE:

y = (A AND NOT B) OR (NOT A AND B)

It needs two parallel branches, each with two contacts.

## Addresses
%I0.0 is an input, %Q0.0 is an output and %M is internal memory. The names used in the program, such as A and H1, are linked to these addresses.`,
    standards: ['IEC 61131-3:2025, ladder diagram and structured text. The older language Instruction List was removed in this edition.', 'IEC 61131-2, PLC equipment and digital input/output'],
    safety: ['Switch off and lock out the supply before wiring a real PLC.', 'Check the input type (sinking or sourcing) and the voltage before you connect a sensor.'],
    job: 'A customer gives you a one-page logic requirement for a lamp panel. Program it and pass the four acceptance tests before handover.',
    steps: ['Turn switches A and B on and off. Watch the green power flow in rung 1.', 'Complete rung 2 (OR): select contact A, press Add parallel branch and set the new contact to B.', 'Complete rung 3 (NOT) with one normally closed contact.', 'Complete rung 4 (XOR). First build A AND NOT B with Add after. Then press Branch around whole rung and build NOT A AND B in the new branch.', 'Run the acceptance tests. Correct the program until all four pass.', 'Record the observation, then open the Structured Text view and compare.'],
    conclusionHint: 'How are AND, OR and NOT built in ladder logic? Why does XOR need two branches?',
    pre: [
      { q: 'What does an AND gate need for its output to be 1?', o: ['All inputs at 1', 'Any one input at 1', 'All inputs at 0', 'Exactly one input at 1'], a: 0, why: 'AND is true only when every input is true.' },
      { q: 'Which device is an input to a PLC?', o: ['Push button', 'Contactor coil', 'Indicator lamp', 'Solenoid valve'], a: 0, why: 'The PLC reads the button. The other three are driven by the PLC.' },
      { q: 'What is the typical control voltage for PLC digital inputs in a panel?', o: ['24 V DC', '415 V AC', '11 kV AC', '1.5 V DC'], a: 0, why: '24 V DC is the most common industrial control voltage.' }],
    quiz: [
      { q: 'What is the correct order in a PLC scan?', o: ['Read inputs, solve program, write outputs', 'Write outputs, read inputs, solve program', 'Solve program, read inputs, write outputs', 'Read inputs, write outputs, solve program'], a: 0, why: 'Inputs are read first, so the whole program works with one fixed picture of them.' },
      { q: 'Two contacts are in series. Which logic function is this?', o: ['AND', 'OR', 'NOT', 'XOR'], a: 0, why: 'Both must conduct for power to pass.' },
      { q: 'When does a normally closed contact conduct?', o: ['When its variable is FALSE', 'When its variable is TRUE', 'Only in the first scan', 'Only when the PLC is stopped'], a: 0, why: 'It passes power until the variable becomes TRUE.' },
      { q: 'A coil named H1 is used on rung 2 and again on rung 6. What happens?', o: ['The last rung decides the output', 'The first rung decides the output', 'Both rungs are joined as OR', 'Both rungs are joined as AND'], a: 0, why: 'Rung 6 overwrites the result of rung 2 in every scan. This is a common fault.' },
      { q: 'Which expression is XOR?', o: ['(A AND NOT B) OR (NOT A AND B)', '(A AND B) OR (NOT A AND NOT B)', 'NOT A AND NOT B', 'A AND (B OR NOT B)'], a: 0, why: 'It is true when exactly one input is true.' }],
    viva: [['What is scan time?', 'The time the PLC needs for one complete cycle of reading inputs, solving the program and writing outputs. It is often a few milliseconds.'], ['Why should one coil be written on only one rung?', 'Because each later rung overwrites the earlier one, so the first rung seems to have no effect.'], ['What is the difference between a physical NC push button and an NC contact in the program?', 'The button is a wiring type. The program contact tests whether the input is FALSE. An NC button that is not pressed gives a TRUE input, so the program uses an NO contact for it.'], ['Why are PLCs used in place of relay panels?', 'Changes are made in software, wiring is reduced, and faults can be found with online monitoring.']]
  },
  {
    id: 'motor-control', no: 'IA-02', module: 'PLC programming', sim: 'plc-motor', icon: 'motor', title: 'Motor Start, Stop and Reversing', level: 'Beginner', minutes: 45,
    summary: 'Program a seal-in circuit with overload protection and forward-reverse interlock.',
    objective: 'To program a reversing motor starter with seal-in, fail-safe stop, overload trip and interlock.',
    outcomes: ['Explain a seal-in (holding) circuit', 'Explain why stop and overload contacts are wired normally closed', 'Program an interlock between two contactors', 'Test a starter against a checklist'],
    apparatus: ['Simulated PLC', 'Three-phase induction motor with two contactors, K1 and K2', 'Start buttons S2 and S3 (NO), stop button S1 (NC)', 'Thermal overload relay with NC contact'],
    theory: `## Seal-in circuit
A start button gives only a short pulse. To keep the motor running, a contact of the output is placed in parallel with the start button:

K1 := (StartF OR K1) AND Stop AND OL AND NOT K2

After the button is released, K1 holds itself on.

## Fail-safe stop
The stop button and overload relay use normally closed contacts. In normal condition the input is TRUE. If the button is pressed, or the wire breaks, the input becomes FALSE and the motor stops. A normally open stop button with a broken wire would never stop the motor.

In the program you therefore use an NO contact for Stop. Many beginners get this wrong.

## Interlock
Forward and reverse contactors swap two phases. If both close together, two phases are short-circuited. We prevent this in three layers:
- Program interlock: an NC contact of K2 in the rung of K1, and the other way round.
- Electrical interlock: auxiliary contacts wired between the two coils.
- Mechanical interlock: a link between the two contactors.

A program interlock alone is not enough, because a contactor can weld closed.

## No automatic restart
After an overload is reset, the motor must wait for a new start command. The seal-in circuit does this without extra logic.`,
    standards: ['IEC 60204-1, electrical equipment of machines', 'IEC 60947-4-1, contactors and motor starters', 'ISO 13850, emergency stop function'],
    safety: ['The emergency stop must not depend on a standard PLC program. Use a hard-wired circuit or a safety-rated controller.', 'Lock out and tag out the supply before you work on a motor or starter.', 'Reverse a motor only when the driven machine allows it.'],
    job: 'Commission a reversing conveyor drive. The maintenance manager will sign only if all six checks on the handover list pass.',
    steps: ['Hold Start forward, then release it. Notice that the motor stops.', 'Add a parallel branch with K1 to make the seal-in. Do the same for K2.', 'Add the overload contact in both rungs, using the correct contact type.', 'Add an interlock contact in each rung.', 'Complete the overload lamp rung.', 'Trip the overload, then reset it. Check that the motor does not restart.', 'Run the acceptance tests and record the result.'],
    conclusionHint: 'How does the seal-in work? Why are stop and overload contacts wired normally closed?',
    pre: [
      { q: 'How is a three-phase motor reversed?', o: ['By swapping any two phases', 'By swapping all three phases', 'By lowering the voltage', 'By changing the fuse rating'], a: 0, why: 'Swapping two phases reverses the rotating field.' },
      { q: 'What does an overload relay protect against?', o: ['Current above rating for a long time', 'A lightning strike on the line', 'A wrong direction of rotation', 'A supply frequency that is too low'], a: 0, why: 'It protects the winding from overheating. Short circuits need a fuse or breaker.' },
      { q: 'What does a contactor do?', o: ['Switches power using an electromagnet', 'Measures the motor speed', 'Stores a program', 'Changes AC into DC'], a: 0, why: 'A small coil current switches a large motor current.' }],
    quiz: [
      { q: 'What does the seal-in contact do?', o: ['Keeps the output on after start is released', 'Stops the motor when it is overloaded', 'Prevents both contactors from closing', 'Delays the start of the motor'], a: 0, why: 'The contact of K1 is parallel to the start button.' },
      { q: 'The wire to an NC stop button breaks while the motor runs. What happens?', o: ['The motor stops', 'The motor keeps running', 'The motor reverses', 'The motor speeds up'], a: 0, why: 'The input becomes FALSE, the same as pressing stop. This is fail-safe.' },
      { q: 'The stop button is wired NC. Which program contact lets the motor run normally?', o: ['A normally open contact of Stop', 'A normally closed contact of Stop', 'A rising edge contact of Stop', 'No contact of Stop is needed'], a: 0, why: 'The input is TRUE when not pressed, so an NO contact conducts.' },
      { q: 'Why is a program interlock alone not enough for reversing?', o: ['A contactor can weld closed', 'The PLC scan is too fast to read', 'The motor needs two overloads', 'Ladder logic has no NC contacts'], a: 0, why: 'The PLC cannot open a welded contact, so electrical and mechanical interlocks are also used.' },
      { q: 'What should happen when the overload relay is reset?', o: ['The motor waits for a new start command', 'The motor starts again at once', 'The motor starts in reverse', 'The PLC program is erased'], a: 0, why: 'Unexpected restarting can injure people.' }],
    viva: [['What is meant by fail-safe?', 'A failure such as a broken wire brings the machine to a safe state.'], ['Why is an emergency stop different from a normal stop?', 'It must work even if the PLC fails, stays latched until it is reset by hand, and must not cause a restart when it is reset.'], ['What happens if K1 and K2 close together?', 'Two phases are short-circuited, which causes a very high current and an arc.'], ['Where do you place the stop contact in the rung, and why?', 'In series after the parallel start and seal-in branches, so that it breaks both paths.']]
  },
  {
    id: 'timers-counters', no: 'IA-03', module: 'PLC programming', sim: 'plc-timers', icon: 'timer', title: 'Timers and Counters', level: 'Beginner', minutes: 45,
    summary: 'Use on-delay and off-delay timers and an up counter on a small machine.',
    objective: 'To use TON, TOF and CTU function blocks and verify their timing on a live signal chart.',
    outcomes: ['Choose between TON, TOF and TP', 'Read a timing diagram', 'Count events and reset a counter', 'Verify delay times against a requirement'],
    apparatus: ['Simulated PLC with timer and counter blocks', 'Machine switch, part sensor and reset button', 'Motor, cooling fan and tray lamp', 'Signal chart'],
    theory: `## Timers
A timer block has an input IN, a preset time PT, an output Q and an elapsed time ET.
- TON (on-delay): Q turns on when IN has been on for PT. If IN turns off early, ET returns to 0.
- TOF (off-delay): Q turns on with IN and turns off PT after IN turns off.
- TP (pulse): a rising edge on IN gives one pulse of length PT.

A TON is used for start delays and for ignoring short signals. A TOF is used for run-on, such as a cooling fan. A TP gives a pulse of exact length.

## Counters
A CTU block counts rising edges on its input CU. The count value is CV. Q turns on when CV reaches the preset PV. The reset input R sets CV to 0.

A counter counts the change from off to on, not the time the signal is on. A box that stands in front of the sensor is counted once.

## Timing diagram
A timing diagram shows signals as steps over time. It is the usual way to specify and check a timer.`,
    standards: ['IEC 61131-3:2025, standard function blocks TON, TOF, TP and CTU'],
    safety: ['Do not use a standard timer for a safety function such as a guard unlock delay.', 'A cooling fan may start or keep running without warning. Keep hands clear.'],
    job: 'A machine builder needs a 3 s start delay, a 4 s fan run-on and a tray counter for 5 parts. Prove the times with the signal chart.',
    steps: ['Turn on the machine switch. Time the delay: it is wrong. Correct the preset of T1 to 3 s.', 'Add a TOF rung, T2 with 4 s, driven by the motor. Drive the fan from T2.Q.', 'Add a CTU rung, C1 with preset 5, driven by Part and reset by Reset.', 'Add a rung for the Full lamp from C1.Q.', 'Watch the signal chart and compare the delays.', 'Run the acceptance tests and record the result.'],
    conclusionHint: 'When would you choose TON, TOF or TP? What exactly does a counter count?',
    pre: [
      { q: 'A stairway light stays on for 2 minutes after the switch is released. Which timer fits?', o: ['Off-delay', 'On-delay', 'Up counter', 'Down counter'], a: 0, why: 'The output stays on for a time after the input turns off.' },
      { q: 'What is a rising edge?', o: ['A change from 0 to 1', 'A change from 1 to 0', 'A signal that stays at 1', 'A signal that stays at 0'], a: 0, why: 'Counters react to this change.' },
      { q: 'How many milliseconds are in 3 seconds?', o: ['3000', '300', '30', '30000'], a: 0, why: '1 s = 1000 ms.' }],
    quiz: [
      { q: 'A TON has PT = 5 s. IN is on for 3 s, then turns off. What happens?', o: ['Q never turns on and ET returns to 0', 'Q turns on after 5 s', 'Q turns on for 3 s', 'ET stays at 3 s until the next start'], a: 0, why: 'A TON needs IN to stay on for the full preset time.' },
      { q: 'Which block gives one pulse of fixed length for each trigger?', o: ['TP', 'TON', 'TOF', 'CTU'], a: 0, why: 'TP is the pulse timer.' },
      { q: 'A box stops in front of the counting sensor for 10 s. How much does the count rise?', o: ['By 1', 'By 10', 'By 0', 'It keeps rising'], a: 0, why: 'Only the rising edge is counted.' },
      { q: 'What does ET show?', o: ['The time that has passed', 'The preset time', 'The number of parts', 'The scan time of the PLC'], a: 0, why: 'ET is elapsed time, PT is preset time.' },
      { q: 'A door sensor flickers for 0.1 s. How do you ignore it?', o: ['Use a TON of 0.5 s on the signal', 'Use a counter with preset 1', 'Use a TOF of 0.5 s on the signal', 'Use a second coil for the signal'], a: 0, why: 'A short on-delay passes only signals that last long enough.' }],
    viva: [['What is the difference between TON and TOF?', 'TON delays switching on. TOF delays switching off.'], ['What does CV mean?', 'Current value: the number of counts so far.'], ['How do you make a timer that restarts itself?', 'Use an NC contact of its own Q in its input. When it finishes, Q resets it for one scan and it starts again.'], ['Why can a very short pulse be missed by a PLC?', 'If the pulse is shorter than the scan time, it can come and go between two input readings. Fast inputs or interrupt inputs are used for such signals.']]
  },
  {
    id: 'traffic-light', no: 'IA-04', module: 'PLC programming', sim: 'plc-traffic', icon: 'traffic', title: 'Traffic Light Sequence', level: 'Intermediate', minutes: 45,
    summary: 'Control a two-road junction with one cycle timer and compare instructions.',
    objective: 'To program a time-based sequence in which conflicting signals can never be active together.',
    outcomes: ['Build a self-resetting cycle timer', 'Use compare instructions on elapsed time', 'Write a sequence chart before programming', 'Check a safety condition over a full cycle'],
    apparatus: ['Simulated PLC with timer and compare instructions', 'Two-road junction with six signal lamps', 'Auto mode switch', 'Signal chart'],
    theory: `## Start with a sequence chart
Never start by writing rungs. First write what must happen and when:
- 0 to 6 s: north-south green, east-west red
- 6 to 8 s: north-south yellow, east-west red
- 8 to 14 s: east-west green, north-south red
- 14 to 16 s: east-west yellow, north-south red

## One timer for the whole cycle
A TON of 16 s runs through the cycle. An NC contact of its own output restarts it. Each lamp compares the elapsed time with its limits:

NY := Auto AND (T1.ET >= 6) AND (T1.ET < 8)

Use >= at one end and < at the other end. If you use <= and >= at the same value, two lamps are on for one scan.

## Default to a safe state
Red is best written as "not green and not yellow". If the timer stops or Auto is off, both roads show red. The safe state then needs no extra logic.`,
    standards: ['IEC 61131-3:2025, comparison functions and timers', 'Real road signals must also meet the road authority\'s own rules, including an all-red time'],
    safety: ['Real signal controllers have an independent monitor that switches to flashing yellow if two greens appear.', 'This exercise has no all-red time. A real junction needs one.'],
    job: 'Take over a half-finished junction program from another programmer. Complete it and prove that two green signals can never appear together.',
    steps: ['Turn on Auto and watch the elapsed time of T1.', 'Complete the north-south yellow rung with two compare instructions.', 'Write north-south red as "not green and not yellow".', 'Add three rungs for the east-west road.', 'Watch one full cycle on the signal chart.', 'Run the acceptance tests and record the result.'],
    conclusionHint: 'Why is one cycle timer easier than six timers? How did you make red the safe state?',
    pre: [
      { q: 'What must never happen at a junction?', o: ['Green on both roads together', 'Red on both roads together', 'Yellow after green', 'Green after red'], a: 0, why: 'This would send traffic from both roads into the junction.' },
      { q: 'Which statement is true for ET = 6 s?', o: ['ET >= 6 is true and ET < 6 is false', 'ET >= 6 is false and ET < 6 is true', 'Both ET >= 6 and ET < 6 are true', 'Both ET >= 6 and ET < 6 are false'], a: 0, why: 'The two conditions meet without a gap or an overlap.' },
      { q: 'What does an NC contact of T1.Q do in the input of T1?', o: ['Restarts the timer when it finishes', 'Stops the timer for ever', 'Doubles the preset time', 'Starts a second timer'], a: 0, why: 'When Q turns on, the input drops for one scan and the timer starts again.' }],
    quiz: [
      { q: 'What is the first step in programming a sequence?', o: ['Write the sequence chart', 'Write the output coils', 'Choose the PLC brand', 'Set the timer to 16 s'], a: 0, why: 'A clear chart prevents most errors.' },
      { q: 'Why is red written as "not green and not yellow"?', o: ['Red becomes the default safe state', 'Red then needs its own timer', 'Red then turns on more slowly', 'Red then uses less electric power'], a: 0, why: 'If the other lamps are off for any reason, red is on.' },
      { q: 'Green uses ET <= 6 and yellow uses ET >= 6. What is wrong?', o: ['Both are on when ET = 6', 'Neither is on when ET = 6', 'Yellow never turns on', 'The timer cannot restart'], a: 0, why: 'Use < for the end of one step and >= for the start of the next.' },
      { q: 'Traffic is heavier north-south. What do you change?', o: ['The time limits of the steps', 'The addresses of the outputs', 'The number of the inputs', 'The type of the red coil'], a: 0, why: 'Only the numbers in the compare instructions and the cycle time change.' },
      { q: 'What does a conflict monitor do in a real signal controller?', o: ['Detects two greens and forces a safe state', 'Counts the cars on each road', 'Sets the clock of the controller', 'Changes the lamp brightness'], a: 0, why: 'It is independent of the program.' }],
    viva: [['Which other method can control a sequence?', 'A step sequence with memory bits, or a Sequential Function Chart (SFC).'], ['What is an all-red time?', 'A short time in which all roads are red, so that the junction can clear.'], ['How would you add a pedestrian button?', 'Store the request in a memory bit and insert a walk step at the correct point in the cycle.'], ['Why check the program for more than one cycle?', 'Some faults appear only when the cycle restarts.']]
  },
  {
    id: 'conveyor-sorting', no: 'IA-05', module: 'PLC programming', sim: 'plc-conveyor', icon: 'conveyor', title: 'Conveyor Sorting and Batch Counting', level: 'Intermediate', minutes: 50,
    summary: 'Reject tall boxes, count good ones and stop after a batch of five.',
    objective: 'To program a conveyor station that uses sensors, a pusher and a counter as one machine.',
    outcomes: ['Combine seal-in, pulse timer and counter in one program', 'Select sensors for a conveyor', 'Find why a machine rejects or counts wrongly', 'Run a batch and verify the count'],
    apparatus: ['Simulated PLC', 'Belt conveyor with motor', 'Height sensor at the pusher', 'Reject pusher', 'Photoelectric counting sensor at the exit'],
    theory: `## Sensors on a conveyor
- Photoelectric sensor: detects almost any object with a light beam. Dust on the lens can cause faults.
- Inductive sensor: detects metal only, at short range.
- Capacitive sensor: detects many materials, including liquids behind a thin wall.

To find tall boxes, a photoelectric beam is mounted above the height of a normal box. Only a tall box breaks it.

## Pulse for the pusher
The height sensor is on for a short and uncertain time. A pulse timer (TP) gives the pusher the same stroke time for each box.

If the pulse is too short, the pusher does not reach the box. If it is too long, the pusher may still be out when the next box arrives.

## Counting a batch
The counter counts good boxes at the exit. When the batch is full, C1.Q stops the conveyor and lights the lamp. Reset clears the counter for the next batch.

Count after the reject station. If you count before it, tall boxes are included in the batch.`,
    standards: ['IEC 61131-3:2025, program and function blocks', 'IEC 60947-5-2, proximity switches', 'ISO 13849-1, safety-related parts of control systems'],
    safety: ['Never reach into a running conveyor. Belts and rollers pull in hands, hair and sleeves.', 'Pushers move without warning. Real machines need guards and an emergency stop within reach.'],
    job: 'A packing line sends wrong batch sizes to customers. Complete the program so that every batch has exactly five good boxes and no tall ones.',
    steps: ['Start the conveyor and watch tall boxes pass to the exit.', 'Add a TP timer, T1 with 0.6 s, triggered by TallEye. Drive the pusher from T1.Q.', 'Add a CTU counter, C1 with preset 5, on CountEye, reset by Reset.', 'Stop the conveyor when the batch is complete, and light the lamp.', 'Run a batch. Reset and run a second one.', 'Run the acceptance tests and record the result.'],
    conclusionHint: 'Why is a pulse timer used for the pusher? Why is counting done after the reject station?',
    pre: [
      { q: 'Which sensor detects only metal objects?', o: ['Inductive', 'Capacitive', 'Photoelectric', 'Ultrasonic'], a: 0, why: 'It works with eddy currents in metal.' },
      { q: 'Which block counts boxes?', o: ['CTU', 'TON', 'TOF', 'TP'], a: 0, why: 'CTU is the up counter.' },
      { q: 'What does a TP block need to start its pulse?', o: ['A rising edge at its input', 'A falling edge at its input', 'An input that stays on for PT', 'A reset signal at its input'], a: 0, why: 'After the edge, the pulse runs for its full time.' }],
    quiz: [
      { q: 'The pusher pulse is set to 0.05 s. What is the likely result?', o: ['The pusher does not reach the box', 'The pusher rejects every box', 'The conveyor runs in reverse', 'The counter counts twice'], a: 0, why: 'The cylinder needs time to extend.' },
      { q: 'Tall boxes are included in the batch count. Which cause is most likely?', o: ['The count is taken before the reject station', 'The counter preset is set too high', 'The stop button is wired NC', 'The batch lamp has failed'], a: 0, why: 'Counting must follow rejection.' },
      { q: 'Which contact stops the conveyor when the batch is full?', o: ['An NC contact of C1.Q in the conveyor rung', 'An NO contact of C1.Q in the conveyor rung', 'An NC contact of Reset in the lamp rung', 'An NO contact of Belt in the counter rung'], a: 0, why: 'C1.Q turns on at 5, so its NC contact opens the rung.' },
      { q: 'The photoelectric sensor counts nothing, but its lamp is always on. What do you check first?', o: ['Dirt on the lens or a wrong alignment', 'The preset value of the counter', 'The rated power of the motor', 'The version of the PLC software'], a: 0, why: 'A blocked beam looks like an object that never leaves, so there is no new edge to count.' },
      { q: 'Clear glass bottles must be detected. Which sensor is a good choice?', o: ['A photoelectric sensor made for clear objects', 'An inductive sensor with a longer range', 'A mechanical switch on the motor shaft', 'A thermocouple beside the conveyor'], a: 0, why: 'Glass is not metal, and it blocks little light, so a special photoelectric type is used.' }],
    viva: [['What is a retro-reflective sensor?', 'A photoelectric sensor whose light is returned by a reflector. An object that breaks the beam is detected.'], ['What is the difference between PNP and NPN sensors?', 'A PNP output switches the positive supply to the PLC input. An NPN output switches the input to 0 V.'], ['Why does the conveyor use a seal-in circuit?', 'It keeps running after the start button is released and does not restart by itself after a power failure.'], ['How would you detect a jam?', 'Use a timer: if the exit sensor stays on, or no box arrives within a set time while the belt runs, raise an alarm.']]
  },
  {
    id: 'instrument-calibration', no: 'IA-06', module: 'Instrumentation and control', sim: 'instruments', icon: 'gauge', title: 'P&ID Tags and Transmitter Calibration', level: 'Beginner', minutes: 45,
    summary: 'Read instrument tags, then calibrate a 4-20 mA pressure transmitter.',
    objective: 'To identify instruments on a P&ID and to calibrate a pressure transmitter with a five-point test.',
    outcomes: ['Decode instrument tags such as PDT-101', 'Convert between process value and 4-20 mA', 'Carry out as-found and as-left tests', 'Correct zero and span errors and complete a calibration record'],
    apparatus: ['Interactive P&ID of a pressure loop', 'Simulated pressure transmitter, 0 to 10 bar, 4-20 mA', 'Reference pressure source', 'Reference milliammeter'],
    theory: `## Reading a tag
The first letter is the measured variable. The next letters give the function. The number is the loop.
- PT-101: Pressure Transmitter, loop 101
- PIC-101: Pressure Indicating Controller, loop 101
- PDT-205: Pressure Differential Transmitter, loop 205
- LSHH-300: Level Switch, High-High, loop 300

All instruments in one control loop share the same number.

## The 4-20 mA signal
4 mA is 0% of the range and 20 mA is 100%:

y = 4 + 16 × (value − low) ÷ (high − low), in mA

The signal starts at 4 mA, not 0. A reading of 0 mA therefore means a broken wire or a dead transmitter. Many transmitters signal a fault with a current below 3.6 mA or of 21 mA and above.

## Zero error and span error
- Zero error moves all readings up or down by the same amount.
- Span error grows with the measured value.

Always correct zero first at 0%, then span at 100%. Then check all points again.

## Five-point calibration
Apply 0, 25, 50, 75 and 100%, going up and then down. The difference between the up and down readings is hysteresis. The error is given in percent of span:

y = (measured mA − ideal mA) ÷ 16 × 100%

The first test, before any adjustment, is called as-found. The test after adjustment is called as-left. Both belong in the record.`,
    standards: ['ANSI/ISA-5.1-2024, instrumentation and control symbols and identification', 'NAMUR NE 43, signal levels for transmitter failure', 'IEC 60381-1, direct current signals for process control', 'ISO/IEC 17025, competence of calibration laboratories'],
    safety: ['Isolate and vent the pressure before you remove a transmitter.', 'Tell the control room and put the loop in manual before you start. A test signal can trip the plant.'],
    job: 'PT-101 is due for calibration. Complete a record with as-found and as-left data. The allowed error is ±0.5% of span.',
    steps: ['Tap each instrument on the P&ID and read its meaning. Decode two tags of your own.', 'As-found test: apply each pressure in the table and press Take reading, going up and then down.', 'Set 0% and adjust Zero until the error is near 0. Set 100% and adjust Span.', 'Switch to the as-left test and repeat all points.', 'Check that every error is within ±0.5% of span.', 'Record the observation.'],
    conclusionHint: 'What type of error did you find? What was the largest error before and after adjustment?',
    pre: [
      { q: 'What does a transmitter do?', o: ['Converts a measurement into a standard signal', 'Opens and closes a control valve', 'Stores the program of a PLC', 'Supplies compressed air to a cylinder'], a: 0, why: 'For example, pressure becomes 4 to 20 mA.' },
      { q: 'How many bar is 50% of a 0 to 10 bar range?', o: ['5 bar', '50 bar', '0.5 bar', '10 bar'], a: 0, why: 'Half of the range is 5 bar.' },
      { q: 'What does the letter T mean as the first letter of a tag?', o: ['Temperature', 'Time', 'Torque', 'Transmitter'], a: 0, why: 'As a first letter T is temperature. As a later letter it is transmitter.' }],
    quiz: [
      { q: 'A 0 to 10 bar transmitter gives 12 mA. What is the pressure?', o: ['5 bar', '6 bar', '7.5 bar', '12 bar'], a: 0, why: '(12 − 4) ÷ 16 = 50% of 10 bar.' },
      { q: 'What does the tag TIC-204 mean?', o: ['Temperature indicating controller, loop 204', 'Time input counter, loop 204', 'Temperature input current, loop 204', 'Transmitter for level control, loop 204'], a: 0, why: 'T = temperature, I = indicating, C = controller.' },
      { q: 'All readings are 0.2 mA too high, from 0% to 100%. Which error is this?', o: ['Zero error', 'Span error', 'Hysteresis', 'Random noise'], a: 0, why: 'A constant shift is a zero error.' },
      { q: 'Why does the signal start at 4 mA and not at 0 mA?', o: ['A broken wire can be told apart from 0%', 'The current is easier to round off', 'The transmitter uses no power at all', 'The cable can then be made of steel'], a: 0, why: '0 mA is never a valid reading. The 4 mA can also power the transmitter.' },
      { q: 'Why must as-found data be recorded before adjusting?', o: ['It shows how wrong the plant readings were', 'It makes the adjustment more accurate', 'It removes the need for as-left data', 'It lowers the hysteresis of the sensor'], a: 0, why: 'It shows whether past measurements can be trusted and whether the interval is right.' }],
    viva: [['What is the difference between accuracy and repeatability?', 'Accuracy is how close a reading is to the true value. Repeatability is how close repeated readings are to each other.'], ['What is a live zero?', 'A signal that is not zero at 0% of the range, such as 4 mA.'], ['What is a two-wire transmitter?', 'It takes its power from the same two wires that carry the 4-20 mA signal.'], ['Why do we test going up and coming down?', 'To find hysteresis, which cannot be seen in one direction only.']]
  },
  {
    id: 'pid-control', no: 'IA-07', module: 'Instrumentation and control', sim: 'pid', icon: 'wave', title: 'PID Control and Tuning', level: 'Advanced', minutes: 60,
    summary: 'Tune a controller for temperature, flow or level and measure its response.',
    objective: 'To study the effect of P, I and D action and to tune a control loop using a step test.',
    outcomes: ['Explain what P, I and D each do', 'Find process gain, time constant and dead time from a step test', 'Calculate starting values with a tuning rule', 'Compare overshoot, settling time and total error'],
    apparatus: ['Simulated process with dead time: oven, flow line or tank', 'PID controller with auto and manual modes', 'Trend recorder', 'Load disturbance'],
    theory: `## The control loop
The controller compares the process value (PV) with the set point (SP) and changes its output (OP) to a valve or heater. This lab uses the ISA standard form:

output = Kc × ( e + (1 ÷ Ti) ∫ e dt + Td × de/dt )

- P reacts to the present error. With P alone an offset usually remains after a load change.
- I adds up past error and removes the offset. Too much I causes oscillation.
- D reacts to how fast the value changes. It calms slow processes but amplifies noise.

## Step test
Put the controller in manual and change the output by a known step. Read three numbers from the trend:
- Process gain K: change in PV (% of range) ÷ change in OP (%)
- Dead time L: time before PV starts to move
- Time constant T: time from the start of movement until 63% of the total change

## Tuning rules
- Ziegler-Nichols reaction curve (PID): Kc = 1.2·T ÷ (K·L), Ti = 2·L, Td = 0.5·L. Fast, but with a lot of overshoot.
- Lambda tuning (PI): Kc = T ÷ (K·4·L), Ti = T. Slower and smooth.

A rule gives a starting point. Fine tuning follows.

## Integral windup
If the output is at its limit, the integral must stop adding up. Otherwise the loop overshoots badly when it recovers. This controller has anti-windup.`,
    standards: ['ISA standard form of the PID equation', 'ANSI/ISA-5.1-2024, symbols for controllers', 'IEC 61511, for loops that also have a safety function'],
    safety: ['Get permission before a step test on a running plant, and agree on safe limits.', 'Control loops do not replace safety trips. High temperature needs an independent trip.'],
    job: 'Operators complain that an oven overshoots after each set point change. Retune it so that overshoot is below 10% without making it slow.',
    steps: ['Choose Oven temperature. Press Step set point with the default settings and record the result.', 'Set Ti to 0 (off) and press Load change. Notice the offset.', 'Restart. Go to manual, change the output by 10% and find K, L and T from the trend.', 'Enter K, L and T, choose a tuning rule and apply the values.', 'Return to auto and press Step set point. Record the result for both rules.', 'Fine-tune to get an overshoot below 10%. Record your best settings.'],
    conclusionHint: 'What did each of P, I and D change? Which settings gave the best result, and by what measure?',
    pre: [
      { q: 'What is the set point?', o: ['The value we want', 'The value we measure', 'The output to the valve', 'The error of the sensor'], a: 0, why: 'The measured value is the process value.' },
      { q: 'SP is 100 °C and PV is 92 °C. What is the error SP − PV?', o: ['8 °C', '−8 °C', '192 °C', '0.92 °C'], a: 0, why: '100 − 92 = 8.' },
      { q: 'What is dead time?', o: ['Delay before PV starts to react', 'Time when the plant is shut down', 'Time to reach 63% of the change', 'Delay between two alarms'], a: 0, why: 'For example, the time for hot water to travel along a pipe.' }],
    quiz: [
      { q: 'Which action removes the steady offset?', o: ['Integral', 'Proportional', 'Derivative', 'None of these'], a: 0, why: 'It keeps changing the output until the error is zero.' },
      { q: 'A loop oscillates with growing swings. What is the best first step?', o: ['Reduce Kc', 'Increase Kc', 'Reduce Ti', 'Raise the set point'], a: 0, why: 'Too much gain makes a loop unstable. Reducing Ti would make it worse.' },
      { q: 'In the standard form, what does a smaller Ti do?', o: ['Makes integral action stronger', 'Makes integral action weaker', 'Turns derivative action off', 'Has no effect on the loop'], a: 0, why: 'Ti is in the denominator.' },
      { q: 'A step test gives K = 0.8, T = 60 s, L = 10 s. What is Kc by lambda tuning, T ÷ (K·4·L)?', o: ['1.9', '9', '0.5', '7.5'], a: 0, why: '60 ÷ (0.8 × 40) = 1.875.' },
      { q: 'Why is derivative action often left off in flow loops?', o: ['The flow signal is noisy', 'The flow signal is very slow', 'Flow has no set point', 'Flow valves have no limits'], a: 0, why: 'D amplifies fast noise and moves the valve without need.' }],
    viva: [['What is the difference between auto and manual mode?', 'In auto the controller sets the output. In manual the operator sets it.'], ['What is bumpless transfer?', 'Changing from manual to auto without a jump in the output.'], ['What is integral windup?', 'The integral keeps growing while the output is at its limit, which causes a large overshoot later.'], ['What is cascade control?', 'The output of one controller is the set point of a second, faster controller.']]
  },
  {
    id: 'electro-pneumatics', no: 'IA-08', module: 'Pneumatics and drives', sim: 'plc-pneumatic', icon: 'cylinder', title: 'Electro-Pneumatic Sequencing', level: 'Intermediate', minutes: 55,
    summary: 'Run two cylinders in the order A+ B+ B− A− with a step sequence.',
    objective: 'To control two double-acting cylinders in a clamp-and-stamp sequence using limit switches and memory steps.',
    outcomes: ['Read a sequence written as A+ B+ B− A−', 'Explain a 5/2 double-solenoid valve', 'Program a step sequence with set and reset', 'Calculate cylinder force'],
    apparatus: ['Simulated PLC', 'Two double-acting cylinders: A clamps, B stamps', 'Two 5/2 directional valves with double solenoids', 'Four limit switches: a0, a1, b0, b1'],
    theory: `## Cylinders and valves
A double-acting cylinder is moved by air in both directions. A 5/2 valve has 5 ports and 2 positions. One position extends the cylinder and the other retracts it.

A double-solenoid valve stays in its last position when both coils are off. A short pulse is enough to move it. If both coils are on together, the valve does not know which way to move.

## Sequence notation
A+ means cylinder A extends. A− means it retracts. The sequence A+ B+ B− A− is: clamp, stamp, lift the stamp, unclamp.

Limit switch a0 is on when A is home and a1 when A is fully extended. The same holds for b0 and b1.

## Why memory steps are needed
After B+ the program must retract B. After B− it must retract A. At both moments a1 is on. The limit switches alone cannot tell where the machine is in the cycle.

Each step therefore has its own memory bit, M1 to M4. One step is active at a time:
- When the step is done, set the next step.
- The next step clears the step before it.
- Outputs are driven only by the step bits.

## Force
Force = pressure × piston area. At 6 bar (0.6 MPa), a 50 mm piston gives 0.6 × 1963 mm² = 1178 N when extending. When retracting, the rod takes away part of the area, so the force is lower.`,
    standards: ['ISO 1219-1:2012, graphical symbols for fluid power', 'ISO 4414, safety rules for pneumatic systems', 'IEC 60848, GRAFCET specification language for sequences'],
    safety: ['Vent the system before you touch it. A cylinder can move even when the electric supply is off.', 'Keep hands out of the clamp and stamp area. Real machines need guards or a two-hand control.', 'Wear eye protection near compressed air.'],
    job: 'A stamping station stops with the part still clamped. The sequence is half finished. Complete steps 3 and 4 and prove that one press gives one full cycle.',
    steps: ['Press Start. The station clamps, stamps, and then stays there.', 'Add rungs for step 3: set M3 when M2 and b1 are on, and reset M2 when M3 is on.', 'Add rungs for step 4 in the same way, using b0.', 'End the cycle: reset M4 when a0 is on.', 'Drive Y4 from M3 and Y2 from M4.', 'Run the acceptance tests and record the result.', 'Use the force calculator for a 40 mm cylinder.'],
    conclusionHint: 'Why can limit switches alone not control this sequence? What does a double-solenoid valve do when the power fails?',
    pre: [
      { q: 'What does a double-acting cylinder use to retract?', o: ['Compressed air', 'A spring only', 'Its own weight only', 'An electric motor'], a: 0, why: 'Air moves it in both directions.' },
      { q: 'What does 5/2 mean for a valve?', o: ['5 ports and 2 positions', '5 positions and 2 ports', '5 bar and 2 outlets', '5 coils and 2 springs'], a: 0, why: 'The first number is ports, the second is positions.' },
      { q: 'What is a usual working pressure in factory compressed air systems?', o: ['About 6 bar', 'About 0.1 bar', 'About 200 bar', 'About 1000 bar'], a: 0, why: 'Around 6 bar is common. Hydraulics work at much higher pressures.' }],
    quiz: [
      { q: 'What does A+ B+ B− A− describe?', o: ['Clamp, stamp, lift, unclamp', 'Stamp, clamp, unclamp, lift', 'Clamp, unclamp, stamp, lift', 'Both cylinders moving together'], a: 0, why: 'A is the clamp and B is the stamp.' },
      { q: 'Both coils of a double-solenoid valve are off. What does the valve do?', o: ['It stays in its last position', 'It returns to the middle', 'It always retracts the cylinder', 'It releases all the air'], a: 0, why: 'It works like a memory.' },
      { q: 'Why does the program use step bits?', o: ['The same switch state occurs at different steps', 'The cylinders have no limit switches fitted', 'The valves need more current to operate', 'The PLC cannot read four inputs at once'], a: 0, why: 'With a1 and b0 on, the machine may be before or after stamping.' },
      { q: 'What is the extending force of a cylinder with a 20 cm² piston at 6 bar?', o: ['1200 N', '120 N', '12 N', '12000 N'], a: 0, why: '0.6 MPa × 2000 mm² = 1200 N.' },
      { q: 'Limit switch b1 fails and stays off. Where does the machine stop?', o: ['Clamped, with the stamp down', 'Unclamped, with the stamp up', 'Clamped, with the stamp up', 'Before the clamp has moved'], a: 0, why: 'Step 2 waits for b1 and never ends.' }],
    viva: [['What is the difference between single and double solenoid valves?', 'A single-solenoid valve returns by spring when the power is off. A double-solenoid valve keeps its position.'], ['What does an FRL unit do?', 'It filters the air, regulates the pressure and, where needed, adds oil.'], ['How is cylinder speed adjusted?', 'With one-way flow control valves, usually on the exhaust side.'], ['Why is the retracting force lower?', 'The piston rod reduces the area on which the air acts.']]
  },
  {
    id: 'motor-starting-vfd', no: 'IA-09', module: 'Pneumatics and drives', sim: 'drives', icon: 'drive', title: 'Motor Starting and VFD Control', level: 'Intermediate', minutes: 50,
    summary: 'Compare direct, star-delta and VFD starting of a 7.5 kW motor.',
    objective: 'To compare the starting current, starting torque and running power of an induction motor with three starting methods.',
    outcomes: ['Explain why starting current is high', 'Choose a suitable changeover time for star-delta', 'Explain speed control with constant V/f', 'Estimate energy saving on a fan'],
    apparatus: ['Simulated motor: 7.5 kW, 415 V, 50 Hz, 4 poles', 'Direct on-line starter, star-delta starter and VFD', 'Load: fan or conveyor', 'Current and speed recorder'],
    theory: `## Starting current
At standstill the rotor sees the full rotating field and the motor draws several times its rated current. This can dip the supply voltage and heats the winding.

Synchronous speed = 120 × frequency ÷ poles. For 50 Hz and 4 poles it is 1500 rpm. The motor runs slightly slower. The difference is called slip.

## Three methods
- Direct on-line (DOL): full voltage at once. Simple, with high current and high torque.
- Star-delta: the winding is first connected in star, which gives 58% of the voltage to each phase. Line current and torque both drop to one third. After some seconds it changes to delta.
- Variable frequency drive (VFD): frequency and voltage rise together. The current stays low and the speed can be controlled.

## Star-delta changeover
If you change over too early, the motor is still slow and the current jumps almost to the DOL value. If the load needs high torque from standstill, such as a full conveyor, the star connection may not start it at all.

## Energy on fans and pumps
Fan torque rises with the square of speed, and power with the cube. At 80% speed a fan needs about half the power. This is the main reason for using VFDs on fans and pumps.

## About this model
The currents are calculated from the per-phase equivalent circuit of the motor. Very short switching peaks, which occur in real changeovers, are not included. In real panels the changeover peak can be higher.`,
    standards: ['IEC 60034-1 and IEC 60034-30-1, rotating machines and efficiency classes', 'IEC 60947-4-1, starters', 'IEC 61800-5-1, safety of adjustable speed drives'],
    safety: ['Wait for the time given on the VFD before opening it. Its capacitors stay charged after switch-off.', 'Never place a contactor in the motor cable of a running VFD and switch it.', 'Check the direction of rotation before you couple the load.'],
    job: 'A site has weak supply and the lights dip when a 7.5 kW fan starts. Recommend a starting method, with measured figures to support it.',
    steps: ['Select Fan and Direct on-line. Press Start motor and record peak current and start time.', 'Select Star-delta with a 4 s changeover. Record the result.', 'Change over at 1 s. Compare the second current peak.', 'Select Conveyor and try star-delta again. What happens in star?', 'Select VFD at 50 Hz and record. Then run the fan at 40 Hz and compare the power.', 'Record your recommendation in the notes.'],
    conclusionHint: 'Which starter do you recommend for the fan and which for the conveyor? Support it with your readings.',
    pre: [
      { q: 'What is the synchronous speed of a 4-pole motor at 50 Hz?', o: ['1500 rpm', '3000 rpm', '1000 rpm', '750 rpm'], a: 0, why: '120 × 50 ÷ 4 = 1500.' },
      { q: 'What does VFD stand for?', o: ['Variable frequency drive', 'Voltage fault detector', 'Variable friction device', 'Vacuum flow damper'], a: 0, why: 'It controls speed through frequency.' },
      { q: 'What is slip?', o: ['Rotor speed being lower than field speed', 'A belt sliding on its pulley', 'A loss of one supply phase', 'A fault in the bearing'], a: 0, why: 'Slip is needed to produce torque.' }],
    quiz: [
      { q: 'Compared with DOL, what is the starting torque in star?', o: ['One third', 'One half', 'The same', 'Three times'], a: 0, why: 'Torque follows the square of the voltage: (1 ÷ √3)² = 1/3.' },
      { q: 'A star-delta starter changes over too early. What do you see?', o: ['A high current peak in delta', 'A lower supply frequency', 'A motor that runs in reverse', 'A steady current of zero'], a: 0, why: 'The motor is still slow, so it draws a high current at full voltage.' },
      { q: 'A fan runs at 80% speed. About how much power does it need?', o: ['51% of full power', '80% of full power', '64% of full power', '20% of full power'], a: 0, why: '0.8³ = 0.512.' },
      { q: 'Why does a VFD change voltage together with frequency?', o: ['To keep the magnetic flux constant', 'To keep the current at zero', 'To change the number of poles', 'To reverse the phase order'], a: 0, why: 'Low frequency with full voltage would saturate the iron and raise the current.' },
      { q: 'A loaded conveyor does not move in star. What is the best solution?', o: ['Use a VFD or a starter with enough torque', 'Wait longer in the star connection', 'Use a smaller fuse in the supply', 'Remove the overload relay'], a: 0, why: 'Waiting does not help, because the torque in star is below the load torque.' }],
    viva: [['Which motors can be used with a star-delta starter?', 'Motors with six terminals whose winding is rated for the line voltage in delta.'], ['What is a soft starter?', 'It raises the voltage gradually with thyristors. It does not change the frequency.'], ['Why must the changeover have a short pause?', 'So that the star contactor opens before the delta contactor closes. Otherwise there is a short circuit.'], ['What limits a motor at low speed on a VFD?', 'Its own fan turns slowly, so cooling is poor. A separate fan may be needed.']]
  },
  {
    id: 'fault-finding', no: 'IA-10', module: 'Pneumatics and drives', sim: 'fault', icon: 'meter', title: 'Control Circuit Fault Finding', level: 'Intermediate', minutes: 45,
    summary: 'Use a multimeter to find a hidden fault in a 24 V motor control circuit.',
    objective: 'To find faults in a motor control circuit with a logical method and the fewest measurements.',
    outcomes: ['Read a control circuit diagram', 'Measure voltage across an open contact', 'Use the half-split method', 'Use resistance measurement safely'],
    apparatus: ['Simulated 24 V DC motor control circuit', 'Digital multimeter: volts and ohms', 'Fault generator with 8 faults'],
    theory: `## The circuit
24 V passes through fuse F1, emergency stop S0, overload contact F2 (95-96), stop button S1 and start button S2 to the coil of contactor K1. Auxiliary contact K1 (13-14) holds the circuit after S2 is released.

## Voltage rule
- Across a closed contact you measure about 0 V.
- Across the only open point in a circuit you measure the full supply, 24 V.

So the fault is where 24 V appears across something that should be closed. Remember to hold the start button while you test, or S2 is also open.

## Half-split method
Do not check each point in order. Measure in the middle. If voltage is present there, the fault is after that point. If not, it is before. Each measurement removes about half of the circuit.

## Resistance
Measure resistance only with the power off. A closed contact shows about 0 Ω, an open one shows OL (over limit). A healthy coil shows its winding resistance, here about 190 Ω.

## Work in order
- Ask the operator what happened.
- Look for burnt parts, loose wires and trip flags.
- Measure and isolate the fault.
- Repair, then find out why it failed.
- Test all functions and write a report.`,
    standards: ['IEC 60204-1, electrical equipment of machines', 'IEC 61010-1, safety of measuring instruments', 'IEC 61082-1, preparation of circuit diagrams', 'IEC 81346, reference designations'],
    safety: ['Prove the meter on a known live source before and after testing for dead.', 'Use a meter and leads with the correct category for the installation.', 'Never replace a fuse with a larger one. Never bridge an emergency stop to get a machine running.'],
    job: 'The operator reports: "The motor does not start" or "It stops when I let go of the button". Find the cause of three faults with as few measurements as you can.',
    steps: ['Press New fault. Hold the start button and watch whether the contactor closes.', 'Place the black lead on 0 V and the red lead in the middle of the circuit. Hold the start button with the latch switch.', 'Decide which half has the fault and measure again.', 'Confirm by measuring across the suspected part: 24 V means it is open.', 'Turn the power off and confirm with the ohm range.', 'Select your diagnosis and press Submit. Record the result.', 'Repeat with two more faults.'],
    conclusionHint: 'How many measurements did you need? How did the half-split method help?',
    pre: [
      { q: 'What does a voltmeter show across a closed switch in a working circuit?', o: ['About 0 V', 'The full supply voltage', 'Half of the supply voltage', 'A negative voltage'], a: 0, why: 'A closed contact has almost no resistance.' },
      { q: 'When may you measure resistance?', o: ['Only with the power off', 'Only with the power on', 'At any time you like', 'Only while the motor runs'], a: 0, why: 'A live circuit gives wrong readings and can damage the meter.' },
      { q: 'What does OL usually mean on an ohmmeter?', o: ['Open circuit', 'Short circuit', 'Low battery', 'Overloaded motor'], a: 0, why: 'The resistance is above the measuring range.' }],
    quiz: [
      { q: 'With start held, you measure 24 V across the stop button. What does this mean?', o: ['The stop button contact is open', 'The stop button is working well', 'The fuse has blown', 'The coil is short-circuited'], a: 0, why: 'A closed contact would show about 0 V.' },
      { q: 'The motor runs only while the start button is held. Which part do you check?', o: ['Auxiliary contact K1 13-14', 'Fuse F1', 'Coil of contactor K1', 'Emergency stop S0'], a: 0, why: 'The holding path is missing. The others would prevent starting.' },
      { q: 'A circuit has 8 possible fault points. How many half-split tests find the fault?', o: ['3', '8', '4', '1'], a: 0, why: '8 → 4 → 2 → 1.' },
      { q: 'You measure 24 V across the coil, but the contactor does not close. What is likely?', o: ['The coil is open circuit', 'The fuse has blown', 'The stop button is open', 'The overload has tripped'], a: 0, why: 'Voltage reaches the coil, so everything before it is good.' },
      { q: 'The same fuse blows again after replacement. What should you do?', o: ['Find the cause of the high current', 'Fit a fuse of a higher rating', 'Join the fuse holder with wire', 'Replace the fuse once more'], a: 0, why: 'The fuse is a symptom. A larger fuse removes the protection.' }],
    viva: [['What is lockout and tagout?', 'The energy source is locked off and labelled, so that nobody can switch it on while work is going on.'], ['Why hold the start button during voltage tests?', 'Otherwise S2 is open and voltage never reaches the points after it.'], ['What do the numbers 13-14 and 95-96 mean?', '13-14 is a normally open auxiliary contact. 95-96 is the normally closed contact of an overload relay.'], ['What goes into a fault report?', 'Symptom, cause, repair, parts used, downtime and how to prevent it from happening again.']]
  },
  {
    id: 'scada-alarms', no: 'IA-11', module: 'SCADA and Industry 4.0', sim: 'scada', icon: 'screen', title: 'SCADA, HMI and Alarm Management', level: 'Intermediate', minutes: 45,
    summary: 'Operate a pumping station, handle alarms and remove nuisance alarms.',
    objective: 'To operate a process from an HMI screen, respond to alarms and improve alarm settings.',
    outcomes: ['Name the parts of a SCADA system', 'Handle an alarm: read, acknowledge, act', 'Use deadband and delay to reduce nuisance alarms', 'Judge a screen design'],
    apparatus: ['Simulated tank with a duty pump and a standby pump', 'HMI screen with trend and alarm list', 'Alarm settings: limits, deadband and delay'],
    theory: `## SCADA and HMI
SCADA stands for Supervisory Control and Data Acquisition. A typical system has:
- Field devices: sensors, valves, motors
- PLCs or RTUs that control locally
- A network
- SCADA servers that collect, store and display data
- HMI screens for the operators

If the SCADA server fails, the PLC keeps controlling the plant.

## Good screens
High-performance screens use grey backgrounds and few colours. Bright colour is kept for abnormal conditions, so an alarm is seen at once. Trends show where a value is going, not only where it is.

## What is an alarm?
An alarm tells the operator about an abnormal condition that needs a timely response. If no action is needed, it is not an alarm; it is an event for the log.

An alarm has states:
- Unacknowledged: active, not yet seen
- Acknowledged: seen by the operator, still active
- Returned: back to normal, but never acknowledged

Acknowledging does not solve the problem. It only says "I have seen it".

## Nuisance alarms
A noisy signal near a limit makes the alarm come and go many times. This is called chattering. Two settings help:
- Deadband: the value must move back by this amount before the alarm clears.
- On-delay: the value must stay beyond the limit for this time before the alarm appears.

Too much of either hides real problems.`,
    standards: ['ANSI/ISA-18.2 and IEC 62682, management of alarm systems', 'ANSI/ISA-101.01, human-machine interfaces', 'IEC 62443, security for industrial automation systems'],
    safety: ['Never silence or disable an alarm without permission and a record.', 'Remote starting can injure people on site. Check local status and lockout first.', 'Keep control networks separate from the internet and office network.'],
    job: 'You are the operator on shift. Keep the tank between 30% and 85% for three simulated minutes. Pump 1 will give trouble.',
    steps: ['Press Start shift. Watch the level and the trend.', 'When an alarm appears, read it, acknowledge it, then act. Start pump 2 if pump 1 trips.', 'At the end, read your shift report and record it.', 'Go to Alarm tuning. Run the noise test with deadband 0 and delay 0. Count the alarms.', 'Raise the deadband, then the delay, and repeat. Record your best settings.', 'Check that the real high level is still reported.'],
    conclusionHint: 'How did you respond to the pump trip? Which alarm settings removed the chattering without hiding the real alarm?',
    pre: [
      { q: 'What does HMI stand for?', o: ['Human-machine interface', 'High-memory input', 'Heavy machine indicator', 'Hybrid motor inverter'], a: 0, why: 'It is the screen between the operator and the machine.' },
      { q: 'What does a trend show?', o: ['How a value changes over time', 'The list of spare parts', 'The wiring of a panel', 'The names of the operators'], a: 0, why: 'It helps to see a problem before it becomes an alarm.' },
      { q: 'What should an operator do first when an alarm appears?', o: ['Read what it says', 'Turn the sound off for ever', 'Restart the computer', 'Call the software supplier'], a: 0, why: 'The right action depends on the message.' }],
    quiz: [
      { q: 'What does acknowledging an alarm mean?', o: ['The operator has seen it', 'The problem is solved', 'The alarm is deleted', 'The plant is shut down'], a: 0, why: 'The cause still has to be corrected.' },
      { q: 'An alarm appears 40 times in 5 minutes near its limit. What is this called?', o: ['Chattering', 'Shelving', 'Trending', 'Polling'], a: 0, why: 'Deadband or delay can stop it.' },
      { q: 'High alarm limit 85%, deadband 3%. At which level does the alarm clear?', o: ['Below 82%', 'Below 85%', 'Below 88%', 'Below 80%'], a: 0, why: '85 − 3 = 82.' },
      { q: 'Why do modern HMI screens use a grey background?', o: ['So that abnormal colours stand out', 'So that the screen uses less memory', 'So that old monitors can show it', 'So that operators work more slowly'], a: 0, why: 'Colour is kept for what needs attention.' },
      { q: 'The SCADA server fails. What happens to the pumps controlled by a PLC?', o: ['The PLC keeps controlling them', 'They all stop at the same moment', 'They all run at the highest speed', 'They change over to manual by hand'], a: 0, why: 'Control is local. Only the display and data collection are lost.' }],
    viva: [['What is the difference between a PLC and SCADA?', 'The PLC controls the machine in real time. SCADA supervises, stores data and shows it to people.'], ['What is an alarm flood?', 'So many alarms in a short time that the operator cannot handle them.'], ['What is a historian?', 'A database that stores process values over time.'], ['What makes a good alarm message?', 'It says what is wrong, where, how urgent it is and what to do.']]
  },
  {
    id: 'industrial-communication', no: 'IA-12', module: 'SCADA and Industry 4.0', sim: 'modbus', icon: 'network', title: 'Modbus and MQTT Communication', level: 'Advanced', minutes: 50,
    summary: 'Build Modbus frames byte by byte, then send plant data with MQTT.',
    objective: 'To read and write PLC data with Modbus RTU and to publish plant data with MQTT topics.',
    outcomes: ['Build and decode a Modbus RTU frame', 'Explain exception codes and CRC errors', 'Scale raw register values', 'Use MQTT topics and wildcards'],
    apparatus: ['Simulated Modbus device with live registers', 'Frame builder and decoder', 'Line noise switch', 'Simulated MQTT broker'],
    theory: `## Modbus RTU
Modbus uses one master (client) and one or more slaves (servers). The slave speaks only when asked. A request to read holding registers has 8 bytes:
- Slave address: 1 byte
- Function code: 1 byte
- Start address: 2 bytes
- Number of registers: 2 bytes
- CRC: 2 bytes, low byte first

## Common function codes
- 03: read holding registers (read and write data)
- 04: read input registers (read-only data)
- 06: write one holding register

## Register numbers and addresses
Manuals often write 40001 for the first holding register. In the frame its address is 0. This difference of one is the most common mistake.

## Scaling
A register is a whole number from 0 to 65535. A level of 52.3% is sent as 523, with a scale of 0.1.

## Errors
- CRC does not match: the device ignores the frame, and the master sees a timeout.
- Exception 01: function not supported
- Exception 02: address does not exist
- Exception 03: value not allowed

In an exception answer the function code has 128 (80 hex) added.

## MQTT
In MQTT, devices publish messages to a topic such as plant/tank1/level. A broker passes them to everyone who has subscribed. The sender does not need to know the receivers. This suits Industry 4.0, where many systems need the same data.
- + replaces one level: plant/+/level
- # replaces all remaining levels: plant/#

OPC UA is a third common choice. It also describes the meaning of the data and has built-in security.`,
    standards: ['Modbus Application Protocol Specification, Modbus Organization', 'ISO/IEC 20922, MQTT 3.1.1', 'IEC 62541, OPC UA', 'IEC 62443, industrial security'],
    safety: ['Basic Modbus has no password and no encryption. Anyone on the network can write to the device.', 'Test writing on a simulator or an isolated device first. A wrong write can start a machine.', 'Use TLS and user accounts for MQTT on a real plant.'],
    job: 'Connect a new level controller to SCADA. Read the level, change its set point to 65%, and explain to the customer why address 40002 did not answer as expected.',
    steps: ['Read 1 holding register from address 0. Compare the raw value with the level shown.', 'Read input registers 0 to 2 with function 04.', 'Write 650 to address 1 with function 06. Watch the set point change.', 'Read address 20. Note the exception code.', 'Turn on line noise and send again. Note what the master sees.', 'In MQTT, subscribe with plant/+/level and then plant/#. Compare the messages.', 'Record at least three observations.'],
    conclusionHint: 'How is a raw register value scaled? What is the difference between a CRC error and an exception? When is MQTT the better choice?',
    pre: [
      { q: 'What is decimal 10 in hexadecimal?', o: ['0A', '10', 'A0', '0F'], a: 0, why: 'Hexadecimal digits go from 0 to 9 and then A to F.' },
      { q: 'How many bits are in one byte?', o: ['8', '4', '16', '10'], a: 0, why: 'One byte is two hexadecimal digits.' },
      { q: 'What is RS-485?', o: ['An electrical standard for serial wiring', 'A type of Modbus register', 'A brand of temperature sensor', 'A programming language for PLCs'], a: 0, why: 'Modbus RTU usually runs on an RS-485 two-wire bus.' }],
    quiz: [
      { q: 'A manual says the level is in register 40001. Which address goes into the frame?', o: ['0', '1', '40001', '40000'], a: 0, why: 'The number 4 shows the type, and counting in the frame starts at 0.' },
      { q: 'A register reads 523 with a scale of 0.1 %. What is the value?', o: ['52.3%', '5.23%', '523%', '5230%'], a: 0, why: '523 × 0.1 = 52.3.' },
      { q: 'The device answers with function code 83 hex. What does it mean?', o: ['An exception to function 03', 'A successful answer to function 03', 'A request for 83 registers', 'A CRC error in the request'], a: 0, why: '03 + 80 hex = 83 hex.' },
      { q: 'What does a slave do when the CRC is wrong?', o: ['It sends no answer', 'It sends exception 02', 'It repairs the frame', 'It writes the value anyway'], a: 0, why: 'The master notices only a timeout.' },
      { q: 'Which filter receives plant/tank1/level and plant/tank2/level, but not plant/tank1/temp?', o: ['plant/+/level', 'plant/#', 'plant/tank1/#', 'plant/+/+'], a: 0, why: '+ stands for exactly one level of the topic.' }],
    viva: [['How many slaves can be addressed in Modbus RTU?', 'Addresses 1 to 247. The number on one RS-485 segment is lower and depends on the drivers.'], ['Why does an RS-485 line need termination resistors?', 'They prevent signal reflections at the two ends of the cable.'], ['What is the difference between polling and publishing?', 'With polling the master asks again and again. With publishing the device sends data when there is something new.'], ['What is a retained message in MQTT?', 'The broker keeps the last message of a topic and gives it to new subscribers at once.']]
  }
];
