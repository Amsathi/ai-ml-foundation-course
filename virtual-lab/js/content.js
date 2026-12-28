/* content.js - all teaching text, in one place.
   theory uses a tiny markup: "## heading", "- list item", blank line = new paragraph.
   quiz answer = index of the correct option (0 = first). Options are shuffled on screen. */
window.LAB_CONTENT = [
  {
    id: 'intro-ai', sim: 'intro-ai', icon: 'rings', title: 'Introduction to Artificial Intelligence', level: 'Beginner', minutes: 20,
    summary: 'See how AI, machine learning and deep learning differ by giving all three the same job.',
    objective: 'To understand the relationship between Artificial Intelligence, Machine Learning and Deep Learning, and to compare how each one solves the same problem.',
    outcomes: ['Explain AI, ML and DL in your own words', 'Tell a rule-based system apart from a learning system', 'Place everyday applications in the right category'],
    theory: `## Three words, one inside the other
Artificial Intelligence (AI) is the widest idea: any computer system that does a task we normally connect with human thinking. A chess program that follows rules written by a person is AI, even though it learns nothing.

Machine Learning (ML) is one way of building AI. We do not write the rules. We give the computer examples, and it finds the pattern.

Deep Learning (DL) is one kind of ML. It uses neural networks with several layers. Each layer builds on the one before it, so the network can find useful patterns in raw data such as images, sound and text.

## Rules or learning?
- Rule-based AI: a person writes "if the message contains FREE, mark it as spam". It is easy to explain and easy to fool.
- Machine learning: the computer counts which words appear in spam and in normal messages, then works out a probability.
- Deep learning: words become numbers, the numbers pass through layers of neurons, and the network adjusts its weights until its answers improve.

## Which one should you choose?
Deep learning is not always best. It usually needs more data and more computing power. When a clear rule exists, a rule is cheaper and safer. When there is a modest amount of tidy data, classic machine learning often works very well.`,
    steps: ['Tap each ring in the diagram and read its meaning.', 'Type a message, or pick an example, and compare the three verdicts. The neural network card shows what its two hidden layers did.', 'Press Show the 24 training messages to see which words the models learned from.', 'Find a message where the three methods disagree. Press Record observation.', 'Sort the eight applications into the correct category and press Check. Read the reason under each answer.'],
    conclusionHint: 'Which method was easiest to fool? Why did the learning methods sometimes disagree?',
    quiz: [
      { q: 'Which statement is correct?', o: ['Deep learning is a part of machine learning', 'Machine learning is a part of deep learning', 'AI is a part of deep learning', 'AI and machine learning are unrelated'], a: 0, why: 'AI is the widest field. ML sits inside AI, and DL sits inside ML.' },
      { q: 'A thermostat turns on the AC when the room is above 26 °C, using a rule set by a person. What is it?', o: ['A rule-based system', 'A machine learning system', 'A deep learning system', 'A trained neural network'], a: 0, why: 'A person wrote the rule. Nothing was learned from data.' },
      { q: 'What does a machine learning system need that a rule-based system does not?', o: ['Example data to learn from', 'A faster internet connection', 'A person to write every rule', 'A robot body to act with'], a: 0, why: 'ML finds patterns from examples in place of hand-written rules.' },
      { q: 'What makes deep learning "deep"?', o: ['It uses several layers of neurons', 'It uses very difficult questions', 'It stores data deep in memory', 'It needs a very large screen'], a: 0, why: 'Depth refers to the number of layers in the network.' },
      { q: 'You have a clear, fixed tax rule to apply. What is the best choice?', o: ['Write the rule directly in code', 'Train a deep neural network on it', 'Collect a million images first', 'Use clustering to find the rule'], a: 0, why: 'When an exact rule is known, coding it is simpler, cheaper and always correct.' }
    ]
  },
  {
    id: 'ml-simulator', sim: 'ml-simulator', icon: 'cluster', title: 'Machine Learning Simulator', level: 'Beginner', minutes: 40,
    summary: 'Train a model with labels, then take the labels away and watch it find groups by itself.',
    objective: 'To compare supervised learning (learning with labels) and unsupervised learning (finding groups without labels) on the same data.',
    outcomes: ['Explain supervised and unsupervised learning', 'Explain why data is split into training and test sets, and what the test share changes', 'Explain what K means and choose a sensible value for it', 'Read model accuracy and make a prediction for a new point'],
    theory: `## What is machine learning?
In ordinary programming, a person writes the rules. In machine learning, we give the computer examples and it finds the rule. This experiment shows the two basic ways to learn from examples: with answers and without answers.

## What does a dataset look like?
A dataset is a table. Each row is one item, such as one fruit. Each column is a feature, which is a measured value such as weight or sweetness. Sometimes there is one more column, the label, which holds the correct answer, such as "Apple".

With two features we can draw every row as a dot on a graph. One feature gives the position from left to right. The other gives the position from bottom to top. Items that are alike appear close together. Both methods in this experiment depend on that idea.

## Supervised learning: learning with answers
Every training example comes with its label. The model studies the examples and then predicts labels for new data. Spam detection and reading handwritten digits are common uses.

This lab uses a nearest-centroid classifier:
- Find the average position of each class. This is its centre, or centroid.
- For a new point, measure the distance to every centre.
- Give the point the label of the nearest centre.

Example: class A has its centre at (2, 2) and class B at (8, 6). A new point is at (4, 3). Its distance to A is √(2² + 1²) = 2.24. Its distance to B is √(4² + 3²) = 5. A is nearer, so the prediction is A.

## Why we keep a test set
A student who memorises the question bank may still fail a new question. A model is the same. We hide some data during training and use it only for testing. Test accuracy tells us how the model does on data it has not seen.

Accuracy = correct predictions ÷ total predictions

How much should we hide? With a very small test set, a few lucky or unlucky points change the score. With a very large test set, little is left to learn from. For small datasets, 20% to 30% is a common choice. You will test this yourself.

## Unsupervised learning: finding groups
Here there are no labels. The computer can only look for items that are alike and put them together. This is called clustering. Shops use it to group customers with similar habits.

K-means clustering makes K groups:
- Place K centres.
- Give each point to its nearest centre.
- Move each centre to the average of its points.
- Repeat until no point changes group.

## What is K, and who chooses it?
K is the number of groups. You choose it before the method starts. K-means always makes exactly K groups, whether or not they make sense. If K is too small, different kinds of items are mixed. If K is too large, one natural group is cut into pieces.

To choose K, use what you know about the data, the purpose of the groups, and the elbow method. In the elbow method you try several values of K, draw the inertia for each one, and look for the bend in the line.

K-means has no accuracy of its own, because it never saw any labels. Its own score is inertia: the total squared distance from each point to its centre. Lower means tighter groups. But inertia always falls when K rises, so the lowest inertia is not the best K.

## Why this lab scales the features
Weight runs from 50 to 400 grams, but sweetness only from 0 to 10. Without scaling, the distance would depend almost entirely on weight. So the lab first converts each feature to a common scale. The plot still shows the original units.`,
    steps: ['Read Part 1 and choose Supervised.', 'In Part 2, start with Fruits. Read what one dot, each axis and each colour means.', 'In Part 3, read why we keep test data. Press Test it to compare five test sizes.', 'In Part 4, press Train model. Read the accuracy and the explanation below it, then tap the plot to predict a new point. Press Record observation.', 'Choose Iris sepals (harder) and train again. Compare the accuracy and record it.', 'Switch to Unsupervised. In Part 3, read what K is. Press Test it to see K from 1 to 6 and find the bend.', 'In Part 4, set your K. Press Step several times and watch the centres move until it finishes. Record the observation.', 'Try a K that is too small and one that is too large. Note what changes.'],
    conclusionHint: 'Did K-means find the same groups as the real labels? On which dataset did it struggle?',
    quiz: [
      { q: 'What does supervised learning need?', o: ['Data with correct labels', 'Data with no labels at all', 'A person watching the screen', 'Only image data'], a: 0, why: 'The labels are the "supervision".' },
      { q: 'Why do we test on data that was not used for training?', o: ['To check how the model does on new data', 'To make the training run faster', 'To give the model extra examples', 'To remove wrong labels from the data'], a: 0, why: 'Good results on training data alone can come from memorising.' },
      { q: 'A shop wants to group customers by buying habits, with no groups known in advance. Which method fits?', o: ['Clustering', 'Classification', 'Linear regression', 'Spam filtering'], a: 0, why: 'There are no labels, so this is unsupervised learning.' },
      { q: 'A model gets 36 of 45 test points right. What is its accuracy?', o: ['80%', '36%', '45%', '90%'], a: 0, why: '36 ÷ 45 = 0.80.' },
      { q: 'What does the K in K-means stand for?', o: ['The number of groups to find', 'The number of data points', 'The number of features', 'The number of correct labels'], a: 0, why: 'You choose K before the method starts.' }
    ]
  },
  {
    id: 'linear-regression', sim: 'linear-regression', icon: 'line', title: 'Linear Regression', level: 'Beginner', minutes: 25,
    summary: 'Enter your own data, fit a line by hand, then see how close you came to the best line.',
    objective: 'To fit a straight line to data, use it for prediction, and measure its error.',
    outcomes: ['Explain slope, intercept and residual', 'Calculate and interpret MSE and R²', 'Describe how gradient descent reduces error', 'See what happens when the learning rate is too large'],
    theory: `## Predicting a number
Classification predicts a category. Regression predicts a number, such as marks, price or current. Linear regression assumes the relationship is a straight line:

y = m·x + b

Here m is the slope (how much y changes when x goes up by 1) and b is the intercept (the value of y when x is 0).

## Measuring error
The gap between a real point and the line is called a residual. We square the residuals so that positive and negative gaps do not cancel, then take the average:

MSE = average of (actual y − predicted y)²

RMSE is the square root of MSE, so it has the same unit as y. R² compares your line with simply guessing the average: 1 is perfect, 0 is no better than the average, and a negative value is worse than the average.

## Two ways to find the best line
- Least squares: a formula gives the exact best line in one step.
- Gradient descent: start with a poor line and improve it in small steps. The learning rate decides the size of each step.

If the learning rate is too small, learning is slow. If it is too large, each step jumps past the answer and the error grows. For a single line we do not need gradient descent, but large models such as neural networks depend on it.

This lab scales x and y before gradient descent so that one learning rate works for every dataset. The line is converted back to your units for display.`,
    steps: ['Choose a dataset, or choose My own data and enter pairs such as 3, 42.', 'Move the slope and intercept sliders to make MSE as small as you can. Record it.', 'Press Best fit and compare it with your line. Record it.', 'Run gradient descent with learning rate 0.1 and watch the error curve fall. Then try 1.05 and watch it grow.', 'Enter an x value and read the prediction.', 'Load Marks with one outlier. See how one point pulls the line.'],
    conclusionHint: 'How close was your hand-fitted line? What did a large learning rate do? What did one outlier do?',
    quiz: [
      { q: 'In y = m·x + b, what does m tell us?', o: ['How much y changes when x goes up by 1', 'The value of y when x is 0', 'The average error of the line', 'The number of data points'], a: 0, why: 'm is the slope. b is the value of y at x = 0.' },
      { q: 'A line is y = 4x + 30. What does it predict for x = 10?', o: ['70', '44', '340', '40'], a: 0, why: '4 × 10 + 30 = 70.' },
      { q: 'Why are residuals squared in MSE?', o: ['So positive and negative gaps do not cancel', 'So that the error is always below 1', 'So that the line becomes a curve', 'So that x and y have equal units'], a: 0, why: 'Squaring also gives large errors more weight.' },
      { q: 'What usually happens when the learning rate is far too large?', o: ['The error can grow instead of shrinking', 'The line reaches the best fit instantly', 'The data points move to the line', 'The slope always becomes zero'], a: 0, why: 'Each step jumps past the lowest point, and may land further away.' },
      { q: 'Which task is regression?', o: ['Predicting the price of a flat', 'Deciding if an email is spam', 'Naming the animal in a photo', 'Grouping songs without labels'], a: 0, why: 'A price is a number. The others are categories or groups.' }
    ]
  },
  {
    id: 'classification', sim: 'classification', icon: 'split', title: 'Classification Simulator', level: 'Intermediate', minutes: 30,
    summary: 'Run Decision Tree, KNN and Logistic Regression on the same data and compare them fairly.',
    objective: 'To train three classification algorithms, study their decision boundaries and compare them using accuracy and a confusion matrix.',
    outcomes: ['Describe how KNN, Decision Tree and Logistic Regression decide', 'Read a confusion matrix', 'Recognise overfitting by comparing training and test accuracy', 'Choose a suitable algorithm for a dataset'],
    theory: `## Three ways to decide
- K-Nearest Neighbours (KNN) looks at the K closest training points and takes a vote. A small K follows every detail. A large K gives a smoother result.
- A Decision Tree asks a chain of yes/no questions such as "Is petal width below 0.8?". Its boundary is made of straight steps. Maximum depth limits how many questions it may ask.
- Logistic Regression turns a weighted sum of the features into a probability. Its boundary is always a straight line, so it cannot separate a ring from its centre.

## Confusion matrix
Accuracy hides which mistakes were made. In a confusion matrix, each row is the actual class and each column is the predicted class. The diagonal holds the correct answers. Everything else is a mistake.
- Precision: of all points predicted as class A, how many really were A?
- Recall: of all points that really were A, how many did we find?

## Overfitting
When training accuracy is very high but test accuracy is clearly lower, the model has memorised noise. Try KNN with K = 1: training accuracy is perfect, or close to it, because every point is its own nearest neighbour. It falls short of 100% only when points of different classes have identical measurements, as some iris sepals do. High training accuracy says nothing about new data.`,
    steps: ['Choose a dataset and an algorithm.', 'Find the points with a dark outline. These are the test points, which the model never learns from. Press Train and test, then look at the coloured decision regions.', 'Read the confusion matrix. Find which classes are mixed up.', 'Record the observation. Repeat with the other two algorithms on the same split.', 'Try KNN with K = 1 and compare training and test accuracy.', 'Press New split. Different points are outlined now. See how much the test accuracy changes by chance.'],
    conclusionHint: 'Which algorithm suited which dataset, and why? How much did accuracy change with a new split?',
    quiz: [
      { q: 'In the confusion matrix used here, where are the correct predictions?', o: ['On the diagonal', 'In the first row only', 'In the last column only', 'Everywhere except the diagonal'], a: 0, why: 'On the diagonal the actual class equals the predicted class.' },
      { q: 'Training accuracy is 100% and test accuracy is 71%. What is the most likely problem?', o: ['Overfitting', 'Underfitting', 'A perfect model', 'Too much test data'], a: 0, why: 'The model fits the training data far better than new data.' },
      { q: 'Which algorithm always draws a straight boundary on two raw features?', o: ['Logistic Regression', 'KNN with K = 1', 'A deep Decision Tree', 'KNN with K = 5'], a: 0, why: 'It compares weighted sums, which gives a straight line.' },
      { q: 'KNN with K = 5 finds neighbours A, A, B, A, B. What does it predict?', o: ['A', 'B', 'Neither, it is a tie', 'Both A and B'], a: 0, why: 'A has 3 votes and B has 2.' },
      { q: '100 people are tested and 5 are ill. A model says everyone is healthy. Which is true?', o: ['Accuracy is 95% but it finds no ill person', 'Accuracy is 5% because it is useless', 'Accuracy is 100% as most are healthy', 'Recall for the ill class is 95%'], a: 0, why: 'This is why accuracy alone is not enough. Recall for the ill class is 0.' }
    ]
  },
  {
    id: 'neural-network', sim: 'neural-network', icon: 'network', title: 'Neural Network Playground', level: 'Intermediate', minutes: 35,
    summary: 'Add neurons and layers, press Train, and watch the weights and the boundary change.',
    objective: 'To build a small neural network, train it with backpropagation, and study the effect of layers, neurons, learning rate and epochs.',
    outcomes: ['Name the parts of a neural network and describe a real use', 'Explain weights, bias and activation functions', 'Explain forward propagation, loss and backpropagation', 'Explain why hidden layers are needed for problems such as XOR', 'Read a training curve'],
    theory: `## A real example: checking a UPI payment
When you send money with a payment app, a model checks the payment before it goes through. A neural network can do this job. It takes a few facts about the payment and gives one answer: the chance that it is fraud. Tick and untick the facts to see the answer change.

[[nn-example]]

## Weights: how much each input matters
Every line in the diagram is a weight. The input is multiplied by the weight. A large weight makes the input count more, a weight near 0 makes the network ignore it, and a negative weight pushes the answer the other way.

[[nn-weights]]

## Bias: how easily a neuron switches on
The bias is a number added after the inputs are multiplied by their weights. It moves the switching point of the neuron. A negative bias makes the neuron harder to switch on, and a positive bias makes it easier.

[[nn-bias]]

## Activation function: adding a bend
The total then goes through an activation function f, which turns it into the output of the neuron. Together, one neuron does this:

output = f(w₁·x₁ + w₂·x₂ + b)

[[nn-activation]]

The activation adds a bend. Without it, any number of layers would still give only a straight boundary.

## Layers
- Input layer: the facts given to the network. In the experiment these are the two features x1 and x2.
- Hidden layers: neurons that build new features from the layer before.
- Output layer: the answer. In the experiment there is one neuron per class, and softmax turns the outputs into probabilities that add up to 1.

## Forward propagation: from inputs to a prediction
Data moves through the network from left to right, one layer at a time. Here is a smaller payment network that has not been trained yet. Press Next to follow one payment through it.

[[nn-forward]]

## Backpropagation: learning from the mistake
The payment was fraud, but the network gave it a low score. Backpropagation starts from that error and works from right to left. It finds how much each weight added to the loss. Then every weight takes a small step that lowers the loss.

[[nn-backward]]

Training repeats these two passes many times. One pass over all the training data is one epoch.

## The XOR problem
In XOR, opposite corners share a class. No single straight line can separate them. A network with no hidden layer fails, and a network with one small hidden layer can succeed. This is the simplest proof that hidden layers matter.`,
    steps: ['Choose the XOR dataset and remove all hidden layers. Press Train. Note the poor accuracy and record it.', 'Add one hidden layer with 4 neurons and train again. Record it.', 'Change the learning rate to 0.01, then to 1, and compare the loss curves.', 'Tap the plot to send a point through the network and watch each neuron.', 'Try the Spiral dataset. Find the smallest network that reaches 90% test accuracy.'],
    conclusionHint: 'What changed when you added a hidden layer? Which learning rate worked best? What was your smallest network for Spiral?',
    quiz: [
      { q: 'What does an activation function add to a network?', o: ['The ability to form curved boundaries', 'More training data for each class', 'A guarantee of full accuracy', 'Extra input features from outside'], a: 0, why: 'Without it, stacked layers behave like a single straight-line model.' },
      { q: 'What is one epoch?', o: ['One pass over all the training data', 'One neuron in a hidden layer', 'One update of a single weight', 'One wrong prediction'], a: 0, why: 'A network usually needs many epochs.' },
      { q: 'What does backpropagation calculate?', o: ['How much each weight contributed to the loss', 'How many layers the network should have', 'Which data points should be deleted', 'How fast the computer is running'], a: 0, why: 'These gradients tell each weight which way to move.' },
      { q: 'Why does a network with no hidden layer fail on XOR?', o: ['One straight line cannot separate the classes', 'XOR has too many data points to read', 'The learning rate is always too small', 'XOR has no correct answers'], a: 0, why: 'Opposite corners share a class, so a single line is never enough.' },
      { q: 'Training loss keeps falling but test loss starts rising. What does this suggest?', o: ['The network is starting to overfit', 'The network has stopped learning', 'The test set is being trained on', 'The learning rate is zero'], a: 0, why: 'It is fitting details of the training data that do not hold for new data.' }
    ]
  },
  {
    id: 'computer-vision', sim: 'computer-vision', icon: 'eye', title: 'Computer Vision Laboratory', level: 'Intermediate', minutes: 25,
    summary: 'Upload a photo and let a real detection model find objects in it, inside your own browser.',
    objective: 'To see how a computer reads an image as numbers, apply filters, and detect objects with a pre-trained neural network.',
    outcomes: ['Describe a real use of computer vision', 'Explain how an image is stored as numbers', 'Explain grayscale, blur and edge detection, and where each is used', 'Read bounding boxes and confidence scores', 'Choose a confidence threshold and explain its effect'],
    theory: `## A real example: a self-driving car
Computer vision means teaching a computer to understand pictures and video. A self-driving car uses it to see the road. Press Next to follow one picture from the camera to the brakes.

[[cv-example]]

The same idea is used with CCTV cameras. The model finds people and vehicles in the video, so a guard can be alerted when someone enters a closed area at night.

## An image is a grid of numbers
Each pixel holds three numbers from 0 to 255 for red, green and blue. A 600 × 400 photo is 7,20,000 numbers. The computer has to find meaning in them.

## Image processing: preparing the picture
Image processing changes a picture so that the useful part is easier to find. Three common techniques are grayscale, blur and edge detection.

## Grayscale: keep only the brightness
Grayscale replaces the red, green and blue values of each pixel with one brightness value.

[[cv-gray]]

- Purpose: less data to process. One number per pixel is enough when shape matters more than colour.
- Used in: reading text from scanned pages, reading number plates, and preparing a photo for edge detection.
- Take care: colour is lost. Do not use it when colour carries the meaning, such as a red or green signal.

## Blur: smooth out small details
Blur uses a filter, a small 3 × 3 grid of weights. The filter slides across the image, multiplies the pixels under it by its weights, and adds the results. This operation is called convolution. The blur filter gives each pixel the average of its neighbourhood.

[[cv-blur]]

- Purpose: to remove noise, the small random specks in a photo, before the next step.
- Used in: cleaning photos taken in low light, hiding faces and number plates for privacy, and soft backgrounds in portrait photos.
- Take care: too much blur also removes details you need.

## Edge detection: find the outlines
An edge is a place where the brightness changes suddenly. Edge detection is also a convolution, with different weights. Flat areas give 0 and turn black. Sudden changes give large numbers and light up.

[[cv-edge]]

- Purpose: to keep the shape of objects and drop the rest.
- Used in: finding lane lines on a road, finding the border of a page in a scanner app, and checking the shape of parts in a factory.
- Take care: noise and texture also look like edges, so the photo is often blurred first.

## Filters that are learned
In a Convolutional Neural Network (CNN), nobody writes the filter weights. The network learns them. Early layers often respond to edges and colours, and later layers respond to shapes and objects.

## Object detection
Classification answers "what is in this image?". Detection also answers "where?". It returns a bounding box, a label and a confidence score for each object.

This lab uses COCO-SSD, a model already trained by its authors on a large set of labelled photos. You are using it, not training it. It knows only 80 kinds of object, such as person, dog, cup and car. Anything else is missed or given the wrong name.

## Confidence score: how sure is the model?
Imagine you see someone far away and say, "I am fairly sure that is my friend." The model does the same, but with a number. A score near 100% means the model is very sure. A low score means it is doubtful, often because the object is small, blurred or partly hidden.

## Confidence threshold: how sure is sure enough?
The threshold is the lowest score you accept. It works like a pass mark. With a threshold of 50%, a box with a score of 79% is shown and a box with a score of 43.7% is hidden. Move the slider and watch the boxes.

[[cv-confidence]]

- Low threshold: more objects are found, but more mistakes are shown. Choose it when missing an object is dangerous, such as a person in front of a car.
- High threshold: fewer mistakes are shown, but real objects can be hidden. Choose it when a false alarm is costly, such as a siren that rings by itself.

## Confidence is not certainty
A score of 90% is the model's own score. It does not mean the answer is right 90 times out of 100. A model can be very sure and still be wrong, so always look at the picture too.`,
    steps: ['Choose a sample image. Apply the filters and see what the edges look like.', 'Press Load model, then Detect objects.', 'Read the labels and confidence scores. Record the observation.', 'Move the threshold and watch boxes appear and disappear.', 'Upload your own photo. Find one object the model misses or names wrongly.'],
    conclusionHint: 'Which objects were detected well, and which were missed or wrong? What threshold gave the best balance?',
    quiz: [
      { q: 'How does a computer store a colour image?', o: ['As a grid of numbers for red, green and blue', 'As a written description of the scene', 'As a list of the objects inside it', 'As a single number for the whole image'], a: 0, why: 'Every pixel holds three values.' },
      { q: 'What does object detection give that image classification does not?', o: ['The location of each object', 'The size of the image file', 'The name of the photographer', 'The colour of every pixel'], a: 0, why: 'Detection returns bounding boxes along with labels.' },
      { q: 'You raise the confidence threshold from 30% to 80%. What is likely?', o: ['Fewer boxes are shown', 'More boxes are shown', 'The model is retrained', 'The image gets sharper'], a: 0, why: 'Only detections above the threshold are kept.' },
      { q: 'The model has never learned the class "autorickshaw". What may it do?', o: ['Miss it or give it another label', 'Create the new label by itself', 'Search the web for the name', 'Refuse to open the photo'], a: 0, why: 'It can answer only with the classes it was trained on.' },
      { q: 'In a CNN, where do the filter weights come from?', o: ['They are learned during training', 'They are typed in by the user', 'They are copied from the photo', 'They are random at every use'], a: 0, why: 'Training adjusts the filters so that the predictions improve.' }
    ]
  },
  {
    id: 'generative-ai', sim: 'generative-ai', icon: 'chat', title: 'Generative AI Laboratory', level: 'Intermediate', minutes: 40,
    summary: 'See how text is generated word by word, then practise writing prompts that work and catching false answers.',
    objective: 'To understand how a language model generates text and to practise writing clear, effective prompts and checking the answers.',
    outcomes: ['Explain next-word prediction and temperature', 'Write a prompt with role, task, context, format and length', 'Compare the responses to a weak and an improved prompt', 'Identify hallucinations in an AI answer'],
    theory: `## Predicting the next word
A language model writes one small piece of text at a time. It looks at the text so far, gives a probability to every possible next piece, picks one, and repeats. Large models do this with billions of learned weights. The tiny model in this lab does it by counting word pairs in about 40 sentences, so you can see every number.

## Temperature
Temperature controls how adventurous the choice is. A low temperature almost always picks the most likely word. A high temperature gives unlikely words a better chance, so the text is more varied and more likely to go wrong.

## A good prompt
A good prompt can have five parts: role, task, context, format and length. Here is one complete prompt with each part in its own colour.

[[ai-prompt]]

You do not need all five every time. Add what the AI could not guess.

## Always check the answer
A language model produces text that sounds likely, not text that has been proved true. It can state wrong facts with full confidence. This is called hallucination. Common examples are wrong dates, made-up references and wrong numbers. You will look for some in the experiment.

Check facts, never paste private information, and follow your college's rules on using AI.`,
    steps: ['In Next-word model, type "the model" and look at the probabilities.', 'Set temperature to 0.2, generate three sentences, then try 2. Compare them.', 'In Weak and improved prompts, compare the two responses for each example. Choose the part that helped most and record it.', 'In Prompt lab, send a weak prompt such as "Ohm\'s law".', 'Improve it using the checklist and send it again. Record both.', 'Complete the prompt exercises.', 'In Find the hallucination, tick the false sentences in each answer, check them and record your result.'],
    conclusionHint: 'How did temperature change the text? Which part of the prompt improved the answer most? How did you find the hallucinations?',
    quiz: [
      { q: 'How does a language model write a sentence?', o: ['It predicts the next piece of text again and again', 'It copies one full answer from a website', 'It asks a person to write each reply', 'It looks up a fixed list of sentences'], a: 0, why: 'Each new piece depends on the text so far.' },
      { q: 'You want almost the same answer every time. Which temperature suits you?', o: ['A low temperature', 'A high temperature', 'The highest possible value', 'Temperature has no effect'], a: 0, why: 'A low temperature favours the most likely choice.' },
      { q: 'Which prompt is the most effective?', o: ['Explain recursion to a first-year student in 4 bullet points', 'Tell me everything about recursion right now please', 'Recursion', 'Write something good about programming topics'], a: 0, why: 'It states the task, the reader, the format and the length.' },
      { q: 'What is a hallucination in generative AI?', o: ['A confident answer that is false', 'A picture made by a computer', 'A prompt with a spelling mistake', 'A reply that takes too long'], a: 0, why: 'The text sounds likely but is not true.' },
      { q: 'What should you do before using an AI answer in your report?', o: ['Check the facts with a reliable source', 'Change the font so it looks original', 'Ask for the same answer twice', 'Trust it if it sounds confident'], a: 0, why: 'Confidence in the wording is not proof.' }
    ]
  }
];
