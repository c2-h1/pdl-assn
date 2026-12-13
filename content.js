// ─────────────────────────────────────────────────────────────────────────────
// All of the site's text lives in this file. Edit it, save, and reload the page.
//
// Writing the essay (the `essay` field below):
//   • Leave a blank line between paragraphs.
//   • ## Heading {#some-id}   → section heading (the {#id} part is optional;
//                                it is what the chapter links jump to)
//   • ### Heading             → smaller heading
//   • **bold**   *italic*   [link text](https://example.com)
//   • {{dropout}} {{autoencoder}} {{transfer}} {{nextToken}} {{clip}}
//                             → places an interactive widget (on its own line)
//   • {{figure bert}}         → places a figure from the `figures` list below
//   • {{quiz transfer}}       → places a quiz from the `quizzes` list below
//   • Plain HTML also works anywhere if you need it.
//
// Text is wrapped in `backticks`, so ' and " can be typed freely. Avoid typing a
// backtick or ${ inside the text.
// ─────────────────────────────────────────────────────────────────────────────

const CONTENT = {
  title: `Representation Learning: what makes a good representation?`,

  cover: {
    headline: `Representation Learning: <i>What makes a good representation?</i>`,
    question: `20230251 정채현`,
    caption: `What remains useful beyond the original task?`,
    artLabel: `A printed bird becomes a set of contour responses, then a vector of feature activations.`,
    cards: [`Image`, `Features`, `Embedding`],
  },

  // Links in the sticky bar. Each id must match a {#id} heading in the essay.
  chapters: [
    {id: `representation`, label: `Representation`},
    {id: `objectives`, label: `Objectives`},
    {id: `transfer`, label: `Transfer`},
    {id: `drawing`, label: `Draw`},
    {id: `takeaway`, label: `Conclusion`},
  ],

  essay: `
## Introduction

When we covered regularization in class, I kept thinking about what we mean by learning “too much.” Regularization methods such as L2 and [dropout](https://www.jmlr.org/papers/v15/srivastava14a.html) can help prevent overfitting.

**L2 regularization** adds a penalty proportional to the sum of the squared weights to the training loss.

<math display="block"><msub><mi>ℒ</mi><mtext>total</mtext></msub><mo>=</mo><msub><mi>ℒ</mi><mtext>data</mtext></msub><mo>+</mo><mi>λ</mi><munder><mo>∑</mo><mi>i</mi></munder><msubsup><mi>w</mi><mi>i</mi><mn>2</mn></msubsup></math>

**Dropout** randomly sets some activations to zero during training. This encourages the network to rely less on any one unit.

{{dropout}}

{{figure dropout}}

But there’s another question I’m interested in. Even if a model generalizes well to new data on the same task, how much of what it learned can remain useful when the task changes?

**What information does a representation preserve, and how easily can a model use it for a new task?**

## Representations {#representation}

A **representation** is a way of describing data. For example, we can represent a 28 × 28 grayscale image of a handwritten digit as a vector of 784 pixel intensities.

A neural network can learn a different way to represent the same image. The activations of a hidden layer might capture features such as edges, curves and loops. Together, these activations form a **learned representation**.

How does the model learn which features to capture? That depends on what we train it to do.

### Autoencoders

An [autoencoder](https://pubmed.ncbi.nlm.nih.gov/16873662/) learns a representation by reconstructing its input. Without any constraints, it could simply learn to copy the input. One way to make this harder is to give the latent vector fewer dimensions than the input. This creates a **bottleneck**.

{{autoencoder}}

During training, we compare the reconstruction with the original image pixel by pixel. We use backpropagation to update both the encoder and the decoder. Since the decoder only sees the latent representation, the encoder learns to preserve details that help reduce reconstruction error.

Consider two ways of writing a seven. Both have a top bar and a diagonal stroke, but only one has a horizontal stroke through the middle.

<img src="figures/sevens.svg" alt="Two pixelated sevens with the same top bar and diagonal stroke. Only the seven on the right has a crossbar." width="360" height="174" style="display:block;width:100%;max-width:480px;height:auto;margin:24px auto">

{{quiz code}}

To reconstruct both images accurately, the autoencoder has to preserve the difference between them. But reconstruction alone doesn’t teach it that both digits are sevens.

Suppose the encoder learns features for the top bar, the diagonal stroke and the crossbar. A classifier trained on these features with labeled examples of both styles can learn to recognize a seven from the first two features and ignore the crossbar.

## Self-Supervised Learning {#objectives}

How did we train the autoencoder without ever telling it that the digit was a seven? The input image itself gave us the target for reconstruction. This is an example of **self-supervised learning**, where we get the training signal from the data itself.

But reconstruction is only one way to do this. Suppose we take a drawing of a bicycle facing left and flip it horizontally. To reconstruct each version correctly, the autoencoder has to preserve which way the bicycle faces. What if we ask the model to recognize that both versions came from the same drawing?

### Contrastive Learning

Now the direction matters much less. The wheels and the frame can help the model match the two drawings even when the bicycle faces opposite ways.

This is the idea behind **contrastive learning**. For example, [SimCLR](https://proceedings.mlr.press/v119/chen20j.html) applies two random transformations to the same image to create a **positive pair**. Views of other images in the batch serve as **negatives**. The model uses the same encoder for both views and learns to score matching pairs higher than mismatched ones.

{{figure views}}

{{quiz views}}

So the same two drawings can teach the model different things. Reconstruction requires it to tell left from right. Matching the drawings encourages it to focus on what stays the same. That can help a classifier recognize bicycles, but it may make it harder to predict which way they’re facing.

## Transfer Learning {#transfer}

Why is learning representations useful? Suppose we want to classify handwritten digits. We have thousands of images, but only a few of them are labeled.

We can first train an autoencoder to reconstruct all the images, including the unlabeled ones. This initial stage is called **pretraining**. To reconstruct the digits, the encoder may learn to represent features such as strokes, curves and loops.

Now we can replace the decoder with a classifier that takes the encoder’s representation as input and predicts the digit. We train the classifier on the labeled images and update the pretrained encoder along with it. Adapting the pretrained model this way is called **fine-tuning**.

{{transfer}}

This is an example of **transfer learning**. Our original goal was to classify digits, so why did we start by training a model to reconstruct them? Both tasks depend on the shapes of the digits. A feature that helps the decoder draw a loop can also help the classifier distinguish a 6 from a 5.

When the features learned during pretraining are useful for the downstream task, we can often learn that task with fewer labeled examples. How many fewer? Let’s try it with drawings.

## How does a neural network see your drawing? {#drawing}

Try drawing the word below. The network sees only your strokes and guesses among 20 categories. You have 20 seconds from your first stroke. Everything runs in your browser.

{{doodles}}

With 10 labels per category, a linear classifier reached **44.3%** accuracy using the autoencoder’s features and **68.2%** using the contrastive features.

We can see that the training objective matters through this experiment. Both models saw the same drawings, but the autoencoder learned to reconstruct each drawing while the contrastive model learned to match different versions of it. If we shift a bicycle drawing to the left, the autoencoder has to reproduce the wheels in their new positions. The contrastive model can still match the two drawings by how the wheels connect to the frame, a feature that may also help a classifier recognize other bicycles.

## Conclusion {#takeaway}

In regularization, I wondered whether a model could learn too much. What I find interesting about representation learning is that *a model can keep a detail even when it’s useful to ignore it.* 

Think back to the two sevens. The encoder doesn't have to forget the crossbar for a classifier to recognize both as sevens, instead a digit classifier can ignore the extra stroke, and a model studying handwriting can use it.

**What makes a good representation?** I believe that a good representation makes it easy to use the features that matter for a given task. When those features are useful across tasks, what the model learned from reconstructing an image can help it recognize what’s in the image, even if it never saw a label during pretraining.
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
      caption: `We can transform an image in different ways, as shown above.`,
      source: `Chen et al. (2020), Fig. 4 · original photograph by Von.grzanka (CC BY)`,
      url: `https://proceedings.mlr.press/v119/chen20j.html`,
    },
    simclr: {
      src: `figures/simclr.png`,
      caption: `SimCLR encourages two views of the same image to have similar representations.`,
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
    text: `Each training pass samples a new dropout mask, so different hidden units are deactivated.`,
    diagramLabel: `A network with three inputs, four hidden units, and two outputs. Each inactive hidden unit and its five connections fade together.`,
    layers: [`Input`, `Hidden`, `Output`],
  },

  autoencoder: {
    title: `Encoder–Decoder Architecture`,
    regionLabel: `Autoencoder walkthrough`,
    diagramLabel: `An encoder maps a handwritten seven to a code. A decoder reconstructs the seven from that code.`,
    parts: [`Encoder`, `Code`, `Decoder`],
    steps: [
      `The encoder converts the image into a vector called the latent representation.`,
      `This vector, often denoted by z, is the latent vector.`,
      `The decoder uses z to reconstruct the original image.`,
    ],
  },

  transfer: {
    title: `Pretraining, Then Fine-Tuning`,
    regionLabel: `Transfer learning walkthrough`,
    diagramLabel: `An encoder is first trained with a decoder to reconstruct a handwritten six. The decoder is then replaced by a classifier that outputs scores for the digits 0 to 9, and the classifier and encoder are trained together on labeled images.`,
    parts: [`Encoder`, `Code`, `Decoder`, `Classifier`],
    tags: [`unlabeled`, `label: 6`],
    update: `update`,
    steps: [
      `**Pretraining.** The autoencoder reconstructs every image, labeled or not. The reconstruction error updates both the encoder and the decoder.`,
      `We remove the decoder and attach a classifier. It takes the encoder’s representation as input and outputs a score for each digit.`,
      `**Fine-tuning.** On the labeled images, the classification error updates the classifier and the pretrained encoder.`,
    ],
  },

  nextToken: {
    title: `Next-Token Prediction`,
    text: `For convenience, here we treat each word as one token. The model chooses the most likely next token to generate a sentence. The probabilities are illustrative.`,
    listLabel: `Candidate words ranked by probability`,
    // Each frame: the sentence so far, then candidates as [word, percent].
    // The first candidate is the one that gets appended.
    frames: [
      {context: "The model", candidates: [["was",58],["learned",27],["can",15]]},
      {context: "The model was", candidates: [["trained",62],["tested",25],["built",13]]},
      {context: "The model was trained", candidates: [["on",70],["with",20],["for",10]]},
      {context: "The model was trained on", candidates: [["images",65],["text",24],["videos",11]]},
    ],
  },

  clip: {
    title: `Image–Text Similarity`,
    text: `Higher scores indicate closer matches. The slider simulates alignment using illustrative scores.`,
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
  },

  quizzes: {
    "code": {
      "topic": "Latent Representations",
      "question": "If the encoder ignores the horizontal stroke and produces the same latent representation for both images, can the decoder reconstruct both images correctly?",
      "options": [
        "Yes, because both images show the digit 7.",
        "No, because the decoder has no way to tell which seven had the extra stroke."
      ],
      "answers": [
        "No, because the decoder has no way to tell which seven had the extra stroke."
      ],
      "hint": "Does the decoder see the original image or just the latent representation?",
      "why": "The decoder receives the same input both times, so it draws the same seven twice. At least one reconstruction will be wrong."
    },
    "pixel": {
      "topic": "Reconstruction Error",
      "question": "Which prediction gives the smallest **sum of squared errors** if the decoder must use the same value for both images?",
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
      "topic": "Next-Token Prediction",
      "question": "After “The model”, greedy decoding chooses ___. In the training sentence “The model learned to classify images”, the target is ___.",
      "options": [
        "was",
        "learned",
        "can",
        "trained"
      ],
      "answers": [
        "was",
        "learned"
      ],
      "hint": "Compare the most probable token with the word that actually follows “The model” in the training data.",
      "why": "Greedy decoding selects “was” at 58%. Training rewards the model for assigning more probability to “learned”."
    },
    "views": {
      "topic": "Positive and Negative Pairs",
      "question": "A and B are crops of the same photo of a dog. C is a crop of a different photo of the same dog. In SimCLR, A and B form a ___ pair. A and C form a ___ pair.",
      "options": [
        "negative",
        "positive"
      ],
      "answers": [
        "positive",
        "negative"
      ],
      "hint": "Remember that similar photo piars have a positive correlation score.",
      "why": "SimCLR uses the source image to define a match. Two views of the same dog can count as negatives if they come from different photos."
    },
    "captions": {
      "topic": "Image–Text Similarity",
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
    }
  },

  // Wording used by every quiz.
  quizText: {
    label: `quiz`,
    pickOne: `Choose one answer.`,
    fillBlanks: `Select a blank, then choose a word. You can reuse words.`,
    blank: `Blank`,
    check: `Check answer`,
    correct: `Correct.`,
    tryAgain: `Not quite.`,
    solved: `Solved`,
  },

  footer: {
    text: `The Learning Files`,
    top: `Back to top`,
  },
};
