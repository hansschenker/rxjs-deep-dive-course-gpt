# Configuration Composition and Operator Composition

[Course](../README.md) · [Level 1](../course-outline.md#3-decide-who-remembers-the-count) · [Offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/configuration-composition/ShareReplay-Lab.html) · [Run the lab](../labs/configuration-composition/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/configuration-composition.md)

**Learning goal** · Decide whether two requirements belong in one operator or in successive operators. Verify your choice with a late reader and an upstream subscription trace.

## Intuition · Give each group a sheet of paper

A station publishes bike counts. The second display opens after two reports. It should immediately show the latest count and keep up with new ones. When both displays close, the station should be free to stop sending reports.

Write the four reports a, b, c, d on cards. Ask one person to play the source and two people to play displays A and B.

- **First run.** Give the group one sheet with room for a single report. Replace the previous report on each arrival. Stop the source when the last display closes.
- **Second run.** Give the group two sheets. The first keeps just the latest report and passes every arrival to the second. It keeps listening even if its reader leaves. The second keeps every report it receives and stops listening when the last display closes.

Who has a copy of a when b arrives? When both displays leave, which sheet still receives d?

## Specification · Build the two alternatives

In [Curried RxJS OperatorFunctions](curried-operator-functions.md) we fixed the update before choosing the opening balance. Here we can fix the lifetime policy before choosing how many values to retain.

```ts
const shareReplayBufferSize = (bufferSize: number) => ({ bufferSize })
const shareReplayRefCount = (refCount: boolean) => ({ refCount })

const configured$ = source$.pipe(
  shareReplay({
    ...shareReplayBufferSize(1),
    ...shareReplayRefCount(true)
  })
)
```

The two small functions each return a setting. The object contains both. Count the calls to `shareReplay`. There is **one**.

```ts
const chained$ = source$.pipe(
  shareReplay(1),
  shareReplay({ refCount: true })
)
```

Here there are **two**. Each operator owns a separate replay buffer and makes its own decision when it loses its last reader.

| RxJS 7.8.2 call | What can a newcomer receive? | What happens at zero readers while active? |
| --- | --- | --- |
| `shareReplay({ bufferSize: 1, refCount: true })` | The most recent value | Disconnect and reset |
| `shareReplay(1)` | The most recent value | Keep listening |
| `shareReplay({ refCount: true })` | All values retained since this group connected | Disconnect and reset |

## Worksheet

[Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/configuration-composition/ShareReplay-Lab.html) and open it locally, or work on paper. Use a fresh cold source for each run. A and B subscribe to the **same result** within each run.

| Time | Planned event |
| ---: | --- |
| 0 ms | A joins |
| 1 ms | Source sends a |
| 3 ms | Source sends b |
| 4 ms | B joins |
| 5 ms | Source sends c |
| 6 ms | Both readers unsubscribe |
| 7 ms | Source sends d if still connected |
| 9 ms | Source completes if still connected |

### 1 · Predict six observations

For each pipeline, write down B's immediate replay, B's next live value and the time the original source disconnects. Then reveal the results.

<details>
<summary>Check both runs</summary>

| Run | B at 4 ms | B at 5 ms | Source disconnects |
| --- | --- | --- | ---: |
| Configured | b | c | 6 ms |
| Chained | a and b | c | 9 ms |

A sees a, b, c in both runs. In the chained run the second operator received a live at 1 ms. Replacing a with b in the first buffer cannot remove the copy in the second buffer. At 6 ms the second operator disconnects from the first. The first remains subscribed to the source, receives d and observes completion at 9 ms.

</details>

### 2 · Can the readers distinguish the designs?

Set **Second operator’s buffer** to **One value**. Keep the first operator as `shareReplay(1)`. Repeat the predictions. Which test could still fail if every reader receives the expected values at the expected times?

<details>
<summary>Check the source log</summary>

Both readers now see identical timelines across the two designs. The chained run still logs `7 ms source d`. The [test for bounded buffers](../labs/configuration-composition/configuration-composition.test.mjs) checks both readers first, then checks that the original connection lasted until 9 ms. If the requirement is to stop at 6 ms, this design fails it.

</details>

### 3 · Reuse a policy

The [lab implementation](../labs/configuration-composition/configuration-composition.mts) exposes a curried factory. Fill in the capacities for a display that needs one report and a chart that needs ten. Both should disconnect when their last reader leaves.

```ts
const replayWhileObserved = shareReplayWith(true)
const display = replayWhileObserved(1)
const chart = replayWhileObserved(10)
```

These operators reuse a decision. If you apply each one separately to a cold source and subscribe to both results, how many upstream subscriptions do you expect?

<details>
<summary>Check the number of connections</summary>

Two. Each independently applied operator creates its own sharing state. To give two readers one running feed, create one shared output and pass it to both readers. Decide separately which history each reader should receive.

</details>

### 4 · Add reader C

In a new run, A and B still leave at 6 ms. C joins at 8 ms. What does C receive first? At what time?

<details>
<summary>Check the gap in readership</summary>

The configured output starts a new cold execution at 8 ms. Its first a arrives at 9 ms. Both chained versions still have d in the first buffer. C receives d at 8 ms and completion at 9 ms. With a live source, reconnecting would depend on what the producer offers at that moment.

</details>

## Verification

[Run the TypeScript lab](../labs/configuration-composition/README.md) and locate the finalization of the original source. Explain why cancellation at 6 ms produces no reader completion. Then run the tests for successful completion and error. A completed `shareReplay` in this example still holds its last value. A failed one can start again on the next subscription.

[RxJS 7.8.2 defaults](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts#L155-L172) · [Book analysis](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/configuration-composition.md) · [Curried account example](https://github.com/hansschenker/rxjs-curried/blob/b01372f5d1e9f054c5cc32792d9e2cbd1cbd881b/examples/functional/account.ts)

[Next lesson · Functional RxJS Programming](functional-rxjs-programming.md) applies the two replay policies to shared station state and message history. It adds a search workflow to test when a new term takes over.

## Essential Statements

> **Configuration composition combines behavioral decisions into one operator. Operator composition combines operators into a new reactive computation.**

> **Currying allows behavioral decisions to be made independently and assembled incrementally.**

> **A configurable RxJS operator is a composition of behavioral policies expressed through a single OperatorFunction.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#configuration-composition-and-operator-composition)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
