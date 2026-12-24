/* content.js - all teaching text for the Module 1 lab, in one place.
   theory markup: "## heading", "- list item", blank line = new paragraph.
   quiz answer = index of the correct option (0 = first). Options are shuffled on screen. */
window.LAB_CONTENT = [
  {
    id: 'scammer', sim: 'scammer', icon: 'shield', title: 'Beat the Scammer', lesson: '1.1', lessonTitle: "You've Already Used AI Today", lessonUrl: '../lesson-1.1.html', minutes: 15,
    summary: 'Block scam messages with your own rules, then see what happens when the scammers change their words.',
    objective: 'To compare fixed rules with a system that learns from examples, before and after the messages change.',
    outcomes: ['Explain the difference between writing rules and learning from examples', 'Show why fixed rules fail when the world changes', 'Explain why an AI needs new, correctly labelled examples'],
    theory: `In a traditional program, a person writes every rule. "If the message says lottery, block it" is a rule.

An AI is not given the rules. It gets examples that are already marked Scam or Normal, and it works out which words point to a scam.

Scammers do not stand still. They write "l0ttery", or invent a new story. In this experiment you will fight them both ways.`,
    predict: { q: 'When the scammers change their words, what will happen to your rules and the AI?', o: ['Only my rules will fail', 'Only the AI will fail', 'Both will get worse', 'Both will be fine'] },
    steps: ['Make your prediction.', 'Read the ten labelled messages and add up to 12 scam words to your list.', 'Press "Train the AI and test both". Compare the two scores and record the observation.', 'Press "Test both on week 2" and see how the scores change. Record it.', 'Label the new messages, then train the AI again. Record the new result.'],
    hint: 'Good first words are the ones you see again and again in scams: free, win, won, prize, cash, claim, click, offer. Open "See every message" to find what your rules missed.',
    conclusionHint: 'Why did your rules fail in week 2? What did the AI need before it could recover?',
    quiz: [
      { q: 'Your rule blocks the word "lottery". Why does "l0ttery" get through?', o: ['It does not match the word in the rule', 'It is not really a scam message', 'The rule needs a faster computer', 'The rule has learned to ignore it'], a: 0, why: 'A fixed rule does only what it says. A changed spelling is a different word to it.' },
      { q: 'How did the AI find out which words point to a scam?', o: ['From messages already marked scam or normal', 'From a list of words typed by a programmer', 'By asking the people who sent the messages', 'By searching for each word on the internet'], a: 0, why: 'It learned from labelled examples.' },
      { q: 'What happened to the AI when the new tricks arrived, before it was trained again?', o: ['It got worse, as it had never seen them', 'It got better without any help at all', 'It changed its own examples to fit', 'It stopped giving any answers'], a: 0, why: 'An AI also struggles with things that are missing from its examples. It does not update itself here.' },
      { q: 'What is the best way to help the AI recover?', o: ['Train it again with new labelled examples', 'Turn it off and on again', 'Give it the old examples once more', 'Make the messages shorter'], a: 0, why: 'New examples let it learn the new patterns.' },
      { q: 'You label many scams as "normal" by mistake. What will the AI do?', o: ['Learn your mistakes', 'Correct your labels', 'Ignore those messages', 'Refuse to be trained'], a: 0, why: 'The AI trusts the labels it is given.' }
    ]
  },
  {
    id: 'takeoff', sim: 'takeoff', icon: 'dials', title: 'Why AI Took Off', lesson: '1.2', lessonTitle: 'The AI Story in 7 Big Moments', lessonUrl: '../lesson-1.2.html', minutes: 10,
    summary: 'Turn up data, computing power and the algorithm. Find out which ones you need to reach 90%.',
    objective: 'To find out how data, computing power and algorithms work together in training an AI.',
    outcomes: ['Name the three things behind the recent growth of AI', 'Show that one strong ingredient is not enough', 'Change one setting at a time to make a fair comparison'],
    theory: `The idea of AI is more than 75 years old. It became powerful only when three things came together:

- Data: many examples to learn from.
- Computing power: fast chips that can go through the examples many times.
- Better algorithms: smarter ways to learn, such as neural networks with many layers.

Here you control all three. Your model must separate two groups of dots that are twisted around each other. Its score comes from dots it has never seen.`,
    predict: { q: 'Which one do you need most to reach 90%?', o: ['Data', 'Computing power', 'Better algorithm', 'All three together'] },
    steps: ['Make your prediction.', 'Leave all three controls at the lowest setting and press Train. Record the observation.', 'Raise only one control to the highest setting and train again. Then try each of the others alone.', 'Now raise two controls, then all three.', 'Record the setting that reaches 90%.'],
    hint: 'Change one thing at a time and look at the table of tries. A straight line can never follow a twisted shape, however much data you give it.',
    conclusionHint: 'What happened when only one control was high? Why do you think AI grew so fast in recent years, and not in 1956?',
    quiz: [
      { q: 'Which three things came together to make AI powerful?', o: ['Data, computing power and better algorithms', 'Robots, films and mobile games', 'Keyboards, printers and larger screens', 'Passwords, websites and email'], a: 0, why: 'All three grew, and each one makes the others more useful.' },
      { q: 'You gave the straight-line model lots of data and power. Why was its score still low?', o: ['A straight line cannot follow a twisted shape', 'It had seen too many examples', 'The computer had become too fast', 'The dots moved during training'], a: 0, why: 'The algorithm was too simple for the pattern.' },
      { q: 'Why did the neural network score low with only 20 examples?', o: ['It had too little to learn the pattern from', 'Neural networks cannot use small numbers', 'It needs exactly 21 examples to start', 'Its training was stopped by an error'], a: 0, why: 'With few examples, the full shape is not visible.' },
      { q: 'Which chips, first made for gaming graphics, turned out to be ideal for training AI?', o: ['GPUs', 'SIM cards', 'Memory cards', 'USB chips'], a: 0, why: 'GPUs do many calculations at the same time.' },
      { q: 'Why is the score measured on dots the model has not seen?', o: ['To check that it learned the pattern', 'To make the training run faster', 'To give it more examples to study', 'To keep the score below 100%'], a: 0, why: 'A model could remember its own examples. New dots show if it really learned.' }
    ]
  },
  {
    id: 'one-job', sim: 'one-job', icon: 'shapes', title: 'The One-Job AI', lesson: '1.3', lessonTitle: 'Meet the AI Family', lessonUrl: '../lesson-1.3.html', minutes: 10,
    more: ['../../virtual-lab/index.html#intro-ai', 'See how AI, machine learning and deep learning fit inside each other (opens the AI Virtual Lab)'],
    summary: 'Train an AI to name three shapes. Then draw something it has never heard of.',
    objective: 'To see what narrow AI means by testing an AI inside and outside the job it was trained for.',
    outcomes: ['Explain narrow AI with an example', 'Describe what an AI does with something it was never trained on', 'Explain why "very sure" does not mean "correct"'],
    theory: `Every AI in use today is narrow AI. It is good at the job it was trained for. Face unlock cannot drive a car, and a map app cannot write your essay.

General AI, which could learn any task like a person, does not exist yet.

The AI in this experiment has one job: to say if a drawing is a circle, a square or a triangle. It uses a small neural network, so it belongs to the deep learning side of the family.`,
    predict: { q: 'You draw a star for an AI that knows only circles, squares and triangles. What will it do?', o: ['Say "I do not know"', 'Pick one of its three shapes', 'Learn the word "star"'] },
    steps: ['Make your prediction.', 'Press "Train the AI on 600 drawings".', 'Draw a circle, a square and a triangle. Ask the AI each time.', 'Choose "Something else", draw a star or your initial, and ask again. You can also use the ready-made drawings.', 'Find a drawing where the AI is very sure and wrong. Record the observation.'],
    hint: 'Draw one shape, large, in one line, and close the gap at the end. For a sure but wrong answer, try the letter A or the heart.',
    conclusionHint: 'How sure was the AI about things it had never seen? Why could that be a problem in a hospital or a factory?',
    quiz: [
      { q: 'What is narrow AI?', o: ['AI that does the job it was trained for', 'AI that can do any human task', 'AI that runs only on small phones', 'AI that works without any data'], a: 0, why: 'All the AI we use today is narrow.' },
      { q: 'Why did the AI call the star one of its three shapes?', o: ['Those are the only answers it has', 'It wanted to make a joke', 'The star was drawn too large', 'It had learned stars by itself'], a: 0, why: 'It must share 100% between circle, square and triangle.' },
      { q: 'The AI says "Triangle, 99% sure" for a letter A. What does this teach us?', o: ['An AI can be very sure and still be wrong', 'The letter A is really a triangle', 'Any answer above 90% is correct', 'The AI understands the alphabet'], a: 0, why: 'The percentage is the model\'s own score. It is not proof.' },
      { q: 'You want this AI to know stars too. What should you do?', o: ['Train it with labelled drawings of stars', 'Draw the star a little more slowly', 'Ask it the same question many times', 'Give it a larger drawing board'], a: 0, why: 'It needs a fourth answer and examples of it.' },
      { q: 'Which of these exists today?', o: ['Face unlock on a phone', 'An AI that can learn any job alone', 'An AI with human feelings', 'A general AI in every home'], a: 0, why: 'Face unlock is narrow AI. General AI does not exist yet.' }
    ]
  },
  {
    id: 'mango-arm', sim: 'mango-arm', icon: 'mango', title: 'Mango Sorter and Robot Arm', lesson: '1.4', lessonTitle: 'How Does AI Actually Learn?', lessonUrl: '../lesson-1.4.html', minutes: 25,
    more: ['../../virtual-lab/index.html#ml-simulator', 'Go further with supervised and unsupervised learning (opens the AI Virtual Lab)'],
    summary: 'Choose the photos that teach an AI about mangoes. Then teach a robot arm using only rewards.',
    objective: 'To see how the training data decides what an AI can do, and how a machine can learn from rewards alone.',
    outcomes: ['Explain "garbage in, garbage out" with an example', 'Show how missing data and wrong labels harm a model', 'Explain reinforcement learning: try, get a reward, improve', 'Explain why the reward must match what you really want'],
    theory: `## Learning with an answer key
In supervised learning, every training photo has a label, such as "ripe" or "not ripe". The AI can learn only what those photos and labels show. If they are incomplete or wrong, the AI will be too. Engineers call this garbage in, garbage out.

## Learning by trial and error
In reinforcement learning there is no answer key. The machine tries something, gets a reward or a penalty, and slowly prefers what earned more.

Curiosity matters. A machine that always repeats its best move so far may never find a better one.`,
    predict: { q: 'An AI trains only on Alphonso mangoes, which turn yellow. What will it say about a ripe green Langra?', o: ['Ripe', 'Not ripe', 'I do not know'] },
    steps: ['Make your prediction.', 'Part A: train with only Alphonso mangoes. Compare the two scores and record the observation.', 'Add some Langra mangoes and train again. How few do you need? Record it.', 'Choose "4 in 10 are wrong" for the labels and train again. Record it.', 'Part B: press "1 try" a few times, then "300 tries". Note the arm\'s favourite move and how many parts it breaks. Record it.', 'Set the penalty to "Lose 2 points" and run 300 tries again. Then try no curiosity. Record what changed.'],
    hint: 'In Part A, a Langra photo helps only if the AI sees both a ripe one and an unripe one. In Part B, start again a few times with no curiosity, because each new arm starts with different luck.',
    conclusionHint: 'What did the AI need in order to sort Langra mangoes? How did the penalty change the way the robot arm behaved?',
    quiz: [
      { q: 'The AI trained only on Alphonso called ripe Langra "not ripe". What was the cause?', o: ['Its training photos had no Langra', 'The computer was too slow', 'Langra mangoes never get ripe', 'It had too many kinds of mango'], a: 0, why: 'It learned that yellow means ripe, because every ripe example was yellow.' },
      { q: 'What does "garbage in, garbage out" mean?', o: ['Poor data gives poor results', 'Old computers must be recycled', 'AI deletes the data it dislikes', 'Every AI answer is garbage'], a: 0, why: 'The method was the same each time. Only the data changed the result.' },
      { q: 'How does a machine learn in reinforcement learning?', o: ['By trying things and getting rewards', 'By reading a labelled answer key', 'By sorting data into groups', 'By copying a programmer\'s rules'], a: 0, why: 'Reward and penalty guide it, like learning to ride a bicycle.' },
      { q: 'With no penalty, why did the arm learn to squeeze so hard?', o: ['Lifting earned points and breaking cost nothing', 'Firm grips use less electricity', 'It was angry about its earlier tries', 'A person told it to break the parts'], a: 0, why: 'It earns what you reward, not what you meant.' },
      { q: 'Why does the arm need some curiosity?', o: ['To find moves better than its first good one', 'To make its motors run more quietly', 'To remember the names of the parts', 'To avoid getting any reward'], a: 0, why: 'Without it, the arm can get stuck on a weak move that worked once.' }
    ]
  },
  {
    id: 'inspector', sim: 'inspector', icon: 'inspect', title: 'Inspector vs AI', lesson: '1.5', lessonTitle: 'AI at Work: Real Cases From Every Branch', lessonUrl: '../lesson-1.5.html', minutes: 15,
    more: ['../../ai-automation-lab/index.html#visual-inspection', 'Go further with visual inspection (opens the AI in Industrial Automation Lab)'],
    summary: 'Pick your branch, inspect 30 items against the clock, then challenge an AI to do the same.',
    objective: 'To compare a person and an AI on the same inspection job, and to find a good way for them to work together.',
    outcomes: ['Give an example of AI inspection in your branch', 'Tell a missed fault from a false alarm', 'Explain why doubtful cases should go to a person'],
    theory: `Inspection is needed in every branch: cracks in concrete, scratches on machined parts, dead cells in solar panels, missing chips on circuit boards, and suspicious payments.

There are two kinds of mistake:

- A missed fault: a bad item is passed as good. This can be dangerous.
- A false alarm: a good item is marked faulty. This wastes time and money.

AI is fast and does not get tired. It still makes mistakes, so many companies let the AI handle the clear cases and send the doubtful ones to a person.`,
    predict: { q: 'Who will do better on 30 items?', o: ['Me', 'The AI', 'Me and the AI as a team'] },
    steps: ['Make your prediction.', 'Choose your branch and the time for each item. Look at the good and faulty examples.', 'Press "Start inspecting" and mark all 30 items.', 'Let the AI inspect the same items. Compare the mistakes.', 'Move the slider to send doubtful items to you. Find a setting where the team does well and you check only a few. Record the observation.', 'Try "No limit", or another branch, and compare.'],
    hint: 'If 3 seconds is too fast, choose 6 seconds or "No limit". For the team, start the slider at 80% and move it slowly up.',
    conclusionHint: 'Where was the AI better than you, and where were you better? Which mistake is worse in your branch: a missed fault or a false alarm?',
    quiz: [
      { q: 'A cracked beam is marked "good". What kind of mistake is this?', o: ['A missed fault', 'A false alarm', 'A correct result', 'A training example'], a: 0, why: 'A real fault got through.' },
      { q: 'An oil spot on a good part is marked "faulty". What kind of mistake is this?', o: ['A false alarm', 'A missed fault', 'A hidden scratch', 'A correct result'], a: 0, why: 'The part was good, so the alarm was false.' },
      { q: 'What is the main strength of AI in inspection?', o: ['It is fast and does not get tired', 'It never makes a mistake', 'It needs no examples to learn', 'It understands why parts matter'], a: 0, why: 'It checks thousands of items at the same pace, but it can still be wrong.' },
      { q: 'Which items should go to a person?', o: ['Those the AI is less sure about', 'Those the AI is most sure about', 'Only the ones that look clean', 'None, if there is an AI'], a: 0, why: 'That uses human time where it helps most.' },
      { q: 'You send every item to a person. What do you lose?', o: ['The time the AI could have saved', 'All the training data', 'The ability to find any fault', 'The photos of the items'], a: 0, why: 'The aim is a balance between safety and effort.' }
    ]
  },
  {
    id: 'hiring', sim: 'hiring', icon: 'scale', title: 'The Unfair Hiring AI', lesson: '1.6', lessonTitle: 'The Plot Twists: Using AI Responsibly', lessonUrl: '../lesson-1.6.html', minutes: 15,
    summary: 'Train a hiring AI on unfair past decisions, find the bias, and try to remove it.',
    objective: 'To see how an AI picks up bias from past data, and to test ways of reducing it.',
    outcomes: ['Explain how bias gets into an AI', 'Check an AI for bias by comparing groups', 'Explain why removing one column may not be enough'],
    theory: `Lesson 1.6 told the story of an experimental hiring AI that ranked women's résumés lower. Nobody programmed it to be unfair. It copied the pattern in past decisions.

You will repeat this safely with made-up people. In this data, men and women have the same skills. The past decisions were unfair to women, and to people who had taken a career break.

More women than men in this data had taken a break. Keep that in mind when you try to repair the AI.`,
    predict: { q: 'You hide the gender column from the AI. What will happen to the unfair gap?', o: ['It will disappear', 'It will shrink but stay', 'It will not change'] },
    steps: ['Make your prediction.', 'Look at the past records.', 'Keep all four columns and press "Train and check for bias". Record the observation.', 'Untick Gender and train again. Did the gap disappear? Record it.', 'Find the other column that hints at gender. Untick it too and train again.', 'Tick all the columns again, but choose "Fresh decisions based on skill". Compare the gap and record it.'],
    hint: 'Look for a column that is common for one group and rare for the other. Such a column can stand in for gender.',
    conclusionHint: 'Where did the bias come from? Which repair worked best, and what would you check before using an AI like this on real people?',
    quiz: [
      { q: 'Where did the unfairness of this AI come from?', o: ['From the unfair past decisions', 'From a virus in the computer', 'From the women who applied', 'From a rule typed by a programmer'], a: 0, why: 'It learned to copy the decisions it was shown.' },
      { q: 'Gender was hidden, but a gap remained. Why?', o: ['Another column gave a hint about gender', 'The AI looked at photos of the people', 'The AI remembered the applicants\' names', 'Men had higher skills in this data'], a: 0, why: 'More women had a career break, so that column stood in for gender.' },
      { q: 'How can you check an AI for this kind of bias?', o: ['Compare its results for different groups', 'Ask the AI if it is being fair', 'Check how fast it gives answers', 'Count the number of columns'], a: 0, why: 'You have to measure the results for each group.' },
      { q: 'What made the gap small even with all four columns?', o: ['Learning from decisions based on skill', 'Training on the same unfair decisions', 'Adding more unfair past records', 'Using a computer with more memory'], a: 0, why: 'Better labels remove the unfair pattern at its source.' },
      { q: 'A company wants to use an AI to choose staff. What is the responsible way?', o: ['Test it for bias and let people decide', 'Trust it, as computers are neutral', 'Use it secretly to save time', 'Let it learn from any old records'], a: 0, why: 'AI can help, but people stay responsible for the decision.' }
    ]
  }
];
