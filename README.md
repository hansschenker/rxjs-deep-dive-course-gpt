# RxJS Deep Dive · Video course

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author

[Series credits and introduction](credits.md) · [The book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) · [Part I reading edition](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a7baf508c98fa3b4937304674f34adc36a07306c/editions/RxJS-Deep-Dive-Part-I.pdf)

A traveller types Bern. The station finder shows the right results. Then Berlin comes back. Can you find the moment when the earlier reply should have lost permission to reach the screen?

This is the opening question of the course. The [book manuscript](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) is the source for explanations, examples, historical references and tests. This repository holds recording notes, spoken passages, visual cues and questions for learners. The four lessons below are drafts. No video has been recorded.

## Part I · The origins of a reactive workflow

| Lesson | Book pages | What the audience does |
| --- | --- | --- |
| [1 · How did Berlin get back on the screen?](lessons/01-history.md) | 3–6 | Reconstruct a failure from five events, then trace the idea back to early Rx. |
| [2 · What does “the first two” count?](lessons/02-linq.md) | 7–10 | Choose a position for a limit and predict how much work it saves. |
| [3 · Who makes the next move?](lessons/03-rx-net.md) | 11–18 | Compose a button, a callback and a Promise through one interface. Compare two timing rules. |
| [4 · When does an answer become stale?](lessons/04-first-principles.md) | 19–24 | Change the cancellation boundary and observe a reply disappear. |

## Prepare the demonstration once

Use a separate checkout of [the book revision for Part I](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/tree/a7baf508c98fa3b4937304674f34adc36a07306c). In its root directory, run the following commands with Node.js 22 or later.

```bash
npm ci
npm test
npm run demo
npm run demo:sources
```

The first demonstration prints all four sections at once. The second runs the separate [station choice exercise](lessons/03-rx-net.md#one-unifying-interface-for-event-sources) for Lesson 3. Keep the terminal output hidden until the audience has made a prediction. Show the relevant section only. The timed search uses virtual milliseconds. The station choice uses a real Promise and no clock. The presenter can explain one instant at any pace.

[Example functions](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a7baf508c98fa3b4937304674f34adc36a07306c/src/station-search.ts) · [Demonstration](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a7baf508c98fa3b4937304674f34adc36a07306c/src/demo.ts) · [Checks](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a7baf508c98fa3b4937304674f34adc36a07306c/test/station-search.test.mjs) · [Full-size timing figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/a7baf508c98fa3b4937304674f34adc36a07306c/figures/when-ber-closes.svg)

## How a chapter becomes a lesson

Begin with one question that can be answered by looking at the screen. Pause before the decisive event. Give the audience enough information to predict it. Show the trace and only then reveal the source. Close with one changed assumption that the audience can test.

When a chapter changes, rerun its examples and review the corresponding lesson. Update the revision links together after checking the times and the wording. Keep runnable code in the book. The [book plan](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/journey.md) guides the later modules.

The AI co-author contributed research, drafting, screen demonstrations and verification. The earlier companion text *From folds to RxJS* credits **GPT-6.3 Astra** as AI co-author. See the [screen credits and spoken opening](credits.md) for the series attribution.
