# RxJS Deep Dive · Video course

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author

[Series credits and introduction](credits.md) · [The book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) · [Part I reading edition](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/editions/RxJS-Deep-Dive-Part-I.pdf)

A traveller types Bern. The station finder shows the right results. Then Berlin comes back. Can you find the moment when the earlier reply should have lost permission to reach the screen?

This is the opening question of the course. The [book manuscript](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) is the source for explanations, examples, historical references and tests. This repository holds recording notes, spoken passages, visual cues and questions for learners. The four lessons below are drafts. No video has been recorded.

## Part I · The origins of a reactive workflow

| Lesson | Book pages | What the audience does |
| --- | --- | --- |
| [1 · How did Berlin get back on the screen?](lessons/01-history.md) | 3–12 | Reconstruct a failure from five events, then trace the idea back to early Rx. |
| [2 · What does “the first two” count?](lessons/02-linq.md) | 13–16 | Choose a position for a limit and predict how much work it saves. |
| [3 · Who makes the next move?](lessons/03-rx-net.md) | 17–24 | Compose a button, a callback and a Promise through one interface. Compare two timing rules. |
| [4 · When does an answer become stale?](lessons/04-first-principles.md) | 25–35 | Choose when to cancel a lookup, [follow a paginated search](lessons/04-first-principles.md#a-two-level-teaching-model) and [compare four policies for competing requests](lessons/04-first-principles.md#a-three-level-teaching-model). |

## Prepare the demonstration once

Use a separate checkout of [the book revision for Part I](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/tree/d0382e9e790d0296c0a4afe044f485b137c82a83). In its root directory, run the following commands with Node.js 22 or later.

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

When a chapter changes, rerun its examples and review the corresponding lesson. Update the revision links together after checking the times and the wording. Keep runnable code in the book. The [book plan](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/journey.md) guides the later modules.

The AI co-author contributed research, drafting, screen demonstrations and verification. The earlier companion text *From folds to RxJS* credits **GPT-6.3 Astra** as AI co-author. See the [screen credits and spoken opening](credits.md) for the series attribution.
