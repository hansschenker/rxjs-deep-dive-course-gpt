# Future, Promise and Observable

[Course](../README.md) · [Parts 4 and 5](../course-outline.md#4-wait-for-one-outcome) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/frp-principles.md#latency-failure-and-multiplicity) · [Success and failure](#the-symmetry-of-success-and-failure) · [Two failures](#which-error-should-the-reader-see) · [Run the checks](#verification)

*Companion lesson · RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

The bike board shows a cached count of **2 bikes in Bern**. A fresh check finds only **1**. Can the same lookup tell the board both things? What if the refresh fails instead?

## Latency, failure and multiplicity

Ask three questions about one lookup before choosing a type.

1. **Latency** · Can the answer arrive later?
2. **Failure** · How will the reader learn that something went wrong?
3. **Multiplicity** · Can the reader receive another value from the same lookup?

| Representation | What can the reader observe? | Can the same lookup correct a count already delivered? |
| --- | --- | --- |
| Plain value `A` | A value already available | No |
| Scala `Try[A]` | An available success or failure | No |
| Scala `Future[A]` | A possibly pending computation with at most one outcome, success or failure | No |
| JavaScript `Promise<A>` in TypeScript | A possibly pending computation with at most one settlement, fulfilment or rejection | No |
| RxJS `Observable<A>` | Zero or more values per connection, possibly followed by completion or error | Yes |

An ordinary function returning `A` can throw. Its return type leaves that failure implicit. A Future or Promise makes failure an outcome the caller can observe. Deciding what to do about it is a separate step. For example, recover with the cached count or ask a backup source.

Here **Promise** means JavaScript’s object. Scala also has a `Promise[A]`, the writable side used to complete a Future. A Future or JavaScript Promise may already have an outcome or remain pending indefinitely. An Observable can deliver synchronously or over time and can stay open indefinitely.

## Worksheet

### One station, two observations

Bern’s cache reports 2 bikes at 10 ms. At 30 ms the refresh either reports 1 and completes or fails. Predict both histories if a JavaScript Promise has already fulfilled with 2. Then try a single Observable subscription.

<details>
<summary>Reveal what changes at 30 ms</summary>

The same Promise keeps its original fulfilment. A later attempt to fulfil it with 1 or reject it has no effect. To report only the fresh count, wait for the refresh before settling. To give callers both counts together, fulfil once with a pair. That pair still arrives as one value.

The Observable reader can receive 2 and then 1 followed by completion, or 2 and then an error. The error leaves the earlier delivery intact. The [book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/frp-principles.md#latency-failure-and-multiplicity) asks what happens when we select just one outcome from that history.

</details>

### Two stations, one display

Reset the clock. Select Bern at 0 ms and Basel at 15 ms. The selection sequence completes at 16 ms. In this run Bern sends 2 at 10 ms and **completes without a correction at 30 ms**. Basel sends 3 and completes five milliseconds after its lookup starts. A virtual clock drives both on-demand lookups. One reader connects at 0 ms and there is no sharing.

For each rule, predict when Basel starts, which counts reach the display and when the result completes. Can two rules show the same counts at the same times but finish at different times?

<details>
<summary>Compare the four policies</summary>

| Policy | Basel starts | Counts shown | Result completes |
| --- | ---: | --- | ---: |
| Queue · `concatMap` | 30 ms | Bern 2 at 10 ms, Basel 3 at 35 ms | 35 ms |
| Allow overlap · `mergeMap` | 15 ms | Bern 2 at 10 ms, Basel 3 at 20 ms | 30 ms |
| Only latest · `switchMap` | 15 ms | Bern 2 at 10 ms, Basel 3 at 20 ms | 20 ms |
| Ignore while busy · `exhaustMap` | Never | Bern 2 at 10 ms | 30 ms |

The middle rows agree on every count. With overlap, Bern remains connected until 30 ms. Switching closes Bern at 15 ms, so the last active lookup finishes at 20 ms. A real network adapter needs teardown support to abort the underlying request.

There are two places to look for multiplicity. **One station can report several counts. Several selections can each start a lookup.** Even a one-result lookup needs an overlap policy when the next selection can arrive while it runs. A simple projection of each count needs no such choice.

</details>

## Assignment

Keep the queue. Replace Bern’s completion at 30 ms with an error. Predict when Basel starts in three runs.

1. Let the error reach the reader.
2. Recover inside the Bern lookup by completing it without a replacement count.
3. Disconnect the reader at 25 ms.

<details>
<summary>Check the three endings and read the code</summary>

| Run | After Bern’s count at 10 ms |
| --- | --- |
| Unhandled error | The reader receives an error at 30 ms. Basel never starts. |
| Recover inside the Branch | Basel starts at 30 ms, supplies 3 at 35 ms and the result completes then. |
| Reader leaves | Bern disconnects at 25 ms. Basel never starts. The reader receives no terminal notification. |

In run 2, `lookup` returns the on-demand sequence for the chosen station. The recovery rule here applies to each lookup. Only Bern fails in this exercise.

```ts
const counts$ = choices$.pipe(
  concatMap(station => lookup(station).pipe(
    catchError(() => EMPTY)
  ))
)
```

`EMPTY` completes the replacement Branch immediately. The queue can advance. A real board may need a visible warning when a cached count is stale.

</details>

## The symmetry of success and failure

The board says **2 bikes available in Bern**. Did the primary lookup succeed? Can the time on the display settle the question?

For each run, connect one reader at 0 ms. The primary either reports 3 bikes and completes at 10 ms or times out at 10 ms. A second lookup, if needed, takes 20 ms from connection. All lookups are on demand and unshared.

### Worksheet · Four ways to show a count

1. On success, subtract one known reservation.
2. On success, ask the reservations desk. It reports one reservation. Subtract it from the count.
3. On timeout, use the cached availability of 2.
4. On timeout, ask the backup station feed. It reports 2 available bikes.

For each plan, write the count, its arrival time and any second connection. Group the plans by **which outcome selects the rule**, then by **what the rule returns**.

<details>
<summary>Reveal the two axes and compare all four histories</summary>

| Outcome that selects the rule | Return a value | Return another computation |
| --- | --- | --- |
| Success | 1 · Scala `map` → 2 at 10 ms | 2 · Scala `flatMap` → 2 at 30 ms |
| Matching failure | 3 · Scala `recover` → 2 at 10 ms | 4 · Scala `recoverWith` → 2 at 30 ms |

In this experiment the time tells you **whether a second lookup ran**. It cannot tell you **whether the primary succeeded**. Plans 2 and 4 connect to different sources at 10 ms. A connection log distinguishes them.

Scala’s success rules pass a failure through. The recovery rules pass a success through. A Scala recovery rule is a **partial function**. An unmatched failure passes through unchanged. With a `Future[Int]` called `count`, an execution context in scope and `java.util.concurrent.TimeoutException` imported, the four choices read as follows. Both `check` and `backup` return a `Future[Int]`.

```scala
val known    = count.map(n => n - 1)
val checked  = count.flatMap(n => check(n))
val cached   = count.recover { case _: TimeoutException => 2 }
val backedUp = count.recoverWith { case _: TimeoutException => backup() }
```

The times above belong to the RxJS virtual clock. The Scala signatures specify which rule runs and what it returns.

</details>

### Read the four RxJS choices

Read plans 1–4 in the same order, each as a separate run. In the [TypeScript checks](../labs/CF-30/stations.test.mts#L101), `check` uses the original count to calculate availability after the reservations reply. The cached count already accounts for reservations.

```ts
const onTimeout = (fallback: () => Observable<number>) => (error: unknown) => {
  if (!(error instanceof TimeoutError)) throw error
  return fallback()
}

const known$ = count$.pipe(map(count => count - 1))
const checked$ = count$.pipe(mergeMap(check))
const cached$ = count$.pipe(catchError(onTimeout(() => of(2))))
const backedUp$ = count$.pipe(catchError(onTimeout(() => backup$)))
```

`map` and `mergeMap` act on each `next`. For this one-count example, `mergeMap` has just one Branch. A longer sequence needs an explicit choice about overlap.

`catchError` receives every upstream error. We rethrow an unmatched error unchanged. On a timeout, it connects to a **replacement**. Both `of(2)` and the backup feed are Observables. The failed source has ended. Earlier deliveries still count, and the replacement can emit zero or more values.

### Assignment · Test the limits of recovery

Change one thing at a time in plan 4. Predict the result and the backup’s connection lifetime before checking the answers.

<details>
<summary>Check the five changes</summary>

| Change | Reader receives | Backup connected |
| --- | --- | --- |
| Primary succeeds with 3 | 3 and completion at 10 ms | Never |
| Primary reports a `TypeError` at 10 ms | That same error at 10 ms | Never |
| Backup reports 1 | 1 and completion at 30 ms | 10–30 ms |
| Backup also times out | The backup’s error at 30 ms | 10–30 ms |
| Reader leaves at 15 ms | No count or terminal signal | 10–15 ms |

The same `catchError` does not handle a second timeout from its replacement. If that error needs recovery, decide what to do inside the backup or further downstream.

</details>

[Compare the book’s explanation](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/frp-principles.md#the-symmetry-of-success-and-failure) · [Review the three statements](#essential-statements-on-success-and-failure)

## Which error should the reader see?

Bern’s primary and backup feeds both fail with the message **Bern unavailable**. Each creates its own error object. How could you tell which failure reached the reader?

**Assignment** · Compare Scala’s `primary.recoverWith { case _ => backup() }` with `primary.fallbackTo(backup())`. This time we accept **any** primary failure. Predict the selected result when the primary succeeds, when only the backup succeeds and when both fail. Then predict whether calling `backup()` has to wait for a failure.

<details>
<summary>Reveal the selected outcome and the start rule</summary>

| Primary | Backup | `recoverWith` as written | `fallbackTo` |
| --- | --- | --- | --- |
| 3 | Any outcome | 3 | 3 |
| First error | 2 | 2 | 2 |
| First error | Second error | Second error | First error |

**Which error wins?** Trace this derivation from the inside out.

```scala
this recoverWith {
  case _ => that recoverWith { case _ => this }
}
```

If the backup fails, the inner rule returns the already failed primary Future. Its failure is still available. Reading that Future again does not repeat the primary lookup.

**When can the backup start?** In a teaching definition with the [by-name parameter](https://docs.scala-lang.org/tour/by-name-parameters.html) `that: => Future[T]`, the expression `backup()` waits until that outer case runs. Passing an already started Future cannot delay its work. [Scala 2.13.16](https://www.scala-lang.org/api/2.13.16/scala/concurrent/Future.html) instead declares `def fallbackTo[U >: T](that: Future[U]): Future[U]`. That argument is strict. Scala evaluates `backup()` before calling `fallbackTo`, so the backup can run even when the primary succeeds.

</details>

### Hold the start rule fixed in RxJS

Use a private connection and one-answer lookups. Each supplies a count and completes or fails before delivering a count. In **both** runs the backup factory waits for a primary failure at 10 ms. If needed, the backup takes 20 ms. This isolates the choice of error.

```ts
const keepBackup$ = primary$.pipe(
  catchError(() => defer(readBackup))
)

const keepPrimary$ = primary$.pipe(
  catchError(first => defer(readBackup).pipe(
    catchError(() => throwError(() => first))
  ))
)
```

On double failure, both readers see the same message at 30 ms. The [four checks](../labs/CF-30/stations.test.mts#L199) compare **object identity**, record the backup start and close the connection at 15 ms in a separate run. Leaving early prevents both deliveries.

Returning `caught` from `catchError` would subscribe again and could repeat the lookup. `throwError(() => first)` reports the original error without repeating the work. [Follow the derivation in the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/frp-principles.md#which-error-should-the-reader-see).

## Verification

From the course root with Node.js 22 or later, run the [22 checks](../labs/CF-30/stations.test.mts).

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run test:stations
```

Two checks use native JavaScript Promises. Eight use the RxJS virtual clock for the original bike board worksheet. [Eight more](../labs/CF-30/stations.test.mts#L101) check the four composition patterns, selective recovery and cancellation. The final four compare the error rules with identical backup start times. The Scala comparison comes from its documentation. Continue with [the Earthquakes Lab](principles.md#3-concurrency), where a job can begin before its reader connects.

## Sources

[Scala error handling](https://docs.scala-lang.org/scala3/book/fp-functional-error-handling.html) · [Scala Futures and Promises](https://docs.scala-lang.org/overviews/core/futures.html) · [RxJS 7.8.2 error replacement](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts#L101-L138) · [JavaScript Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) · [Observable guide](https://rxjs.dev/guide/observable) · [Higher-order Observables](https://rxjs.dev/guide/higher-order-observables) · [RxJS 7.8.2 queue and completion logic](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts#L52-L121)

## Essential Statements

> **A Future abstracts over the latency and possible failure of a computation.**

> **An Observable extends this abstraction to sequences of values over time.**

> **Multiplicity introduces the need for explicit composition and concurrency policies.**

[Essential Statements 244–246 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#latency-failure-and-multiplicity) · [Series credits](../credits.md)

## Essential Statements on Success and Failure

> **`recover` is the failure-side counterpart of `map`.**

> **`recoverWith` is the failure-side counterpart of `flatMap`.**

> **Successful computation and failure recovery share the same fundamental composition patterns.**

[Essential Statements 247–249 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#the-symmetry-of-success-and-failure)
