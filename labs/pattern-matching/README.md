# Pattern Matching in TypeScript · Counter lab

[Lesson and worksheet](../../lessons/pattern-matching.md#worksheet) · [Course](../../README.md) · [Download the offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/pattern-matching/Pattern-Matching-Lab.html)

A clock sends four ticks. Only one increments the count. How many reach the update function?

## Predict first

Open [Pattern-Matching-Lab.html](Pattern-Matching-Lab.html) locally in a browser. Predict which readers receive a model at each of ten instants. Check the highlighted transition and the source connection count. The page replays the reference run in JavaScript. Edits to the TypeScript affect the demo and tests below.

## Run the workflow

Use Node.js 22 or later. From the course root run these commands.

```bash
cd labs/pattern-matching
npm ci
npm run demo
npm test
```

1. [counter.mts](counter.mts) defines the four rules and the shared model. Keep one instance for both readers.
2. [demo.mts](demo.mts) supplies a live input and virtual time. Compare the lines for **source sends**, **action reached scan** and **sees**. At 50 ms you should find two of these. At 70 ms you should find one.
3. [counter.test.mjs](counter.test.mjs) checks the rules, all 511 histories through eight actions, the shared timeline, reconnection, completion, failure and a change of object identity. The tests compile the TypeScript first.
4. Try the [reset assignment](../../lessons/pattern-matching.md#assignment). Run `npm run build` after changing the action type and before adding the two new cases.

## Check the trace

| Observation | Virtual milliseconds |
| --- | --- |
| Source sends a tick | 10, 30, 50, 70 |
| A tick reaches the reducer | 10, 30, 50 |
| A tick increases the count | 30 |
| A receives a model | 0, 20, 30, 40 |
| B receives a model | 35, 40 |
| One connection to the input | Opens at 0, closes at 60 |

The clock belongs to the test. No real timer or network service is needed after installation. The [book version](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/pattern-matching.md) uses the same counter and clock.

*Hans Schenker · Author and teaching direction · ChatGPT (OpenAI) · AI co-author*
