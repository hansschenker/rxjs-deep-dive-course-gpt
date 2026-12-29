# Future, Promise and Observable

[Course](../README.md) · [Parts 4 and 5](../course-outline.md#4-wait-for-one-outcome) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/frp-principles.md#latency-failure-and-multiplicity) · [Run the checks](#verification)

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

## Verification

From the course root with Node.js 22 or later, run the [ten checks](../labs/CF-30/stations.test.mts).

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run test:stations
```

Two checks use native JavaScript Promises. The other eight use the RxJS virtual clock. The policy checks compare both deliveries and connection lifetimes. The Scala comparison comes from its documentation. Continue with [the Earthquakes Lab](principles.md#3-concurrency), where a job can begin before its reader connects.

## Sources

[Scala error handling](https://docs.scala-lang.org/scala3/book/fp-functional-error-handling.html) · [Scala Futures and Promises](https://docs.scala-lang.org/overviews/core/futures.html) · [JavaScript Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) · [Observable guide](https://rxjs.dev/guide/observable) · [Higher-order Observables](https://rxjs.dev/guide/higher-order-observables) · [RxJS 7.8.2 queue and completion logic](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts#L52-L121)

## Essential Statements

> **A Future abstracts over the latency and possible failure of a computation.**

> **An Observable extends this abstraction to sequences of values over time.**

> **Multiplicity introduces the need for explicit composition and concurrency policies.**

[Essential Statements 244–246 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#latency-failure-and-multiplicity) · [Series credits](../credits.md)
