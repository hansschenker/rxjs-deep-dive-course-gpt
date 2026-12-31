# Currying as a Design Strategy · Report lab

[Lesson and answer key](../../lessons/currying-as-a-design-strategy.md#worksheet) · [Offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/currying-as-a-design-strategy/Currying-Design-Lab.html) · [Operators](operators.mts) · [Demo](demo.mts) · [Tests](currying-as-a-design-strategy.test.mjs)

**Will the first result change if the last result arrives at the same time?** Request A, B and C together. Only the number of active loads changes.

## Predict

Open [Currying-Design-Lab.html](Currying-Design-Lab.html) locally. Choose one, two or three simultaneous loads. Ask when C starts, then predict the start time of a hypothetical fourth request. Try a downstream stop at 12 or 35 ms. The page is a self-contained scheduling model. The TypeScript project runs the real RxJS operators.

## Run

Use Node.js 22 or later. From this directory, run the following commands.

```bash
npm ci
npm run demo
npm test
```

The [demo](demo.mts) supplies a timer for each request on a virtual clock. The [operator module](operators.mts) fixes the loader once and provides three named limits and a custom limit. It includes a small two-stage adapter over RxJS 7.8.2, so the [original project](https://github.com/hansschenker/rxjs-curried/blob/068a10529852866c89d76ce474a421249cd1ebcc/examples/functional/reports.ts) is optional.

| Call inside `pipe` | Reports and virtual times in ms | Completion in ms |
| --- | --- | ---: |
| `loadSequentially` | A 30, B 40, C 45 | 45 |
| `loadTwoAtOnce` | B 10, C 15, A 30 | 30 |
| `loadThreeAtOnce` | C 5, B 10, A 30 | 30 |
| `mergeMapLoad(3)` | C 5, B 10, A 30 | 30 |
| `loadTwoAtOnce, takeUntil(timer(12, clock))` | B 10 | 12 |

## Verify

The tests compare named and configurable operators with native `mergeMap(load, n)`. They check when a queued request starts, which subscriptions a stop cancels, whether a second reader continues, how a failure closes other loads and when an invalid limit fails.

To test your own design, replace the loader with a function returning a cold Observable for one request. Preserve the `reportOperators(load)` call. Which expectations about the queue still hold if a request sends several progress values?

*Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*
