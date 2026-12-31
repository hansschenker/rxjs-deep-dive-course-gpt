# Curried RxJS OperatorFunctions

[Course](../README.md) · [Level 1](../course-outline.md#1-pass-a-rule-to-another-function) · [Offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/curried-operator-functions/Curried-Operator-Functions-Lab.html) · [Runnable lab](../labs/curried-operator-functions/README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/curried-operator-functions.md)

**Learning goal** · Recognize when a function is ready to go in `pipe`. Reuse a partially configured update, then predict which readers share its execution.

## Intuition · Three cards and two accounts

Write 1, 2 and 3 on three deposit cards. Give Anna an opening balance of 0 and Ben an opening balance of 10. Ask both to add the amount on each card to their own balance. Have them announce only the new balance after each deposit.

They use the same rule. Does Anna need to know Ben's balance? If Ben starts the exercise a second time, does he begin at 10 or at the amount he announced last?

In [the previous lesson](fold-composition.md) the result of a fold could itself be a reusable function. Erik Meijer's [Haskell lesson on currying](https://github.com/hansschenker/functional-programming-101-erik-meijer/blob/30c11de883c01ab0b05c54587859a0e56e391485/lessons/006/README.md) gives us another way to obtain a function. Supply one argument now and let someone else choose the next one later.

## Specification · What input comes next?

In the lab, `scan` accepts the familiar one-call form. `stagedScan` takes one setting at a time. Both delegate the running balance to RxJS.

```ts
import { of } from 'rxjs'
import { scan, stagedScan, sum } from './curried-operator-functions.mjs'

const deposits$ = of(1, 2, 3)
const totalsFrom = stagedScan(sum)
const fromTen = totalsFrom(10)

const anna$ = deposits$.pipe(totalsFrom(0))
const ben$  = deposits$.pipe(fromTen)
const same$ = deposits$.pipe(scan(sum, 10))
```

Cover the last two columns. Name the next input before you look.

| Expression | What it still needs | Ready to put in `pipe`? |
| --- | --- | --- |
| `stagedScan(sum)` | An opening balance | No |
| `totalsFrom(10)` | An Observable of deposits | Yes |
| `scan(sum, 10)` | An Observable of deposits | Yes |
| `scan(sum)` | An Observable whose first deposit supplies the initial balance | Yes |
| `ben$` | A subscriber to observe the balances | No |

`OperatorFunction<number, number>` has one input, an `Observable<number>`. The factory may take several settings to build that function. **Currying** arranges the settings into successive single inputs. **Partial application** gives us `totalsFrom`. **Composition** connects the finished operator with others.

## Worksheet

[Download the worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/curried-operator-functions/Curried-Operator-Functions-Lab.html) and open it in a browser, or work on paper. Check your answers with the [RxJS experiment](../labs/curried-operator-functions/README.md).

### 1 · Same totals, same work?

Predict the balances and the number of times `sum` runs for one subscription. The source sends 1, 2, 3 and completes. Try each row in both call styles.

| One call | Strict form | Balances | Calls to `sum` |
| --- | --- | --- | --- |
| `scan(sum, 10)` | `stagedScan(sum)(10)` | ? | ? |
| `scan(sum, 0)` | `stagedScan(sum)(0)` | ? | ? |
| `scan(sum)` | `stagedScan.at(1)(sum)` | ? | ? |

<details>
<summary>Check the first arrival</summary>

| Opening balance | Emissions | Update indices |
| --- | --- | --- |
| 10 | 11, 13, 16 | 0, 1, 2 |
| 0 | 1, 3, 6 | 0, 1, 2 |
| Omitted | 1, 3, 6 | 1, 2 |

Without a seed the first deposit passes through directly. With zero the first result is calculated. The output hides the difference. Try subtraction instead. From zero the balances are −1, −3, −6. With the seed omitted they are 1, −1, −4.

The one-call adapter counts the supplied settings. In the strict form `.at(1)` explicitly selects one setting before the source. Our design keeps the unseeded spelling `scan(sum)` available in ordinary pipelines.

</details>

### 2 · A decision or a connection?

Subscribe to `ben$` twice. Predict the first value of each subscription and the number of connections to the cold source. Then imagine moving `share()` after the scan and adding a second reader **while the first is still listening**. Will the newcomer receive the previous balance immediately?

<details>
<summary>Check the lifetime of the balance</summary>

Two independent runs begin at 11 and make two connections. `fromTen` keeps the rule and seed. The running state belongs to each subscription. With overlapping readers of the same shared output there is one upstream calculation. Plain `share()` has no replay. The newcomer waits for the next update. The synchronous `of` example finishes before a second sequential call can overlap it, so use the virtual clock below to study overlap.

</details>

### 3 · Two messages for whom?

A joins at 0 ms. B joins at 2 ms. A fresh source in each run sends `a` at 1 ms, `b` at 3 ms and `c` at 5 ms. Left alone, it completes at 7 ms. In each run both readers subscribe to **the same result**. There is no replay.

```ts
const perReader$ = source$.pipe(share(), take(2))
const perConnection$ = source$.pipe(take(2), share())
```

Write down A's messages, B's messages and the time the upstream connection closes. Repeat using strict `stagedShare` in place of `share()`.

<details>
<summary>Compare both timelines</summary>

| Counter placement | A | B | Upstream closes |
| --- | --- | --- | ---: |
| After `share` | a, b | b, c | 5 ms |
| Before `share` | a, b | b | 3 ms |

After `share` each reader counts separately. B is still waiting at 3 ms and keeps the source connected. Before `share` one counter sees a and b. It completes both readers at 3 ms. Changing the call style gives the same timelines.

**Cancellation challenge.** In the first run B leaves at 4 ms. A has already finished, so the connection closes at 4 ms. B saw only b and received no completion. In the second run B also saw only b, but received completion at 3 ms. A test that compares only the values misses both differences.

</details>

## Verification · Change one thing at a time

[Run the lab](../labs/curried-operator-functions/README.md). In [the tests](../labs/curried-operator-functions/curried-operator-functions.test.mjs), find the assertion that distinguishes a seed of zero from an omitted seed. Find the assertion that detects B's cancellation. Try replacing just the first pipeline with the second in [`firstTwo`](../labs/curried-operator-functions/curried-operator-functions.mts). Which expectation fails even if A still sees the same values?

**Design exercise.** A team wants one overlap limit for small devices and a different limit for large devices. The loading rule stays fixed. In the [full operator catalog](https://github.com/hansschenker/rxjs-curried/blob/a106b7bcb11001e5edb0f7a86884633463b41539/docs/operators.md) look up `mergeMap`. Write one ordinary call and one partial application. Explain when you would keep the intermediate function.

<details>
<summary>One possible design</summary>

For a known limit use `mergeMap(load, 2)`. With the strict import renamed to `stagedMergeMap`, define `const loadWithLimit = stagedMergeMap(load)`. Use `loadWithLimit(2)` or `loadWithLimit(6)` in a pipeline. The rule is reusable when different callers decide the limit. RxJS still permits overlap up to that limit and queues excess inputs.

</details>

[Original experiment](https://github.com/hansschenker/rxjs-curried/blob/a106b7bcb11001e5edb0f7a86884633463b41539/examples/lesson.mjs) · [Why RxJS counts the arguments to scan](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts#L88-L95) · [Book analysis](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/curried-operator-functions.md)

[Next lesson · Configuration Composition and Operator Composition](configuration-composition.md) explores what happens when we assign the history and lifetime decisions to two separate operators.

## Essential Statements

> **A factory chooses the settings. An operator transforms a source. A subscription starts observing the result.**

> **Currying makes a partially configured operator reusable. One JavaScript call can supply all its settings at once.**

> **Reusing a function shares a decision. Sharing a stream shares an execution.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#curried-rxjs-operatorfunctions)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
