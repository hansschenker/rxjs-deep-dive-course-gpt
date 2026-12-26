# RxJS Deep Dive · Video course

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author

[Series credits and introduction](credits.md) · [The book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) · [Part I reading edition](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/editions/RxJS-Deep-Dive-Part-I.pdf)

A traveller types Bern. The station finder shows the right results. Then Berlin comes back. Can you find the moment when the earlier reply should have lost permission to reach the screen?

This is the opening question of the course. The [book manuscript](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) is the source for explanations, examples, historical references and tests. This repository holds recording notes, spoken passages, visual cues and questions for learners. The four Part I lessons and the [CF-25 companion lesson](lessons/CF-25.md) are drafts. No video has been recorded.

## Part I · The origins of a reactive workflow

| Lesson | Book pages | What the audience does |
| --- | --- | --- |
| [1 · How did Berlin get back on the screen?](lessons/01-history.md) | 3–12 | Reconstruct a failure from five events, then trace the idea back to early Rx. |
| [2 · What does “the first two” count?](lessons/02-linq.md) | 13–16 | Choose a position for a limit and predict how much work it saves. |
| [3 · Who makes the next move?](lessons/03-rx-net.md) | 17–24 | Compose a button, a callback and a Promise through one interface. Compare two timing rules. |
| [4 · When does an answer become stale?](lessons/04-first-principles.md) | 25–35 | Choose when to cancel a lookup, [follow a paginated search](lessons/04-first-principles.md#a-two-level-teaching-model) and [compare four policies for competing requests](lessons/04-first-principles.md#a-three-level-teaching-model). |

## CF-25 · Time, Motion and State in Reactive Computation

[Run the Motion Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/) · [Open the lesson](lessons/CF-25.md) · [Download the offline Motion Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-25/Motion-Lab.html) · [Book companion to Chapter 10](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/5a06aec76a4f2f7533c1b9f59cad96301755abd9/chapters/motion.md)

At 400 ms two train symbols are at 40. At 450 ms the destination changes to 20. How can one train jump all the way to 100 when both have cancelled the old movement? Use the [prediction card](figures/motion-question.svg) before uncovering [the four observations](figures/motion-reveal.svg).

This companion to *Time as an input* builds on [Lesson 4](lessons/04-first-principles.md#read-the-pipeline-after-the-predictions). Choose an experiment below to open it in your browser. For offline use, save [Motion-Lab.html](labs/CF-25/Motion-Lab.html) and open it locally. Each experiment pauses for a prediction. Press **Next** to reveal an event or **Replay** to see the complete run. No installation is needed for the browser lab.

| Run in browser | Recording cue | TypeScript source | Change one thing |
| --- | --- | --- | --- |
| [Redirect](https://netxpert.ch/rxjs-deep-dive-course-gpt/#redirect) | [Where does the symbol start?](lessons/CF-25.md#1--redirect) | [redirect.mts](labs/CF-25/redirect.mts) | Change the target from 20 to 60. Predict which way each train moves. |
| [Coast](https://netxpert.ch/rxjs-deep-dive-course-gpt/#coast) | [Does the car stop?](lessons/CF-25.md#2--coast) | [coast.mts](labs/CF-25/coast.mts) | Release the accelerator at 250 ms. Predict the distance at 1,000 ms. |
| [Monitor](https://netxpert.ch/rxjs-deep-dive-course-gpt/#monitor) | [Which reports get through?](lessons/CF-25.md#3--monitor) | [monitor.mts](labs/CF-25/monitor.mts) | Give the gauge a longer interval while leaving the icon connected. |

### Run the CF-25 experiments

For the TypeScript scripts and tests, use Node.js 22 or later. Begin in the **course repository**. The three experiments share the [RxJS 7.8.2 implementation](labs/CF-25/CF-25.mts) and [16 checks](labs/CF-25/CF-25.test.mts), including 100 generated acceleration and observation histories.

```bash
cd labs/CF-25
npm ci
npm test
npm run demo:cf25
```

To show just one run after building, use `node dist/redirect.mjs`, `node dist/coast.mjs` or `node dist/monitor.mjs` from that directory. Each script starts with one adjustable parameter. Run `npm run build` after editing a script. The offline HTML has its own copy of the compiled workflow and controls for changing parameters.

## Prepare the demonstration once

For **Part I**, use a separate checkout of [the book revision for Part I](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/tree/d0382e9e790d0296c0a4afe044f485b137c82a83). In its root directory, run the following commands with Node.js 22 or later.

```bash
npm ci
npm test
npm run demo
npm run demo:sources
npm run demo:pagination
npm run demo:flattening
```

Keep the terminal output hidden until the audience has made a prediction. Show the relevant section only. The station search and pagination use virtual milliseconds. The presenter can explain one instant at any pace.

| Command | What to show |
| --- | --- |
| `npm run demo` | The four station search sections, one per lesson. |
| `npm run demo:sources` | The [station choice exercise](lessons/03-rx-net.md#one-unifying-interface-for-event-sources) in Lesson 3, with a real Promise and no clock. |
| `npm run demo:pagination` | Seven runs for the [two-level teaching model](lessons/04-first-principles.md#a-two-level-teaching-model) in Lesson 4. Compare the visible results before revealing the request counts. |
| `npm run demo:flattening` | Six runs for the [three-level teaching model](lessons/04-first-principles.md#a-three-level-teaching-model) in Lesson 4. Compare four policies, then close one or both views during a lookup. |

[Example functions](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-search.ts) · [Demonstration](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/demo.ts) · [Checks](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/station-search.test.mjs) · [Full-size timing figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/d0382e9e790d0296c0a4afe044f485b137c82a83/figures/when-ber-closes.svg)

### Lesson 4 recording visuals

Open each widescreen figure on its own. [Computational movement](figures/pagination-movement.svg) pauses on page two. [Computational topology](figures/pagination-topology.svg) adds a second input and a second display. [The late badge](figures/pagination-replay.svg) puts both arrangements on one clock. The [book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination-demo.ts) supplies the times.

### Three levels of reactive learning

Use [Lesson 4](lessons/04-first-principles.md#a-three-level-teaching-model) with [book pages 33–35](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/04-first-principles.md#a-three-level-teaching-model).

1. **Reactive Examples** · [Pause when Bern arrives](figures/flattening-question.svg). Let the viewer predict which reply will reach the traveller.
2. **Reactive Experiments** · [Reveal four timelines](figures/flattening-policies.svg). Compare `mergeMap`, `switchMap`, `concatMap` and `exhaustMap` on the same two arrivals.
3. **Reactive Applications** · Close the list at 120 ms. Follow the badge into the [shared model](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening.ts) and verify who keeps the lookup alive in the [tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs).

## How a chapter becomes a lesson

Begin with one question that can be answered by looking at the screen. Pause before the decisive event. Give the audience enough information to predict it. Show the trace and only then reveal the source. Close with one changed assumption that the audience can test.

When a chapter changes, rerun its examples and review the corresponding lesson. Update the revision links together after checking the times and the wording. Part I runs from the book. CF-25 includes a local teaching copy of [the foundation’s workflows](https://github.com/hansschenker/rxjs-cf/blob/32b7f453f8ced451132fada86c927b946433e770/examples/CF-25.mts) so presenters can run all three demonstrations from one checkout. The course lab opens at the prediction for each scene. The [book plan](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/journey.md) guides the later modules.

The AI co-author contributed research, drafting, screen demonstrations and verification. The earlier companion text *From folds to RxJS* credits **GPT-6.3 Astra** as AI co-author. See the [screen credits and spoken opening](credits.md) for the series attribution.
