# TSDoc for Functional RxJS Operators · Hover lab

[Course lesson](../../lessons/tsdoc-for-functional-rxjs-operators.md) · [Worksheet](../../lessons/tsdoc-for-functional-rxjs-operators.md#worksheet) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/tsdoc-for-functional-rxjs-operators.md)

## Predict

[Download the offline exercise](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/tsdoc-for-functional-rxjs-operators/TSDoc-Lab.html) or open [TSDoc-Lab.html](TSDoc-Lab.html) locally. Hover, focus or tap a name to compare the two policies.

From the course root, install the pinned dependencies with Node.js 22 or later.

```bash
cd labs/tsdoc-for-functional-rxjs-operators
npm ci
```

Open [demo.mts](demo.mts) in VS Code and hover over the four operator calls inside `pipe`. In each pair, compare the argument, the return type and the first sentence. If you have several TypeScript versions installed, choose the workspace version for this lab.

1. Both buffers hold one value. Reader A joins at 0 ms and leaves at 2 ms. Reader B joins at 6 ms. Which stream gives B a value immediately? Which starts its source again?
2. A burst delivers a at 0 ms, b at 100 ms and c at 200 ms. Both operators take 300 ms. Which one restarts the wait when c arrives?

## Verify

```bash
npm run demo
npm test
```

The demo uses virtual milliseconds. Each replay policy gets an independent cold source with the same schedule, `-a-b-c-d-|`. The two timing policies observe the same burst.

| Policy | Visible result | What determines it |
| --- | --- | --- |
| `replayWhileObserved(1)` | B receives a at 7, b at 9, c at 11 and d at 13, then completes at 15 | The source runs from 0 to 2 and again from 6 to 15. |
| `replayKeepConnected(1)` | B receives c at 6 and d at 7, then completes at 9 | The single connection runs from 0 to 9, including the reader gap. |
| `throttleTrailing(300)` | c at 300, completion at 600 | The first arrival starts the window. |
| `waitForSilence(300)` | c at 500, completion at 600 | The final arrival restarts the wait. |

[The tests](tsdoc.test.mjs) ask the TypeScript 5.8.3 language service for hover information at the imported calls. They extract the examples, supply the imports and type-check them against the generated declarations. Separate RxJS 7.8.2 tests verify values, timing and source subscriptions.

**Try changing one line.** In the demo, change the final `399ms` to `49ms` so the burst completes at 250 ms. Read the hover descriptions again before running the demo. One operator flushes immediately. The other waits until 300 ms. Restore the original delay afterwards.

The [four public descriptions](operators.mts) come from the reviewed [replay](https://github.com/hansschenker/rxjs-fp-style/blob/e5b270f4899e442566ae5845e0dcf3600fad96a0/src/replay.ts) and [timing](https://github.com/hansschenker/rxjs-fp-style/blob/e5b270f4899e442566ae5845e0dcf3600fad96a0/src/operators.ts) operators. The standalone lab keeps their policy choices and shortens the factory implementations. See the [TSDoc convention](https://github.com/hansschenker/rxjs-fp-style/blob/e5b270f4899e442566ae5845e0dcf3600fad96a0/CONTRIBUTING.md).

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
