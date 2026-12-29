# Principles of Reactive Programming in RxJS

[Course home](../README.md) · [20-module video outline](../video-course-outline.md) · [Eight-part outline](../course-outline.md) · [Final assignment](../assignments/100-readers.md) · [Run the checks](#run-the-checks)

*Five-chapter curriculum · RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

One crate arrives with 2 apples and another with 3. The packing station has a live display and a printer that issues a receipt when the clerk presses Finish. **Can both use the same arithmetic?** Follow that question from one counter to a hundred inboxes.

## How to use this curriculum

These five chapters give you a route through the [eight parts of the course](../course-outline.md#contents-of-this-course) and [21 teaching themes](09-theme-based-teaching.md#21-main-themes). The numbers here belong to this route. Start with a shared operation, then derive its special cases. Each chapter adds a decision you will need for the final assignment.

| Chapter | Opening question | In the eight-part outline |
| --- | --- | --- |
| [1 · State](#1-state) | What must the counter remember? | 3 · Functions and state |
| [2 · Transformation](#2-transformation) | What does each report become? | 1–2 · Functions and composition |
| [3 · Concurrency](#3-concurrency) | Can the second lookup finish first? | 2, 4–5 · One outcome and a sequence of reports |
| [4 · Communication](#4-communication) | What does a late reader hear? | 5–6 · Sequences and recipients |
| [5 · Lifecycle](#5-lifecycle) | Who receives completion? | 5–7 · Connections and failure |
| [Final assignment · 100 readers](../assignments/100-readers.md) | Which retry schedule keeps both promises? | 6–8 · Messaging, recovery and load |

In each [lecture](../course-outline.md#lectures-worksheets-and-assignments), make a prediction. In the worksheet, write the values, times and ending you expect. For the assignment, change one condition, then compare your prediction with the trace. Keep the answers folded until you have made your choice.

Read `→` in pipeline order. Compare what readers receive on identical inputs with the same virtual clock. Use private connections unless stated. For the laws, assume sequential, non-reentrant arrivals and pure functions that always return. Record when work starts separately from when a reader connects.

## 1 State

**Lecture · What must the counter remember?** With 2 apples at 10 ms and 3 at 20 ms, the display shows 2 and then 5. The printer stays quiet until the input completes. Updating an answer and deciding when to send it are separate choices.

**Worksheet** · Start with [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts). It carries an answer forward and releases it at successful completion. Give the counter 4, 2 and 7. Derive four closing reports by changing the starting state and update rule. What happens if the day ends without a reading?

<details>
<summary>Reveal the four reports and the seeded reduction law</summary>

| Derived from `reduce` | What to remember | At closing | Empty input |
| --- | --- | --- | --- |
| [`count()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) | Start at zero and add one per reading. | 3 | 0 |
| [`min()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) | Start with the first reading and keep the smaller one. | 2 | No value |
| [`max()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts) | Start with the first reading and keep the larger one. | 7 | No value |
| [`toArray()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) | Append in order to a fresh array per connection. | `[4, 2, 7]` | `[]` |

All four operators use `reduce` in RxJS 7.8.2. [Try the independent comparisons](../labs/CF-30/principles.test.mts). The minimum starts with the first reading. Seeding it with zero would invent an observation and report the wrong minimum for this input.

Keep the update and change the delivery policy. [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) emits after every update. The two operators use the same [accumulation logic](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scanInternals.ts). Each connection owns its own state here.

**Seeded reduction law** · For a numeric starting value `z`, [`reduce(step, z)`](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-10.md#4-the-seeded-reduction-law) gives the same closing answer as `scan(step, z) → startWith(z) → last()`. The extra state represents Bird’s empty prefix. Omit it and `last()` raises `EmptyError` on an empty day.

</details>

**Assignment** · [Find the largest drop in bicycle stock](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-09.md#deriving-the-minimum-segment-sum) for `+3, −4, +2, −5, +6`. Keep the smallest sum ending at the current change and the smallest seen so far. Allow an empty segment with sum zero. Check the result by listing the contiguous segments. Which three consecutive changes give −7?

**From state to transformation** · [Three FizzBuzz experiments](06-functional-reactive-programming.md#worksheet--three-fizzbuzz-experiments) ask which part of a display we can calculate from one number. Can a new subscription start fresh while an old result keeps changing?

## 2 Transformation

**Lecture · What does each report become?** A projection gives a reading a new form. Selection decides whether it continues. Ask for a yes or no on every arrival, then ask for just the qualifying reports.

**Worksheet** · Three fictional earthquake reports arrive at 10, 20 and 30 ms with magnitudes 4, 2 and 7. The source completes at 40 ms. Extract each magnitude and test whether it reaches 4. Now filter by that threshold and count the survivors. Predict both displays at 35 ms.

<details>
<summary>Reveal the two displays and the composition law</summary>

The first shows `true, false, true` at 10, 20 and 30 ms. At 35 ms the second has sent nothing. Only at 40 ms does it report 2.

Use `map` to transform each arrival and `filter` to decide which ones continue. Derive [`skip(n)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) from `filter((_, i) => i >= n)`, where `i` starts at zero. Read the deprecated [`mapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) and [`pluck`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) as constant and property projections.

**Composition law** · For value-only functions, `map(f) → map(g)` agrees with `map(x => g(f(x)))`. Try the [index counterexample](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-10.md#a-filter-sees-its-own-input) before combining filters. Each filter numbers the values it actually receives.

</details>

**Assignment** · Apply a filter that keeps even indices twice to `[1, 2, 3, 4]`, numbering from zero each time. Compare the result with applying it once. Which value changes position before the second decision?

**Connect the chapters** · In [the ticket desk lab](rxjs-as-a-dsl.md#from-rxjs-to-the-language-of-a-business), use the same transformation to express two business rules. Return after Chapter 5 to explain why normal closing and cancellation give the clerk different results at 70 ms.

## 3 Concurrency

**Lecture · Can the second lookup finish first?** A report can become an Observable describing its country lookup. We call that sequence a **Branch**. When the next report arrives, which Branches may run together?

**Warm-up** · [Future, Promise and Observable](future-promise-observable.md#latency-failure-and-multiplicity) separates a second count from a second station choice. Compare four policies on the same clock. Can two displays agree on every count and still finish at different times?

**Worksheet** · Open the [Earthquakes Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/). A arrives at 0 ms and needs 300 ms of work. B arrives at 100 ms and needs 50 ms. Keep the results in report order. Write four times for B before opening the table.

<details>
<summary>Compare starting, connecting, finishing and displaying</summary>

| Start rule and connection policy | B starts | B connects | B ready | B shown |
| --- | ---: | ---: | ---: | ---: |
| [Start on arrival, queue](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-concat) | 100 ms | 300 ms | 150 ms | 300 ms |
| [Start on connection, queue](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-concat) | 300 ms | 300 ms | 350 ms | 350 ms |
| [Start on connection, overlap](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-merge) | 100 ms | 100 ms | 150 ms | 150 ms |

The service keeps completed answers. The first two runs both show A before B. Only the first has a finished answer waiting for a reader at 150 ms.

Start with `mergeMap` to allow overlap. Limit it to one active Branch to derive the queue. [Two other policies](04-first-principles.md#a-three-level-teaching-model) handle competing arrivals differently. `switchMap` disconnects the old Branch and keeps only the latest. `exhaustMap` ignores new arrivals while busy.

**Specialization laws** · [`concatMap(f)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) is `mergeMap(f, 1)`. For inputs that already describe Branches, [`mergeAll(k)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) is `mergeMap(identity, k)` and [`concatAll()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) is `mergeAll(1)`. Replacing `concatMap(f)` with `map(f) → concatAll()` can [call the lookup earlier](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-10.md#a-queue-can-delay-the-projection).

</details>

**Assignment** · [Add a third report](earthquakes.md#assignment-for-a-third-report) at 130 ms. It takes 60 ms to process. Which start rule keeps at most one lookup active while the reader stays connected? Check the job starts as well as the displayed answers.

## 4 Communication

**Lecture · What does a late reader hear?** Several inputs may report to one display. Several displays may also listen to one input. Ask who owns the running total before deciding what a new reader should receive.

**Worksheet** · Connect A at 0 ms, send 2 at 10 ms, connect B at 15 ms, send 3 at 20 ms and complete at 30 ms. A sees 2 and 5 in all three runs. Will B inherit the 2? Predict its first value and time.

<details>
<summary>Reveal what is shared and what is replayed</summary>

**Principle** · [`merge`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/merge.ts) brings messages from several sources to one receiver. `share` lets several receivers use one connection. Read [`mergeWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) as the pipeable form of `merge`. Derive [`shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) by giving `share` a replay buffer and explicit reset rules.

| Stages in order | B at 15 ms | B at 20 ms |
| --- | --- | --- |
| `share() → scan(sum, 0)` | Nothing | 3 |
| `scan(sum, 0) → share()` | Nothing | 5 |
| `scan(sum, 0) → shareReplay({ bufferSize: 1, refCount: true })` | 2 | 5 |

A and B share one source connection in each run. With these settings, the last reader leaving before completion releases the source connection. Successful completion retains the last value in the replay case.

**Identity law** · `merge(a$, EMPTY)` delivers the same notifications as `a$`. The extra source completes immediately. Order matters when sharing a running total. `scan → share` shares the total, while `share → scan` gives each reader a private total.

</details>

**Assignment** · Keep A connected. Move B’s arrival to 25 ms, after the second crate but before completion. Which sharing policy can still give B the total? Compare the two join times in the [late display check](../labs/CF-30/principles.test.mts).

## 5 Lifecycle

**Lecture · Who receives completion?** Return to the packing station. A pending closing report can be released by completion, discarded by an error or lost when the reader disconnects. An error reaches the reader. A manual disconnection is silent.

**Worksheet** · Use two private connections. Each offers 2 at 10 ms, 3 at 20 ms and 7 at 30 ms, then completes at 40 ms. Finish emits `false` at 25 ms. Both displays close. Which prints 5? Change the Finish event without changing the readings.

<details>
<summary>Compare the four endings and derive two more operators</summary>

| Event at 25 ms | `takeUntil(finish$) → reduce(sum, 0)` | `reduce(sum, 0) → takeUntil(finish$)` |
| --- | --- | --- |
| Finish emits `false` | 5 and completion at 25 ms | Completion without a total at 25 ms |
| Finish completes silently | 12 and completion at 40 ms | 12 and completion at 40 ms |
| Finish errors | Error without a total | Error without a total |
| Reader disconnects | No total or terminal notification | No total or terminal notification |

In the [packing station experiment](https://github.com/hansschenker/rxjs-cf/blob/74a18fbc2edf865762158be54cf61dea926df86a/docs/CF-19.md#four-actions-at-25-ms), the first arrangement completes the accumulator’s input. The second completes the display and disconnects the accumulator. The arrival of `false` triggers the stop regardless of its truth value.

Compare `take`, `takeLast` and [`takeUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) by following the connection each closes. Derive [`first()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) from `take(1) → throwIfEmpty()` and [`last()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) from `takeLast(1) → throwIfEmpty()`. On an empty input both derived operators report `EmptyError`.

**Prefix law** · For nonnegative safe integers, [`take(m) → take(n)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) agrees with `take(Math.min(m, n))`. Combining two limits is safe here. Moving a stop across a reduction changes who receives completion.

</details>

**Assignment** · [Close the Earthquakes reader at 120 ms](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-concat-close). With queued connections and jobs starting on connection, the service finishes A. B never starts. The reader sees no answer or completion. [Change only the start rule](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-concat-close). Which additional job will the service finish now?

## Final assignment

[Can 100 readers still get their messages?](../assignments/100-readers.md) A history request fails for everyone at once. Keep live group traffic moving, recover a missing conversation and choose a retry schedule that meets both a deadline and a limit on demand. Use all four Reactive Manifesto principles to distinguish what the experiment measures from what the system would still have to demonstrate.

## Run the checks

From the course repository root with Node.js 22 or later, run the [eight curriculum checks](../labs/CF-30/principles.test.mts) against RxJS 7.8.2. The capstone reuses the existing CF-30 readers.

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run test:principles
```

Use `npm test` there to include the inbox, reader and offline lab checks. The [Earthquakes Lab](earthquakes.md#run-the-lab) has its own tests for service-owned jobs. The [algebra experiments](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/experiments/ALG-10.test.mts) check the empty case and the limits of rewrites.

## Where the ideas come from

[Martin Odersky, Erik Meijer and Roland Kuhn](https://www.scala-lang.org/blog/2013/08/27/coursera-announcements.html) taught the Scala course *Principles of Reactive Programming*. It progressed from functions and state through Futures and Observables to actor systems. The [vasnake Scala archive](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/README.md) preserves the lecture sequence, worksheets and assignments. In [Meijer’s EarthQuakes example](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/EarthQuakes.scala#L26-L41), one report leads to one country lookup. For a sequence of reports, the caller chooses whether to merge the answers or deliver them in report order.

[Richard Bird and Oege de Moor’s *Algebra of Programming*](https://www.cs.ox.ac.uk/publications/books/algebra/) motivates deriving programs from simpler operations. [Bird’s accumulation law](https://www.cs.ox.ac.uk/files/3378/PRG56.pdf#page=30) includes the starting state. Our [RxJS 7.8.2 analysis](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-10.md#1-the-algebra-already-implemented-in-rxjs) identifies which operators actually use one another. A proposed rewrite still needs a test of what the reader can observe.

We use the [message taxonomy](https://github.com/hansschenker/rxjs-cf/blob/74a18fbc2edf865762158be54cf61dea926df86a/docs/CF-19.md#the-three-responsibilities-of-reactive-communication) to identify what each receiver does with data, control and lifecycle signals. The [operator redesign study](https://github.com/hansschenker/rxjs-operator-redesign/blob/0e136fce32a06c561dde8eec62449b73d8c61218/docs/IMPLEMENTATION-GUIDE.md#family-interfaces-and-representative-usage) asks which strategy and parameter can change and which result must stay true. Its experimental wrappers are separate from the native RxJS operators used here. The five-chapter sequence and the assignment are our teaching choices.

## Essential Statement

> **Teach the decision first. Derive the operators that express it. Then change one condition and ask the learner to predict the first visible difference.**

[Read the statement in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#principles-of-reactive-programming-in-rxjs) · [Series credits](../credits.md)
