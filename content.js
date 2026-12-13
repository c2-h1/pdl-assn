// ─────────────────────────────────────────────────────────────────────────────
// All of the site's text lives in this file. Edit it, save, and reload the page.
//
// Writing the essay (the `essay` field below):
//   • Leave a blank line between paragraphs.
//   • ## Heading {#some-id}   → section heading (the {#id} part is optional;
//                                it is what the chapter links jump to)
//   • ### Heading             → smaller heading
//   • **bold**   *italic*   [link text](https://example.com)
//   • {{dropout}} {{autoencoder}} {{nextToken}} {{clip}}
//                             → places an interactive widget (on its own line)
//   • {{figure bert}}         → places a figure from the `figures` list below
//   • {{quiz transfer}}       → places a quiz from the `quizzes` list below
//   • Plain HTML also works anywhere if you need it.
//
// Text is wrapped in `backticks`, so ' and " can be typed freely. Avoid typing a
// backtick or ${ inside the text.
// ─────────────────────────────────────────────────────────────────────────────

const CONTENT = {
  title: `What Makes a Good Representation?`,

  cover: {
    kicker: `Machine learning / An interactive essay`,
    headline: `What makes a good <i>representation?</i>`,
    question: `You taught a model to read handwritten numbers. Can it help a historian find the ones written in red?`,
    link: `Start with the notebooks`,
    caption: `From outlines to numbers`,
    artLabel: `A printed bird becomes a set of contour responses, then a vector of feature activations.`,
    cards: [`Image`, `Features`, `Embedding`],
  },

  // Links in the sticky bar. Each id must match a {#id} heading in the essay.
  chapters: [
    {id: `representation`, label: `Representation`},
    {id: `objectives`, label: `Objectives`},
    {id: `transfer`, label: `Transfer`},
    {id: `takeaway`, label: `Takeaway`},
  ],

  essay: `
Imagine you work at a museum. Someone has just scanned 50,000 pages of old notebooks, and your first job is to make the handwritten page numbers searchable. You train a digit classifier. It works beautifully, even on notebooks it has never seen.

Then a historian asks a question. “Some of these pages were renumbered in red ink. Can you find those for me?”

You already have a model that has looked at every digit on every page. How much of that work can you reuse?

### A question left over from regularization

When we covered regularization in class, I kept thinking about what we mean by learning too much. L2 regularization adds a penalty for large weights. [Dropout](https://www.jmlr.org/papers/v15/srivastava14a.html) changes which units are available on each training pass. Both can help a model generalize to unseen examples.

{{dropout}}

{{figure dropout}}

Here’s a small trap. Suppose I turn up the dropout rate and show you that the gap between training and test accuracy shrank. Would you keep the change?

{{quiz gap}}

Even if test accuracy went up, we’d have answered a question about reading digits. The historian wants to know about ink. A model could read every digit perfectly after we converted the scans to grayscale and threw away the very clue we now need.

## What did the model keep? {#representation}

Let’s build two tiny representations by hand. Take a red seven, a black seven and a red three. Describe each drawing with two numbers. The first is the digit, and the second is 1 for red ink or 0 for black ink.

<div class="codes"><strong>Drawing</strong><strong>Code A</strong><strong>Code B</strong><span style="color:#9d1420">Red 7</span><span>(7, 1)</span><span>(7, 7)</span><span>Black 7</span><span>(7, 0)</span><span>(7, 7)</span><span style="color:#9d1420">Red 3</span><span>(3, 1)</span><span>(3, 3)</span></div>

For Code B, I’ve used the second slot to repeat the digit. Both codes take up two slots. Give a reader access to just the first slot and it will read the page numbers equally well.

{{quiz code}}

A **representation** is the form in which we describe an input for further computation. In a neural network, we can take the numbers produced by a hidden layer and use them as our description. The part of the network that produces them is an **encoder**.

Of course, writing down the digit in the first slot was cheating. If we already knew the digit, we wouldn’t need a classifier. How can we learn a useful code from the scans alone?

### Give the model a drawing exercise

An **autoencoder** learns to reproduce its input. The encoder squeezes the image through a bottleneck in this example. A second network, the decoder, gets only the resulting vector, called the *latent representation*. Follow the seven through the network.

{{autoencoder}}

Imagine we train on color scans. At one pixel, the target amount of red is 1 in one scan and 0 in another. Suppose the encoder gives the two scans identical codes. A deterministic decoder has to predict the same value for both.

{{quiz pixel}}

That blurry compromise gives us a reason to keep color in the code. But suppose the red correction occupies only ten pixels on a million-pixel page. Getting those pixels wrong can cost very little on average. A beautiful reconstruction could still disappoint our historian.

## Who supplies the answers? {#objectives}

We just turned an unlabeled scan into a training example by using the scan itself as the target. That’s the idea behind **self-supervised learning**. The trick is to design a problem whose solution encourages the features we hope to reuse.

### Predict the missing text

Take a line from a notebook. “The ink dried slowly on the paper.” In [GPT-style training](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf), each position gives us a next-token prediction problem. After “The ink,” the model assigns probabilities to possible continuations. The word the author actually wrote supplies the answer.

Once trained, we can ask the model to write its own continuation. Watch what happens when it picks the most probable word each time.

{{nextToken}}

{{quiz token}}

[BERT](https://aclanthology.org/N19-1423/) gets a different puzzle. Hide “ink” in “The ___ dried slowly on the paper.” Now the words *dried* and *paper* provide clues. Predicting the hidden word rewards a model that can connect a material to what happens to it. Those connections might come in handy later when searching the notebooks for passages about writing supplies.

{{figure bert}}

### Decide what should look alike

What if we taught the model by showing it pairs of images? In [SimCLR](https://proceedings.mlr.press/v119/chen20j.html), we transform one image twice to make a *positive pair*. Other images in the batch supply *negatives*. The aim is to make the two views score higher together than they do with those alternatives.

{{figure views}}

Imagine making a second view of each notebook digit. We can shift the drawing a few pixels or replace its ink with a random color. Before choosing, think about the historian.

{{quiz views}}

There’s a catch. SimCLR passes the encoder’s features through another network, the projection head, before comparing them. The head could ignore color while the encoder keeps it. To see what survived, we’ll need to test the encoder itself.

{{figure simclr}}

[CLIP](https://proceedings.mlr.press/v139/radford21a.html) brings language into the picture. Each photo comes with a caption. Two encoders turn images and text into vectors, and the model learns to match them in both directions.

{{figure clip}}

{{clip}}

{{quiz captions}}

## How much work can we reuse? {#transfer}

Let’s go back to the museum. We’ve spent weeks **pretraining** an encoder on unlabeled scans. The historian can label just 100 digits by ink color. Reusing what we learned for this new task is called **transfer learning**.

I’d start by freezing the encoder and training a linear classifier on its vectors. This **linear probe** asks whether a weighted sum of the features makes red and black easy to separate. Then I’d try **fine-tuning**, letting the color labels update the encoder as well.

{{quiz probe}}

Here’s the experiment I’d run. Pretrain two encoders with the same scans and architecture. Change just one thing. For one encoder, randomize ink color between positive views. For the other, keep it fixed. Test both on digit identity and ink color, reserving entire notebooks for evaluation so a familiar page background can’t give away the answer.

I’d predict a bigger difference between the color probes than between the digit probes. If both color probes work equally well, I’d check whether the projection head alone learned to ignore color. I’d also train from scratch on the same 100 labels to see how much pretraining actually helped.

## What makes a good representation? {#takeaway}

My first instinct was to say a good representation keeps the right information. But the original scan already contains every visible clue the historian needs. Why bother learning a representation at all?

Go back to Code A. Finding the red corrections takes one glance at the second number. Finding them in a raw scan means locating the handwritten number, separating ink from yellowing paper and accounting for the scanner’s lighting. The answer is in both descriptions. One makes it much easier to get out.

So here’s how I’d judge what the model learned. **When the question changes, how many examples and how much extra work does it take to answer it?** For the historian, the most valuable thing our digit reader learned might be a detail it never needed to read a single page number.
`,

  // Figures used by {{figure name}} in the essay.
  // alt defaults to the caption. collapsed: puts the figure behind a toggle with that label.
  figures: {
    dropout: {
      src: `figures/dropout.png`,
      caption: `A cross removes a unit from the computation for this pass.`,
      source: `Srivastava et al. (2014), Fig. 1`,
      url: `https://www.jmlr.org/papers/v15/srivastava14a.html`,
      collapsed: `Original paper figure`,
    },
    bert: {
      src: `figures/bert.png`,
      caption: `On the left, text supplies the learning signal. On the right, questions and answers guide the same architecture.`,
      source: `Devlin et al. (2019), Fig. 1`,
      url: `https://aclanthology.org/N19-1423/`,
    },
    views: {
      src: `figures/views.png`,
      caption: `Try identifying the object in each view. Which views still tell you its original color?`,
      source: `Chen et al. (2020), Fig. 4 · original photograph by Von.grzanka (CC BY)`,
      url: `https://proceedings.mlr.press/v119/chen20j.html`,
    },
    simclr: {
      src: `figures/simclr.png`,
      caption: `The lower arrows produce features h. Only after the projection to z does the model compare the views.`,
      source: `Chen et al. (2020), Fig. 2`,
      url: `https://proceedings.mlr.press/v119/chen20j.html`,
    },
    clip: {
      src: `figures/clip.png`,
      caption: `Trace a single image across its row. Its paired caption competes with every other caption in the batch.`,
      source: `Radford et al. (2021), Fig. 1`,
      url: `https://proceedings.mlr.press/v139/radford21a.html`,
    },
  },

  // ── Widgets ────────────────────────────────────────────────────────────────

  dropout: {
    title: `Dropout`,
    text: `Pick one hidden unit and follow its connections. When dropout silences that unit, what paths are left for the signal to travel?`,
    diagramLabel: `A network with three inputs, four hidden units, and two outputs. Each inactive hidden unit and its five connections fade together.`,
    layers: [`Input`, `Hidden`, `Output`],
    startLabel: `Full network`,
    passLabel: `Training pass {n} of {total}`,
  },

  autoencoder: {
    title: `Autoencoders`,
    regionLabel: `Autoencoder walkthrough`,
    diagramLabel: `A pixel seven enters a narrowing blue encoder, passes through three latent values, and emerges from a widening green decoder as a softer seven.`,
    parts: [`Encoder`, `Code`, `Decoder`],
    // Exactly three steps; they appear one at a time as the reader scrolls.
    steps: [
      `Start with the grid on the left. Each dark square contributes to the numbers the encoder computes.`,
      `Only three numbers cross the gap here. What would the decoder lose if every seven got the same three numbers?`,
      `Look at the edges of the rebuilt digit. Errors at these pixels send a learning signal back through the decoder and encoder.`,
    ],
  },

  nextToken: {
    title: `Next-token prediction`,
    text: `Treat each word as one token. These illustrative probabilities show greedy generation. Follow the winning word into the next line.`,
    listLabel: `Candidate words ranked by probability`,
    // Each frame: the sentence so far, then candidates as [word, percent].
    // The first candidate is the one that gets appended.
    frames: [
      {context: "The ink", candidates: [["spread",58],["dried",27],["faded",15]]},
      {context: "The ink spread", candidates: [["across",62],["slowly",25],["out",13]]},
      {context: "The ink spread across", candidates: [["the",70],["both",20],["my",10]]},
      {context: "The ink spread across the", candidates: [["page",65],["desk",24],["floor",11]]},
    ],
  },

  clip: {
    title: `CLIP contrastive learning`,
    text: `Select a square to inspect a pair. Move the slider to change the simulated cosine similarities. Can you match each image to a caption at the starting position?`,
    // Exactly two image/caption pairs.
    pairs: [
      {digit: `7`, name: `seven`, caption: `a seven`},
      {digit: `3`, name: `three`, caption: `a three`},
    ],
    positive: `Positive`,
    negative: `Negative`,
    matched: `This is its paired caption.`,
    unmatched: `This caption belongs to the other image.`,
    slider: `Alignment`,
    play: `Play`,
    pause: `Pause`,
    replay: `Replay`,
  },

  quizzes: {
  "gap": {
    "topic": "Read the results",
    "question": "Training accuracy falls from 99% to 88%. Test accuracy falls from 91% to 86%. The gap went from ___ to ___ percentage points. On unseen digits the model got ___.",
    "options": [
      "2",
      "5",
      "8",
      "better",
      "worse"
    ],
    "answers": [
      "8",
      "2",
      "worse"
    ],
    "hint": "Subtract test accuracy from training accuracy in each run. Which score describes new pages?",
    "why": "The gap shrank because training accuracy fell faster. Test accuracy still fell five points."
  },
  "code": {
    "topic": "Change the task",
    "question": "Which codes let you recover the digit? ___ Which let you recover ink color? ___",
    "options": [
      "A only",
      "B only",
      "both",
      "neither"
    ],
    "answers": [
      "both",
      "A only"
    ],
    "hint": "Compare the two rows for seven. Could you tell them apart with each code?",
    "why": "Code B gives both sevens exactly the same vector. No reader of that vector alone can distinguish them."
  },
  "pixel": {
    "topic": "Rebuild one pixel",
    "question": "Which shared prediction gives the smallest **sum of squared errors** for targets 0 and 1?",
    "options": [
      "0",
      "0.5",
      "1"
    ],
    "answers": [
      "0.5"
    ],
    "hint": "Square each distance before adding. Two small errors may cost less than one large error.",
    "why": "At 0.5 each error contributes 0.25, for a total of 0.5. Either endpoint costs 1."
  },
  "token": {
    "topic": "Who chose the word?",
    "question": "After “The ink”, greedy generation chooses ___. Training on the original notebook rewards a higher probability for ___.",
    "options": [
      "spread",
      "dried",
      "faded",
      "paper"
    ],
    "answers": [
      "spread",
      "dried"
    ],
    "hint": "Read the tallest bar, then look back at the author’s sentence.",
    "why": "The model picks “spread” at 58%. The author wrote “dried”, so that word sets the training target."
  },
  "views": {
    "topic": "Design the pair",
    "question": "Which change most directly discourages using ink color to match two views?",
    "options": [
      "Shift both drawings slightly",
      "Randomize each view’s ink independently",
      "Use the same random ink for both views"
    ],
    "answers": [
      "Randomize each view’s ink independently"
    ],
    "hint": "Could you still match the pair by looking for the same color?",
    "why": "Independent colors break the link. A shared random color could actually help identify the pair."
  },
  "captions": {
    "topic": "Change the captions",
    "question": "Replace the three with a black seven and make the first seven red. Both captions now say “a seven”. With identical text vectors, can the red image score higher with its own caption?",
    "options": [
      "Yes, because the pair is on the diagonal",
      "Yes, if the image encoder sees red",
      "No, both similarities must tie"
    ],
    "answers": [
      "No, both similarities must tie"
    ],
    "hint": "In one row, compare the same image vector with two identical text vectors.",
    "why": "The two comparisons are identical. Captions like “red seven” and “black seven” would give the model a useful distinction."
  },
  "probe": {
    "topic": "Interpret a result",
    "question": "A linear probe scores 51% on balanced test data. A nonlinear classifier scores 94% on the same frozen vectors. What can you conclude?",
    "options": [
      "The encoder lost all color information",
      "The vectors contain a signal the nonlinear classifier can use",
      "Fine-tuning restored the missing information"
    ],
    "answers": [
      "The vectors contain a signal the nonlinear classifier can use"
    ],
    "hint": "Which part of the model changed between tests?",
    "why": "Both classifiers saw the same features. The nonlinear one could exploit a signal the linear probe missed. It might still be a shortcut such as paper color."
  }
},

  footer: {
    text: `The Learning Files`,
    top: `Back to top`,
  },
};
