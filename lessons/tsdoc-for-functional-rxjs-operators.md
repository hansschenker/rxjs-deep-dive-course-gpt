# TSDoc for Functional RxJS Operators

[Course](../README.md) · [Level 1](../course-outline.md#3-decide-who-remembers-the-count) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/tsdoc-for-functional-rxjs-operators/TSDoc-Lab.html) · [RxJS lab](../labs/tsdoc-for-functional-rxjs-operators/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/tsdoc-for-functional-rxjs-operators.md)

**Learning goal** · Read an operator's hover, predict a result that its type leaves open and write a test that could disprove the documentation.

## Intuition · Would you approve this change?

A station display shows the latest announcement. A colleague proposes changing one line. The buffer keeps one value in both versions.

```diff
- const display$ = messages$.pipe(replayWhileObserved(1))
+ const display$ = messages$.pipe(replayKeepConnected(1))
```

A opens the display, then closes it. B opens it later. Both versions compile. Before you approve the change, write one question about what the source does while the display is closed.

In [Functional RxJS Programming](functional-rxjs-programming.md) we gave each policy a name. This lesson asks whether someone else can use that name and its documentation to predict a trace.

## Specification · Inspect the imported name

Choose one of two routes. The offline exercise uses excerpts from our actual TSDoc. The TypeScript project lets you inspect the imported calls and run the real RxJS 7.8.2 experiment.

- **Browser** · [Download TSDoc-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/tsdoc-for-functional-rxjs-operators/TSDoc-Lab.html), open the file and hover over, focus or tap the operator names. Complete the replay and timing predictions.
- **Editor** · From the course root, enter `labs/tsdoc-for-functional-rxjs-operators` and run `npm ci` with Node.js 22 or later. Open [demo.mts](../labs/tsdoc-for-functional-rxjs-operators/demo.mts) in VS Code. Start with the calls inside `pipe`. Leave the [definitions](../labs/tsdoc-for-functional-rxjs-operators/operators.mts) closed for the first attempt.

Both replay factories have the same shape.

```ts
type ReplayFactory = (bufferSize: number) =>
  <T>(source$: Observable<T>) => Observable<T>
```

Read from left to right. The number configures capacity. The result is a unary operator waiting for a source. The source supplies `T`. Nothing in that signature fixes what happens at zero subscribers.

## Worksheet

### 1 · What does B see first?

For each run, A and B use the same shared output. Each connection starts a fresh cold sequence. Its values a, b, c and d arrive 1, 3, 5 and 7 ms after connection. It completes 9 ms after connection. A subscribes at 0 ms and unsubscribes at 2 ms. B subscribes at 6 ms and stays.

| Hover over | First value and time for B | Time of B's completion | Upstream connection intervals |
| --- | --- | --- | --- |
| `replayWhileObserved(1)` | ? | ? | ? |
| `replayKeepConnected(1)` | ? | ? | ? |

Find the sentence that explains each prediction. Why do both operators produce the same result for A?

<details>
<summary>Check the two readings</summary>

A receives a at 1 ms, before the gap in both runs.

| Policy | What B receives | Source |
| --- | --- | --- |
| While observed | a at 7, b at 9, c at 11, d at 13, complete at 15 | Connected 0–2 and 6–15 |
| Keep connected | c immediately at 6, d at 7, complete at 9 | Connected 0–9 |

At 5 ms the second feed stores c, replacing b. The first feed is disconnected then. When B arrives, its new connection restarts this particular cold source.

</details>

### 2 · Which word would you keep?

A reviewer shortens the hover to “Clear the buffer when the last reader leaves.” Read the actual text again. A third display C opens at 16 ms, after both runs completed. Does C restart either feed? What happens if the earlier connection ended with an error?

<details>
<summary>Check the missing condition</summary>

Keep **active**. Both operators retain d after successful completion. C receives d and completion at 16 ms with no new connection. Both allow a fresh attempt after an error. The [tests](../labs/tsdoc-for-functional-rxjs-operators/tsdoc.test.mjs) check the late subscription and the error case separately.

</details>

### 3 · Which clock moves?

The input sends a at 0, b at 100 and c at 200 ms. Hover over `throttleTrailing(300)` and `waitForSilence(300)`. Predict both the value time and the completion time.

| Scenario | Trailing throttle | Wait for silence |
| --- | --- | --- |
| Source completes at 600 ms | ? | ? |
| Source completes at 250 ms | ? | ? |
| Reader unsubscribes at 250 ms while source stays open | ? | ? |

<details>
<summary>Check the deadlines</summary>

With completion at 600, the throttle delivers c at 300 and the quiet period delivers c at 500. Both complete at 600. With completion at 250, waiting for silence releases c and completes immediately. The trailing throttle delivers c and completes at 300. If the reader unsubscribes at 250 instead, both pending deliveries are cancelled and the reader gets no completion notification.

</details>

### 4 · Write the hover you needed

Write a TSDoc comment above `replayWhileObserved`. Give a colleague only your comment and the signature. Can they answer tasks 1 and 2? Document the argument at the current stage. Explain what the resulting operator does when applied to a source.

<details>
<summary>Compare with our example</summary>

````ts
/**
 * Share one connection and replay recent values to late subscribers.
 * The first reader connects. When the last reader leaves an active source,
 * disconnect and clear the buffer. Completion preserves the buffer.
 * After an error the next reader starts fresh.
 *
 * @param bufferSize - Maximum number of recent values to replay. Use a positive integer.
 * @returns An operator that shares the source and preserves its value type.
 * @example
 * ```ts
 * const state$ = interval(1000).pipe(replayWhileObserved(1))
 * ```
 */
export const replayWhileObserved = shareReplayWith(true)
````

The caller supplies `bufferSize`. The name already fixes `refCount`. The source arrives later through `pipe`. Now change the name to `replayKeepConnected` and rewrite the lifetime sentence. For an ongoing feed, include a stop signal **before** replay as in the [second example](../labs/tsdoc-for-functional-rxjs-operators/operators.mts).

</details>

## Verification · Run the lab

From the lab directory after installation, run both commands.

```bash
npm run demo
npm test
```

| Check | What it establishes |
| --- | --- |
| Imported hover | The TypeScript language service finds the right policy and tags at the four actual calls. |
| Example compilation | The documented snippets work with the emitted declarations and supplied imports. |
| RxJS virtual time | Emission times, termination and source subscriptions agree with the predictions. |

**Try one edit.** In [demo.mts](../labs/tsdoc-for-functional-rxjs-operators/demo.mts), replace the final `399ms` in the burst with `49ms`. The source now completes at 250 ms. Run the demo and explain why the order reverses. Restore the original delay. The tests cover both schedules independently.

**Transfer exercise.** Pick an operator from your project and its closest alternative. Give them the same parameter wherever possible. Write one sentence and one test that distinguish them. Use the [TSDoc convention](https://github.com/hansschenker/rxjs-fp-style/blob/e5b270f4899e442566ae5845e0dcf3600fad96a0/CONTRIBUTING.md) and the [book checklist](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/tsdoc-for-functional-rxjs-operators.md#a-review-checklist-for-the-next-operator) to review the result.

**Next lesson** · [Currying as a Design Strategy](currying-as-a-design-strategy.md). Give the dashboard developer a named operator and the batch processor a configurable limit. Decide what each person should learn on hover.

## Essential Statement

> **The operator name communicates intention. The type signature communicates structure. TSDoc communicates behavior.**

[Essential Statement 284 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#tsdoc-for-functional-rxjs-operators)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
