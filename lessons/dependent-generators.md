# Dependent Generators and Higher-Order Observables

[Course](../README.md) · [Lesson 2](02-linq.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/dependent-generators.md) · [Run the lab](../labs/dsl/README.md#dependent-generators) · [Worksheet](#worksheet)

**Learning goal** · Given an outer value, describe its possible inner values. Given a new arrival, predict which Branches stay connected and when each pair reaches the reader.

## Intuition · What return tickets should we offer?

There are three travel days. A passenger can return on the day of departure or later. Put cards **1**, **2** and **3** on the desk. Cover the first card when the passenger leaves on day 2. Which two tickets remain?

Read the expression from the first arrow to the second. Then read the pair at the front.

```haskell
[(x,y) | x <- [1..3], y <- [x..3]]
```

**Pause.** Point to the occurrence of `x` that prevents us from offering `(2,1)`. Would changing only the output to `(y,x)` change which return days the second generator visits?

<details>
<summary>Reveal the three rows</summary>

| Departure `x` | Return days `y` | What reaches the reader in row order |
| ---: | --- | --- |
| 1 | 1, 2, 3 | `(1,1) (1,2) (1,3)` |
| 2 | 2, 3 | `(2,2) (2,3)` |
| 3 | 3 | `(3,3)` |

The lower bound in `[x..3]` changes the choices. Swapping the output fields changes only their presentation. With `[1..3]` as the second range, all three return days would be considered for every departure. That makes nine combinations. A guard `y >= x` could then keep the same six valid trips.

</details>

## Specification · One input describes one row

- **Given** a departure `x` from 1 through 3, **when** a reader connects to that row, **then** it offers each pair `(x,y)` for `x ≤ y ≤ 3` in increasing order of `y` and completes.
- **Given** a request for the trips in list order, **when** the next departure arrives during a row, **then** it waits until the current row completes.
- **Given** a reader who leaves early, **when** the connection closes, **then** the active row stops delivering and the queued rows never start for that reader.

Separate the two choices. The function `generatePairs` decides what a row contains. A flattening policy decides which rows are allowed to deliver. An Observable of Observables can also carry the same fixed source three times. The dependency comes from using the earlier value to shape the next source.

## RxJS experiment

Read the code in [the lab](../labs/dsl/dependent-generators.mts) in three passes. Point to the return range, then the Branch descriptions, then the operator that connects to them.

```ts
import { concatAll, concatMap, map, range, toArray, type Observable } from 'rxjs'

type Pair = readonly [number, number]

const generatePairs = (x: number): Observable<Pair> =>
  range(x, 4 - x).pipe(map(y => [x, y] as const))

const branches$: Observable<Observable<Pair>> = range(1, 3).pipe(map(generatePairs))
const pairs$ = branches$.pipe(concatAll())
const orderedPairs$ = range(1, 3).pipe(concatMap(generatePairs))

pairs$.pipe(toArray()).subscribe(row => console.log(row))
orderedPairs$.pipe(toArray()).subscribe(row => console.log(row))
```

**Why `4 - x`?** The second argument to `range` counts values. For a departure on day 2, `3 - 2 + 1` gives two values. The inner `map` remembers day 2 while it pairs that departure with days 2 and 3.

| Where do you connect? | What does one reader receive? |
| --- | --- |
| `branches$` | Three Observable descriptions |
| `pairs$` or `orderedPairs$` | Six individual pairs |
| After `toArray()` | One array when the workflow completes |

The two subscriptions above run independently. There is no sharing or replay. With these synchronous ranges, each Branch completes before the next input. Even `switchMap` and `exhaustMap` deliver all six pairs. We need a second run to discover what each policy does when a row is still busy.

## Worksheet

### Round 1 · Stop the clock at 15 ms

Start day 1 at **0 ms**. Days 2 and 3 arrive at **15 ms** and **32 ms**. The input completes at **33 ms**. Give each connected row a private clock. The first pair leaves after 10 ms. The next leaves 10 ms later. The row completes with its final pair.

At **15 ms**, `(1,1)` is already on the board. Before you run the demo, fill in each row.

| Policy | What happens to day 2? | When does `(2,2)` appear? | Does `(1,3)` appear? | How many pairs in total? |
| --- | --- | --- | --- | --- |
| `concatMap` | | | | |
| `mergeMap` | | | | |
| `switchMap` | | | | |
| `exhaustMap` | | | | |

<details>
<summary>Compare the four results</summary>

| Policy | Decision at 15 ms | `(2,2)` | `(1,3)` | Count | Completion |
| --- | --- | --- | --- | ---: | ---: |
| `concatMap` | Queue day 2 until 30 ms | 40 ms | 30 ms | 6 | 60 ms |
| `mergeMap` | Start day 2 alongside day 1 | 25 ms | 30 ms | 6 | 42 ms |
| `switchMap` | Close day 1 and start day 2 | 25 ms | Absent | 3 | 42 ms |
| `exhaustMap` | Ignore day 2 while busy | Absent | 30 ms | 4 | 42 ms |

Both `mergeMap` and `switchMap` show `(2,2)` at 25 ms. Check day 1’s connection at 15 ms to tell them apart. Switching keeps the earlier delivery of `(1,1)` in the reader’s history.

With `exhaustMap`, day 1 finishes at 30 ms. Day 2 never gets a turn. Day 3 arrives while the workflow is free and starts at 32 ms. The last pair arrives at 42 ms, nine milliseconds after the outer source completed.

</details>

### Round 2 · Leave at 18 ms

Compare `map(pacedPairs), concatAll()` with `concatMap(pacedPairs)`. When the reader leaves at 18 ms, both runs have delivered only `(1,1)`. Mark three events separately. Has day 2 arrived? Has its projection run? Has its row connected?

<details>
<summary>Open the two queues</summary>

| Ordered workflow | Day 2 arrived | Projection ran for 2 | Row 2 connected |
| --- | --- | --- | --- |
| `map` then `concatAll` | 15 ms | 15 ms | Never |
| `concatMap` | 15 ms | Never | Never |

The first queue held a description. The second held the input 2. Both connections to row 1 close at 18 ms. Neither reader gets a completion notification. Trace the same distinction with [two station searches](composable-behaviors.md#worksheet).

</details>

## Verification

Use Node.js 22 or later. From the course root run the following commands.

```bash
cd labs/dsl
npm ci
npm run demo:generators
npm test
```

Read [the demo](../labs/dsl/dependent-generators-demo.mts) alongside [eight tests](../labs/dsl/dependent-generators.test.mts). In the timed output, `(2,2)@25` means that the reader received the pair at 25 virtual milliseconds. The last two reports record `[time, x]` for projection, connection and closure. An absent `completedAt` means the reader saw no completion.

**Assignment** · Move the arrival of day 3 from 32 ms to **28 ms**. In `tracePairs` change `'a 14ms b 16ms c|'` to `'a 14ms b 12ms c|'`. Predict what `exhaustMap` delivers before rerunning the demo. Restore the original input before running the reference tests.

<details>
<summary>Check the new ending</summary>

Both day 2 and day 3 arrive while row 1 is active. Only `(1,1)@10 (1,2)@20 (1,3)@30` reach the reader. The outer input ends at 29 ms and the active row finishes at 30 ms, so the result completes at 30 ms. A new row would require a fresh arrival after the workflow becomes free.

</details>

**Recording cue** · Keep the first pair visible. At 15 ms give a second card to the person playing the queue. Ask whether they are holding the number 2 or a prepared row of tickets. At 18 ms remove the reader and look at what is left in their hand.

## Source notes

- Hans Schenker supplied the range example. [Haskell 2010, section 3.11](https://www.haskell.org/onlinereport/haskell2010/haskellch3.html) explains the order of generators and guards. The [book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/dependent-generators.md#from-a-row-to-a-branch) derives the rows with list `concatMap`.
- Inspect RxJS 7.8.2’s [range](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/range.ts), [queue](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts#L52-L121), [switchMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) and [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts). The ticket exercise uses a virtual clock to make these policies observable.

## Essential Statements

> **A dependent generator is a computation whose description is derived from a value produced by an earlier computation.**

> **Higher-order Observables provide the structure for dependent reactive computations. Flattening operators determine their execution policy.**

> **Haskell List Comprehensions compose dependent generators over sequences. RxJS extends this idea with explicit control over time, concurrency and cancellation.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#dependent-generators-and-higher-order-observables) · [Series credits](../credits.md)

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
