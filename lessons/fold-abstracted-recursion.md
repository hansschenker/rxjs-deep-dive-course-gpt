# Fold — Abstracted Recursion

[Course](../README.md) · [Level 1](../course-outline.md#1-pass-a-rule-to-another-function) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-abstracted-recursion/Fold-Recursion-Lab.html) · [RxJS lab](../labs/fold-abstracted-recursion/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-abstracted-recursion.md)

**Learning goal** · Identify the two decisions in a list fold. Use one update rule to build a running display and a final receipt. Explain why the last number on the display may never appear on a receipt.

## Intuition · Give two people the same five cards

Write 1, 2, 3, 4 and 5 km on five cards. They represent laps at a charity run. Give two people a pencil and a sheet of paper. Both start at zero. Reveal one lap at a time. Both add it to their total.

- **Display operator** · Read each updated total aloud.
- **Receipt printer** · Read the total aloud only when the organizer declares the run closed.

Pause after the fifth card. The display operator says **15**. The printer has written the same number. What information is the printer waiting for?

Try again. This time the organizer closes the event before anyone starts. Which person will speak? What will they say?

## Specification · Extract the two decisions

First give the entire list of laps to a Haskell programmer. There are two jobs, measuring the total distance and counting the laps. Circle the recursive call in each definition.

```haskell
distanceR []     = 0
distanceR (x:xs) = x + distanceR xs

countR []     = 0
countR (_:xs) = 1 + countR xs
```

The function calls itself on the tail in both cases. A list fold does that part for us. We supply an answer for `[]` and a way to combine one head with the answer for the tail. Read the colon in `x:xs` as “attach x to xs”.

```haskell
foldR _    base []     = base
foldR step base (x:xs) = step x (foldR step base xs)
```

**Exercise** · Write `[1,2,3]` as `1 : (2 : (3 : []))`. Replace `[]` and each `(:)` to get the distance, the lap count and the list of distances in metres. Which job needs to keep a list?

<details>
<summary>Compare the three answers</summary>

| Job | Fold | Answer |
| --- | --- | --- |
| Distance | `foldr (+) 0` | `6` |
| Lap count | `foldr (\_ n -> 1 + n) 0` | `3` |
| Convert to metres | `foldr (\x rest -> (1000 * x) : rest) []` | `[1000,2000,3000]` |

The last row is `map (*1000)` written as a fold. The [book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-abstracted-recursion.md#replace-the-list-constructors) derives `filter` in the same way.

</details>

### Turn the cards face down again

When lap 3 arrives, we know the answer for laps 1 and 2. We know nothing about laps 4 and 5 yet. We need the **prefix already seen**. This is the left-fold pattern. In `foldr`, the second argument to the step represents the answer for the remaining tail.

Check your intuition with subtraction. `foldr (-) 0 [1,2,3]` gives `1 - (2 - (3 - 0)) = 2`. With `foldl` we get `((0 - 1) - 2) - 3 = -6`. The two ways of grouping addition happened to agree on our distances.

| Reader | When it sends a value | What the seed does |
| --- | --- | --- |
| `scan(add, 0)` | After each lap | Starts the calculation at 0 |
| `reduce(add, 0)` | Just before successful completion | Gives the answer for an empty event |
| `scan(add, 0), startWith(0)` | At subscription and after each lap | Makes the starting distance visible, as in Haskell's `scanl` |

## Worksheet

[Download the worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-abstracted-recursion/Fold-Recursion-Lab.html) and open the HTML file locally, or use the table below. The worksheet is an offline JavaScript model. [The TypeScript experiment](../labs/fold-abstracted-recursion/demo.mts) runs RxJS 7.8.2 itself.

All readers connect at 0 ms. Each gets its own run of a cold source. On the virtual clock, the laps arrive at 1, 3, 5, 7 and 9 ms while the connection remains open. Leave **Show an initial zero** unchecked. Predict every distance and the last notification. Choose **Reveal results**, then change one setting at a time.

| Run | Display distances | Receipt distances | How does each reader finish? |
| --- | --- | --- | --- |
| Five laps, close at 11 ms | ? | ? | ? |
| No laps, close at 11 ms | ? | ? | ? |
| Error at 6 ms | ? | ? | ? |
| Unsubscribe at 6 ms | ? | ? | ? |
| Stay open through 12 ms | ? | ? | ? |

<details>
<summary>Check the distances and endings</summary>

| Run | Display distances | Receipt distances | Ending |
| --- | --- | --- | --- |
| Five laps | 1, 3, 6, 10, 15 | 15 at 11 ms | Both complete at 11 ms |
| No laps | None | 0 at 11 ms | Both complete at 11 ms |
| Error | 1, 3, 6 | None | Both receive an error at 6 ms |
| Unsubscribe | 1, 3, 6 | None | Both leave silently at 6 ms |
| Still open | 1, 3, 6, 10, 15 | None | No terminal event by 12 ms |

The error and unsubscribe rows show why a list of distances cannot explain how a subscription ended. The test also checks errors, completion and the exact time each connection closes. In the open run the test stops observing at 12 ms.

Turn on **Show an initial zero**. Every display sequence gains a 0 at 0 ms. Even the empty event now has a visible starting distance. No receipt changes.

</details>

## Verification · Run the experiment

Start with the five synchronous reports. Predict the output before running the [demo](../labs/fold-abstracted-recursion/README.md#run-the-experiment).

```ts
import { of, reduce, scan } from 'rxjs'

const values$ = of(1, 2, 3, 4, 5)
const add = (state: number, value: number) => state + value

const finalState$ = values$.pipe(reduce(add, 0))
const successiveStates$ = values$.pipe(scan(add, 0))

finalState$.subscribe(console.log)
successiveStates$.subscribe(console.log)
```

The first subscription prints 15. The second starts its own execution and prints 1, 3, 6, 10, 15. The timed version starts the readers together. Find the two lines where 15 first reaches the running display and the receipt. What accounts for the two milliseconds between them?

### Challenge 1 · Can we recover the receipt from the display?

Try `scan(add, 0), last()` on the empty event. What can `last()` select? Use the [empty-run test](../labs/fold-abstracted-recursion/fold-abstracted-recursion.test.mjs) to check your prediction.

<details>
<summary>Repair the empty case</summary>

The empty scan completes without emitting a distance, so `last()` reports `EmptyError`. For our pure addition rule, `scan(add, 0), startWith(0), last()` gives the same receipt as `reduce(add, 0)` on a successfully completed run. The initial 0 supplies the missing empty prefix. The receipt still waits for completion.

</details>

### Challenge 2 · Move the stop signal

A control source emits once at 6 ms. The team has run 6 km. Which pipeline issues a receipt for the partial distance? Both close their connections to the lap source at 6 ms.

```ts
const closeEvent$ = laps$.pipe(takeUntil(stop$), reduce(add, 0))
const leaveDesk$  = laps$.pipe(reduce(add, 0), takeUntil(stop$))
```

<details>
<summary>Trace completion to the operator that needs it</summary>

In `closeEvent$`, the reduction receives completion and sends 6, then completes. In `leaveDesk$`, the reader receives completion while the reduction is unsubscribed. There is no receipt. The last lines of the demo show both outcomes.

</details>

### Apply it to a shared display

Replace numbers with `lap` and `reset` Actions. Follow [the state pipeline](../labs/fold-abstracted-recursion/fold-abstracted-recursion.mts). The `update` function interprets an Action. The `scan` stage remembers the distance. The `startWith` stage supplies an immediate 0. The `distinctUntilChanged` stage suppresses an unchanged distance. Finally, `shareReplay({ bufferSize: 1, refCount: true })` shares the running calculation.

**Exit question** · A second screen connects at 4 ms to that same shared state stream, while the first is still listening. Does it show 0, 2 or 3? What if both leave before completion and a new group connects to the cold source? Check the last two [tests](../labs/fold-abstracted-recursion/fold-abstracted-recursion.test.mjs).

[Next lesson · Folding functions](fold-composition.md) · [Ashwin Narayan's illustrations](https://ashwinnarayan.com/post/a-study-on-haskell-folds/) · [Graham Hutton's tutorial](https://people.cs.nott.ac.uk/pszgmh/fold.pdf) · [Book sources and implementation](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-abstracted-recursion.md#sources-and-interpretation)

## Essential Statements

> **Fold is abstracted recursion. It separates the recursive structure of a computation from the computation-specific operations.**

> **Scan is a fold that makes the evolution of its accumulated state observable.**

> **Reactive state management is the incremental folding of values arriving over time.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#fold--abstracted-recursion)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
