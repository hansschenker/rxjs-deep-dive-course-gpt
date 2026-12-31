# Functional RxJS Programming

[Course](../README.md) · [Level 1](../course-outline.md#3-decide-who-remembers-the-count) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/functional-rxjs-programming/Functional-RxJS-Lab.html) · [RxJS lab](../labs/functional-rxjs-programming/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/functional-rxjs-programming.md)

**Learning goal** · Turn a requirement into a named operator. Identify what the name promises, which input remains open and which observation could prove your design wrong.

## Intuition · Read the workflow aloud

At a station, two screens show how many people are inside. The attendant also has a message history and a station search box. Each view can open and close independently.

Compare `replayWhileObserved(1)` and `replayKeepConnected(10)`. Cover the numbers. What should each connection do when the last view closes? Now cover the names. How many previous values should a newcomer receive at most?

These functions belong to our proposed application vocabulary. The [implementation](../labs/functional-rxjs-programming/functional-rxjs-programming.mts) builds them and the other examples from RxJS 7.8.2. The [previous lesson](configuration-composition.md) explains the two independent replay decisions.

## Specification · Five levels of construction

Start with the question in the middle column. Identify the result you can pass to the next step.

| Level | Question | Example |
| --- | --- | --- |
| 1. Pure functions | What does an action mean? | `update(0, 'leave')` returns 0. |
| 2. Configuration functions | Which choice can be expressed as data? | `shareReplayRefCount(true)` returns `{ refCount: true }`. |
| 3. Curried operator factories | Which choice can wait until later? | `shareReplayWith(true)` still needs a capacity. |
| 4. Named OperatorFunctions | What behavior is ready to receive a source? | `replayWhileObserved(1)` is ready for `pipe`. |
| 5. Reactive pipelines | What should readers observe over time? | `actions$.pipe(accumulateState(0), suppressUnchanged(), replayWhileObserved(1))` describes the shared count. |

Try constructing a name yourself. Given `throttleTime(300, asyncScheduler, { leading: true, trailing: false })`, keep the edge policy in the name and leave the duration open. The result is `throttleLeading(300)`. The programmer can now change the duration independently of the delivery policy.

## Worksheet

[Open the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/functional-rxjs-programming/Functional-RxJS-Lab.html) in a browser after downloading it. Match the five expressions, then predict the three workflows below. You can also work on paper.

### 1 · State

```ts
const state$ = actions$.pipe(
  accumulateState(initialModel),
  suppressUnchanged(),
  replayWhileObserved(1)
)
```

An empty station receives `leave, enter, enter`. The count cannot go below zero. What does the first reader see? Which value does a second display receive if it opens after both entries while the first display is still connected?

<details>
<summary>Separate the initial display from the first update</summary>

The first reader sees **0, 1, 2**. Inside `accumulateState`, `startWith` shows the opening count immediately. The departure produces another 0, so `suppressUnchanged()` drops it. The next two updates produce 1 and 2. The late reader gets 2 from the shared buffer. If both readers leave before completion, a new group starts a fresh calculation.

In the longer demonstration the actions are `enter, enter, leave, reset, reset`. Predict which reset produces a visible change.

</details>

### 2 · History

```ts
const history$ = messages$.pipe(
  takeUntil(sessionClosed$),
  replayKeepConnected(10)
)
```

A sees a at 1 ms and closes the view at 2 ms. Messages b and c arrive at 3 and 5 ms. B joins at 6 ms. Message d arrives at 7 ms. The session closes with a signal at 8 ms. What appears immediately for B, what appears live, and who ends the work?

<details>
<summary>Follow the connection across the gap</summary>

A activated the feed. The same feed stays connected with no readers. B gets **a, b, c** at 6 ms, then d at 7 ms and completion at 8 ms. The session signal stops the source even if no display is open.

Try changing only 10 to 1. B now gets c immediately. The feed still runs through the gap. Successful completion keeps the buffered values available on that Observable. Create a fresh history for a new session.

</details>

### 3 · Search

```ts
const searchLatest = latestWith(lookup)

const searchResults$ = searchTerms$.pipe(
  waitForSilence(300),
  suppressUnchanged(),
  searchLatest(),
  replayWhileObserved(1)
)
```

The user types B at 0 ms, Bern at 100 ms and Basel at 500 ms. The input remains open while the requests run. Basel takes 100 ms. Fill in the missing observations before changing Bern's delay in the worksheet.

| Bern takes | When does Bern start? | When does Basel start? | Which results reach the reader? |
| --- | --- | --- | --- |
| 500 ms | ? | ? | ? |
| 200 ms | ? | ? | ? |

<details>
<summary>Check the two clocks</summary>

Both start times are the same in both runs. Bern starts at 400 ms. Basel starts at 800 ms.

- **500 ms lookup.** At 800 ms `switchMap` unsubscribes from Bern. Only Basel arrives at 900 ms.
- **200 ms lookup.** Bern finishes at 600 ms, after Basel was typed but before Basel was accepted. Both Bern at 600 ms and Basel at 900 ms reach the reader.

`searchLatest()` acts on the most recent **accepted** term. Moving the cancellation decision closer to raw input would change the requirement. The lab checks unsubscription from a simulated lookup. An external request must support teardown for physical cancellation.

</details>

## Verification · Does the name predict the trace?

[Run the experiment](../labs/functional-rxjs-programming/README.md). The demo ends with a burst a, b, c at 0, 100 and 200 ms. Predict the output of the following operators for a 300 ms interval.

| Named operator | Expected trace |
| --- | --- |
| `throttleLeading(300)` | a at 0 ms |
| `throttleTrailing(300)` | c at 300 ms |
| `throttleLeadingAndTrailing(300)` | a at 0 ms and c at 300 ms |

**Challenge.** Delete b and c. Does the combined operator duplicate a? Find the [test](../labs/functional-rxjs-programming/functional-rxjs-programming.test.mjs) that checks it. Then compare `waitForSilence(300)` with `throttleTrailing(300)` for the original burst if the source stays open beyond 500 ms.

<details>
<summary>Check your reasoning</summary>

With a single arrival the combined operator sends a once. With three arrivals, the trailing throttle releases c at 300 ms. The quiet period restarts on each input, so `waitForSilence(300)` delivers c at 500 ms. If the source completes earlier, RxJS `debounceTime` flushes its pending value on completion.

</details>

**Design assignment.** Pick a repeated policy in your own pipeline. Give it a name, identify one parameter that should remain open and supply a counterexample that distinguishes it from its nearest alternative. Write down the reader's values, their times and the source lifetime. Use the [book's naming table](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/functional-rxjs-programming.md#follow-a-decision-through-the-levels) as a reference.

**Next lesson** · [TSDoc for Functional RxJS Operators](tsdoc-for-functional-rxjs-operators.md). Write the hover that lets a colleague predict the behavior of your named operator, then check the prediction.

## Essential Statements

> **Functional programming moves complexity into the construction of reusable abstractions so that application programming becomes simpler and more expressive.**

> **A well-designed operator name communicates the behavioral decisions already made. Its arguments communicate the decisions still open.**

> **The ultimate goal of functional RxJS programming is to describe reactive behavior by composing explicitly named, independently verifiable behaviors.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#functional-rxjs-programming)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
