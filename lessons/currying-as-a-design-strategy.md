# Currying as a Design Strategy

[Course](../README.md) · [Level 1](../course-outline.md#3-decide-who-remembers-the-count) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/currying-as-a-design-strategy/Currying-Design-Lab.html) · [Run the RxJS lab](../labs/currying-as-a-design-strategy/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/currying-as-a-design-strategy.md)

**Learning goal** · Save a loading rule once, offer the caller a named concurrency choice and verify exactly when a waiting request can start.

## Intuition · Design the call first

A dashboard should load up to three reports at once. An archive must process the same requests one at a time. A third screen reads a limit from its settings. All three use the same loader.

Write the line you would like each developer to have. How many details of the loader should that person need to know?

<details>
<summary>Compare the three application calls</summary>

```ts
const dashboard$ = requests$.pipe(loadThreeAtOnce)
const archive$ = requests$.pipe(loadSequentially)
const custom$ = requests$.pipe(mergeMapLoad(limit))
```

The first two developers have a name for the entire decision. The third supplies the only setting that varies. Each line describes a workflow. A subscription starts its own run.

</details>

## Specification · Make one decision at a time

[Earlier](curried-operator-functions.md) we saved a balance rule and left the seed open. This time we save a loader and leave the number of active subscriptions open.

| Step | Write | What did we just decide? |
| --- | --- | --- |
| 1 | `const mergeMapLoad = mergeMap(load)` | Turn each request into an inner Observable and merge its values. |
| 2 | `const loadThreeAtOnce = mergeMapLoad(3)` | Run at most three loads per subscription. Queue later requests in arrival order. |
| 3 | `const reports$ = requests$.pipe(loadThreeAtOnce)` | Apply this policy to a particular request stream. |

For step 1, the [original implementation](https://github.com/hansschenker/rxjs-curried/blob/068a10529852866c89d76ce474a421249cd1ebcc/examples/functional/reports.ts) imports `mergeMap` from `rxjs-curried/strict`. The [lab](../labs/currying-as-a-design-strategy/operators.mts) implements this one curried form locally using RxJS 7.8.2. If you import `mergeMap` directly from `rxjs`, `mergeMap(load)` already accepts a source and allows unlimited overlap. To choose three in one native call, write `mergeMap(load, 3)`.

**The design move** is to keep the result of step 1. The [demo](../labs/currying-as-a-design-strategy/demo.mts) binds the loader once with `reportOperators(load)`. The application can use any returned name without knowing how the strict form works.

## Worksheet

Use paper first. Then [download Currying-Design-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/currying-as-a-design-strategy/Currying-Design-Lab.html) and open it locally. Choose a policy and a stop time. The worksheet models one reader. The TypeScript tests below run the actual operators.

### 1 · Who sees a result first?

Requests A, B and C arrive in order at 0 ms. The source then completes. From the instant each load starts, A needs 30 ms, B needs 10 ms and C needs 5 ms. Each emits once and completes immediately after emitting.

| Operator | When does C start? | First report and time | When does the output complete? |
| --- | --- | --- | --- |
| `loadSequentially` | ? | ? | ? |
| `loadTwoAtOnce` | ? | ? | ? |
| `loadThreeAtOnce` | ? | ? | ? |

<details>
<summary>Check the queue and results</summary>

| Operator | C starts | Results in order | Completion |
| --- | ---: | --- | ---: |
| `loadSequentially` | 40 ms | A at 30, B at 40, C at 45 | 45 ms |
| `loadTwoAtOnce` | 10 ms | B at 10, C at 15, A at 30 | 30 ms |
| `loadThreeAtOnce` | 0 ms | C at 5, B at 10, A at 30 | 30 ms |

With two slots, C waits for B. With three, C starts immediately. A runs for the same 30 ms either way. Measuring only the final completion would hide the earlier first result.

</details>

### 2 · When can D start?

Leave the worksheet set to let every load finish. Imagine D arrives just behind C at 0 ms. Predict the first free slot under each policy. Then select two slots and a stop at 12 ms. Could D have started?

<details>
<summary>Check which completion gives D a slot</summary>

With one slot, D starts when C finishes at 45 ms. With two, D starts at 15 ms because B's earlier completion at 10 admits C first. With three, C finishes at 5 ms and D can start. Under the two-slot policy a stop at 12 discards D before the loader runs for it.

</details>

**Change the evidence.** In a separate four-request test, A emits progress at 1 ms and completes at 5 ms. B and C complete at 7 and 8 ms. D needs 1 ms. Keep three slots. Does the progress update let D start early?

<details>
<summary>Check the subscription time</summary>

D starts at 5 ms and emits at 6 ms. The progress value reaches the reader at 1 ms, while A still holds a slot. Find `expectSubscriptions(D.subscriptions)` in the [test file](../labs/currying-as-a-design-strategy/currying-as-a-design-strategy.test.mjs). Its assertion checks the start directly.

</details>

### 3 · Whose work stops?

Return to the original three requests. Two readers subscribe at 0 ms to the same `pair$`. Only the second has a stop signal.

```ts
const pair$ = requests$.pipe(loadTwoAtOnce)
const stopped$ = pair$.pipe(takeUntil(timer(12, clock)))
```

Which loads are active at 12 ms? Which subscriptions end then? Move the stop to 35 ms in the worksheet and compare the two-slot run with the sequential run.

<details>
<summary>Check cancellation and sharing</summary>

Both readers receive B at 10 ms. Each starts its own C then. At 12 ms the second reader completes and its A and C subscriptions end. The first still receives C at 15 and A at 30. Reusing the operator shares a decision. There is no `share` in this pipeline, so each reader has a separate queue.

At 35 ms the two-slot run has already finished. The sequential run delivered A at 30, then started B. The stop cancels B and C never starts. These timers support cancellation. An external operation needs a teardown that can stop its work.

</details>

### 4 · Give another developer a comfortable call

A small dashboard wants at most two loads. A larger one reads its limit from a validated setting. Which call would you give each developer? Write one hover sentence explaining what happens to a waiting request.

<details>
<summary>Compare a possible design</summary>

```ts
const small$ = requests$.pipe(loadTwoAtOnce)
const large$ = requests$.pipe(mergeMapLoad(limit))
```

A useful hover for the small dashboard reads “Run up to two loads at once. Each completion admits the next queued request.” The custom factory rejects invalid limits when configured. That check belongs to our example. For a policy that never varies, a named operator spares every caller the same setup.

</details>

## Verification · Run and change the experiment

From the course root with Node.js 22 or later, run the following commands.

```bash
cd labs/currying-as-a-design-strategy
npm ci
npm run demo
npm test
```

The demo prints five runs. Compare `loadThreeAtOnce` and `mergeMapLoad(3)`. Both should give C, B, A at 5, 10 and 30 ms. The tests also compare these policies against native `mergeMap` and inspect the subscriptions.

**Try one edit.** In [demo.mts](../labs/currying-as-a-design-strategy/demo.mts), change only `mergeMapLoad(3)` in the definition of `custom$` to `mergeMapLoad(2)`. Update the printed label to match. Predict which of the other runs it will now match. Re-run the demo and explain why the existing `dashboard$` is unaffected.

[Review the design in the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/currying-as-a-design-strategy.md) · [Practice documenting a policy](tsdoc-for-functional-rxjs-operators.md) · [Inspect the original report tests](https://github.com/hansschenker/rxjs-curried/blob/068a10529852866c89d76ce474a421249cd1ebcc/test/reports.test.mjs)

## Essential Statement

> **The operator author manages the complexity. The application developer expresses the intention.**

[Essential Statement 285 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#currying-as-a-design-strategy)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
