# AI collaboration report

20230251 정채현 / Chaehyeon Chung

# Tooling

I used Opus 5.5 Medium, GPT-6.2 Astra Light, and GPT-6.3 Astra Light, all under paid subscriptions.

# AI collaboration process

## 1. Outline

First I created an outline of what topic I wanted to use, along with the Regularization slides in class attached, as follows:

```
I'm going to write a blog post on representation learning. (It was mentioned briefly in the Regularization slides, but I wanted to dive deeper into it) here is my plan/draft.

The main idea is as follows: what makes a good representation?
Regularization methods such as L2 and Dropout can prevent overfitting, but less overfitting doesn't necessarily mean better generalization.
 we often think of generalization as preventing a model from memorizing too much, But we should focus on not how much a model learns, but how much of it can remain useful when the task changes.
 Does learning a good representation mean learning more information, or learning the right information?
 → what remains useful beyond the original task?

Then I'll introduce some examples/concepts in representation learning

What is a representation?
 autoencoders
 latent representations, encoder–decoder architecture
 Learn representations by reconstructing inputs or modeling how data is generated.
 → models can learn meaningful features

Then how do we learn this representation? (keep it short, just like an example)
 self-supervised learning 

1. generative learning

- models can train from unlabeled data by ntp
- masked language modeling (BERT), next-token prediction (GPT)
- like autoencoders, it uses information from the data itself to create learning objectives.

1. contrastive learning&#x20;

- Learn representations by comparing related and unrelated examples.
- Positive pairs should have similar representations; negative pairs should be distinguishable.

why is learning representations useful? → transfer learning

- pretraining, fine-tuning
- Show how representations learned through reconstruction, prediction, or contrastive objectives can support downstream tasks.\
  &#x20;
- Discuss why representations can transfer even when the original training objective differs from the target task.\
  &#x20;transfer learning
- pretraining and fine-tuning.
- pretraining on a task with lots of data, and then adapt the model to the original task
- the representation transfers beyond the original training objective.

Conclusion: what makes a good representation?

- the value of a representation depends not only on how much information it contains, but on which information it preserves.
- not sure yet: ask AI

fix anything that is incorrect, and suggest a good conclusion. The final blog post should be in English, ~1200 words. Don't write the draft yet, just revise my plan whereever needed.

the grading criteria is as follows:

| Accurate Understanding          | 30% | Does the work accurately explain the concept and demonstrate an understanding of why it works?  |
| ------------------------------- | --- | ----------------------------------------------------------------------------------------------- |
| Effective Explanation           | 30% | Do the visualization and interactive elements meaningfully help readers understand the concept? |
| Original & Creative Exploration | 30% | Does the work present the student’s own questions, experiments, or perspectives?                |
| Critical Adoption of AI Tools   | 10% | Has the student critically evaluated AI-generated outputs and incorporated their own judgment?  |
```

## 2. Revision

Since I’m bad at writing in English, I tried to write an outline of what I wanted to do, and then the LLMs will fill in the content for me. However, I learned that LLMs are very bad at write-like-me. So I added the prompt

```
can you remove the analogy, and rather just look at my outline, and use phrases and ideas verbatim whenever u can?
```

and it started to write more like what I wanted it to be. 

Also when I tried to make the website one-shot, it ended up putting the text into the HTML and JavaScript. 

That made the content hard to edit, because changing a sentence meant digging through the code. So I asked for a refactor that moved all the text into one file (content.js), so I could revise the content separately from the code.

```
"can u refactor the codebase so that the text is in a certain file so that i can edit the content easily?"
```

I also asked for several minor revisions of the content, such as (add

## 3. Design

I used https://www.mosbyfiles.com/ as a design reference. 

```
the design rules are as follows:
https://www.mosbyfiles.com/
use this kind of design, animation, and interactivity. also use the palette
```

## 4. Interactivity

I referenced my own work, which is an educational advent calendar website for freshmen to better understand AI and algorithms, that I’ve been working on (I own the repo) It referenced the style of quizzes that test understanding.

```
use http://2026-advent-calendar.poscat.team/ as a reference (i made this website), and add quiz questions to help the understanding of the topic. make sure to remember the limit of 1200 words. if u have access to my github u can probably just check it at https://github.com/c2-h1/2026-advent-calendar
```

Although the original blog had some interactive components like the quiz or scrollytelling, I felt that there should be some more creative exploration. For an interactive wow point, I asked ChatGPT for ideas. 

```
i think i need something "cooler" to get better points, ... can you suggest what cool component with a wow point i should add here?
```

It  came up with some good options, and then I recalled the game that I played recently. 

```
can i do the draw your own thing on a more complicated task than mnist? i think i saw some game where you draw some keyword and ai tries to guess it
```

It immediately found that it Google's Quick, Draw!, and that Google publicly released the entire training dataset with 50 million human drawings, 345 categories and free to use with attribution. So I decided to go with the AI’s recommendations on how to integrate this into my blog. 

## 5. Conclusion

I used Codex to review my work before submission.

```
review my whole post and see if the flow and context is ok, all questions are answered, no typos. 이게 내 원래 plan인데 기승전결이 잘 맞는지를 중점적으로 봐줘. answer in english
```

Then it gave a review based on

- Narrative flow
- Are all your original questions answered
- Technical accuracy
- Proofreading and wording

I found that it understands my narrative flow pretty well, and it was able to find some under-explained connections and unresolved questions in my blog post. It found that I didn’t explain how easily information can be used in representation learning, so it suggested that I add the explanation of a linear probe, so I accepted it. For Proofreading and wording section, it was mostly minor, and its revisions felt like AI-generated wording, so I didn’t accept it.

# Deployment

AI helped me with GitHub Pages deployment. Although I’ve deployed personal websites and school club websites like https://2026-advent-calendar.poscat.team, I’m not used to the process yet, so AI was very helpful.

```
can u set up GitHub Pages for pdl-assn so the live blog updates whenever i push edits to main?
```