# Composable Behaviors

[Course](../README.md) · [Lesson 4](04-first-principles.md#practical-rxjs-operator-naming-scheme) · [Worksheet](#worksheet) · [Value-based operators](#value-based-operators) · [Time-based operators](#time-based-operators) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/composable-behaviors.md)

**Learning goal** · Given a few familiar behaviors, construct a teaching name for a new combination. Then predict which values will arrive, which lookups will start and which connections will close. Verify the predictions in RxJS 7.8.2.

## Intuition

You know three names. Can you work out the fourth without a catalog?

| Policy | The input supplies Branches | The input supplies query text |
| --- | --- | --- |
| Allow overlap | `mergeAll` | `mergeMapAll` |
| Only latest | `switchAll` | **Write your prediction** |

First, move across the top row. Which word did you add? Now move down the left column. Which word did you change? Write the missing name and explain what it tells you about an unfinished search.

<details>
<summary>Check your prediction</summary>

**`switchMapAll`**. Change `merge` to `switch` to close the old Branch. Add `Map` to project the query to a lookup. Keep `All` because the display receives replies from the lookup. In executable RxJS, write `switchMap(lookup)`.

</details>

## Lecture

**Learn one part and reuse it.** The name should help you make a prediction in both directions. Given an intention, build the name. Given the name, recover the decisions.

In `mergeMapAll`, `merge` allows overlap. Keep `MapAll` and replace only the policy. Now `concat` makes each query wait its turn, `switch` replaces the previous Branch and `exhaust` ignores new work while busy. If the input already supplies Branches, leave out `Map`. Keep `All` to indicate that the result flattens one level.

The distinction matters when work can be expensive. A query may arrive before the operator calls the projection. A Branch description can also exist without any reader ever connecting to it. We will record these events separately.

<details>
<summary>Review the 28 starting behaviors</summary>

| Question | Base behaviors |
| --- | --- |
| What value should pass? | `map`, `filter`, `skip`, `take`, `distinct` |
| Which Branches can contribute? | `merge`, `concat`, `switch`, `exhaust`, `all` |
| How do inputs meet or separate? | `combine`, `race`, `partition` |
| How do we divide a sequence? | `buffer`, `window` |
| When should a value pass? | `sample`, `throttle`, `delay`, `debounce`, `audit` |
| What do we remember or expand? | `scan`, `reduce`, `expand` |
| When do we connect again? | `retry`, `repeat` |
| How do we observe or represent notifications? | `tap`, `materialize`, `dematerialize` |

The reference tables also include words for connection, sharing and scheduling.

</details>

## Worksheet

### 1. Predict when work starts

A traveller enters **Ber** at 0 ms and **Bern** at 100 ms. Input completes at 101 ms. The lookup for Ber needs 300 ms from connection. Bern needs 50 ms. Each gives one reply and completes. Use a fresh clock and an unshared connection for each row.

Fill in the missing cells before running the lab. Distinguish the moment the query arrives from the moment `lookup` runs.

| Teaching name | When does `lookup("Bern")` run? | When does Ber disconnect? | Which replies arrive and when? |
| --- | --- | --- | --- |
| `mergeMapAll` | 100 ms | 300 ms | Bern at 150 ms, Ber at 300 ms |
| `concatMapAll` | ? | ? | ? |
| `switchMapAll` | ? | ? | ? |
| `exhaustMapAll` | ? | ? | ? |

### 2. Explain two identical screens

Compare `exhaustMap(lookup)` with `map(lookup)` followed by `exhaustAll()`. The display receives Ber and nothing else in both runs. Put a log inside `lookup` and a second log at the start of each connection. Which log can tell the two runs apart?

### 3. Change the boundary

A ticket desk receives **a** at 0 ms, **b** at 100 ms and **c** at 350 ms. The input completes at 400 ms. Write the contents and release time of each Batch for `bufferCount(3)` and `bufferTime(300)`. Then replace `buffer` with `window`. When can a reader first connect to the initial Window?

### 4. Change the policy and keep the duration

This time **a**, **b** and **c** arrive at 0, 100 and 200 ms. The input completes at 300 ms. Predict the difference between our teaching names `throttleLeadingOnlyTime(250)` and `throttleLeadingAndTrailingTime(250)`. Find their corresponding calls under [selected configurations](#selected-configurations) and in the [time-based table](#time-based-operators).

## Verification

Run the [TypeScript lab](../labs/dsl/README.md#composable-behaviors) from the course root with Node.js 22 or later.

```bash
cd labs/dsl
npm ci
npm run demo:behaviors
npm test
```

Read `project` as a call to `lookup`. Read `connect` as a subscription that starts the lookup. `close` records Branch teardown. `complete` records normal completion at the reader. The [experiment](../labs/dsl/composable-behaviors.mts) traces the four policies, the split projection and early departure. The [eight tests](../labs/dsl/composable-behaviors.test.mts) also check the Batch and throttle predictions.

<details>
<summary>Reveal the worksheet answers</summary>

| Policy | Projection for Bern | Ber disconnects | Replies |
| --- | --- | --- | --- |
| Queue | 300 ms | 300 ms | Ber at 300 ms, Bern at 350 ms |
| Only latest | 100 ms | 100 ms, before the new projection | Bern at 150 ms |
| Ignore while busy | Never | 300 ms | Ber at 300 ms |

**Two screens.** Only the split version logs `project Bern` at 100 ms. Neither run logs `connect Bern`. The combined operator checks whether it is busy before projecting. The separate `map` always runs first.

**Batches.** Count gives `[a, b, c]` at 350 ms. Time gives `[a, b]` at 300 ms and `[c]` on completion at 400 ms. With either Window variant, connect to the first live Window as soon as it opens at subscription, before the first value arrives.

**Throttle.** Both deliver a at 0 ms. Only the second delivers the pending c at 250 ms. The duration and input are identical. The trailing policy changes.

</details>

## Assignment

The traveller closes the display at **120 ms** during the queued run. Write down the last event for each connection and whether a reply can still arrive. Explain how the trace changes if the reader stays connected through normal completion. Check the last run in the demo.

For a transfer exercise, take a pair from the tables that you have not studied. Hide the new names. Give a partner the inputs and the decision that changes. Ask for a name, a prediction and one observation that could prove that prediction wrong.

<details>
<summary>Check the cancellation case</summary>

The query source completed at 101 ms. At 120 ms the reader leaves and the active Ber lookup closes. Bern was queued and never reaches the projection. The reader gets neither a reply nor a completion notification. A reader who stays receives both replies and completes at 350 ms.

</details>

## Reference tables

The left column links to the RxJS 7.8.2 source. **Use the original names in code.** The right column gives our teaching names for the default policies. Some names already carry the intended meaning. Four aliases are included, so the 114 spellings represent 110 exported functions. Older overloads can differ even when the proposed names agree.

We use the [Reactive Semantic Matrix](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/matrix.json) to give each name one place. A required time dependency takes precedence, including cases that also use values. A policy that only becomes time-dependent with optional settings is grouped by its default. The two groups are a teaching choice.

In these tables, `Signal` takes a Control Source directly, `When` takes a selector or factory, and `Time` points to a clock. With `…AllOnSourceComplete`, the source that must complete is the one supplying Branches. For the seven pipeable names `combineLatest`, `concat`, `merge`, `onErrorResumeNext`, `partition`, `race` and `zip`, use the [rxjs/operators entry point](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts). Their names have a different role at the package root.

## Value-based operators

We group values, counts, positions, sequence order and lifecycle events here when the default policy has no separate timing requirement. For example, `bufferCount(3)` releases a Batch after three values, however far apart they arrive.

| Original name | New name |
| --- | --- |
| [`map`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) | `map` |
| [`mapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) | `mapConstant` |
| [`pluck`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) | `mapPath` |
| [`filter`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) | `filter` |
| [`partition`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts) | `partitionByPredicate` |
| [`groupBy`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts) | `partitionByKeyIntoLiveGroups` |
| [`pairwise`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pairwise.ts) | `bufferAdjacentPairs` |
| [`ignoreElements`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/ignoreElements.ts) | `skipValuesKeepTermination` |
| [`take`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) | `takeFirstCount` |
| [`skip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) | `skipFirstCount` |
| [`takeLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) | `takeLastCountOnComplete` |
| [`skipLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipLast.ts) | `skipLastCount` |
| [`takeWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) | `takeWhileExclusive` |
| [`skipWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipWhile.ts) | `skipWhile` |
| [`elementAt`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/elementAt.ts) | `takeAtIndexOrError` |
| [`first`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) | `takeFirstOrError` |
| [`last`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) | `takeLastOrErrorOnComplete` |
| [`single`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/single.ts) | `requireExactlyOneOrError` |
| [`find`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/find.ts) | `filterTakeFirstOrUndefined` |
| [`findIndex`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/findIndex.ts) | `filterTakeFirstIndexOrMinusOne` |
| [`distinct`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) | `distinctHistory` |
| [`distinctUntilChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) | `distinctConsecutive` |
| [`distinctUntilKeyChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts) | `distinctConsecutiveKey` |
| [`every`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/every.ts) | `testEveryUntilFalse` |
| [`isEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/isEmpty.ts) | `testEmptyUntilFirstValue` |
| [`sequenceEqual`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) | `compareInOrderWith` |
| [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) | `scanEach` |
| [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts) | `reduceOnComplete` |
| [`count`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) | `reduceCountOnComplete` |
| [`max`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts) | `reduceMaxOnComplete` |
| [`min`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) | `reduceMinOnComplete` |
| [`toArray`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) | `bufferOnComplete` |
| [`concat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concat.ts) | `concatWith` |
| [`concatWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) | `concatWith` |
| [`startWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts) | `concatValuesBefore` |
| [`endWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/endWith.ts) | `concatValuesOnComplete` |
| [`zip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zip.ts) | `combineByIndexWith` |
| [`zipWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipWith.ts) | `combineByIndexWith` |
| [`zipAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipAll.ts) | `combineByIndexAllOnSourceComplete` |
| [`bufferCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) | `bufferCount` |
| [`windowCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowCount.ts) | `windowCount` |
| [`catchError`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) | `switchOnError` |
| [`onErrorResumeNext`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` |
| [`onErrorResumeNextWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` |
| [`retry`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts) | `retryOnError` |
| [`repeat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts) | `repeatOnComplete` |
| [`defaultIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/defaultIfEmpty.ts) | `emitDefaultIfEmpty` |
| [`throwIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throwIfEmpty.ts) | `errorIfEmpty` |
| [`tap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts) | `tap` |
| [`finalize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/finalize.ts) | `tapOnTeardown` |
| [`materialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts) | `materialize` |
| [`dematerialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/dematerialize.ts) | `dematerialize` |
| [`connect`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) | `shareWithinSelector` |
| [`multicast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/multicast.ts) | `shareViaSubjectOnConnect` |
| [`publish`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publish.ts) | `publishLiveOnConnect` |
| [`publishBehavior`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishBehavior.ts) | `publishCurrentFromInitial` |
| [`publishLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishLast.ts) | `publishLastOnComplete` |
| [`publishReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts) | `publishReplayOnConnect` |
| [`refCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) | `connectByRefCount` |
| [`share`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) | `shareLiveRefCount` |
| [`shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) | `shareReplayKeepConnected` |

## Time-based operators

A clock, a scheduler, a control signal or the relative progress of active Branches affects the result. This group includes operators that also inspect values. For example, `bufferTime(300)` releases a Batch after 300 ms, however many values arrived.

| Original name | New name |
| --- | --- |
| [`takeUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) | `takeUntilSignal` |
| [`skipUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipUntil.ts) | `skipUntilSignal` |
| [`mergeAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) | `mergeAll` |
| [`mergeMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) | `mergeMapAll` |
| [`mergeMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMapTo.ts) | `mergeMapConstantAll` |
| [`flatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/flatMap.ts) | `mergeMapAll` |
| [`concatAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) | `concatAll` |
| [`concatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) | `concatMapAll` |
| [`concatMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMapTo.ts) | `concatMapConstantAll` |
| [`switchAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchAll.ts) | `switchAll` |
| [`switchMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) | `switchMapAll` |
| [`switchMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMapTo.ts) | `switchMapConstantAll` |
| [`exhaustAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustAll.ts) | `exhaustAll` |
| [`exhaust`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaust.ts) | `exhaustAll` |
| [`exhaustMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) | `exhaustMapAll` |
| [`expand`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/expand.ts) | `expandMergeMapAll` |
| [`mergeScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeScan.ts) | `mergeScanAll` |
| [`switchScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchScan.ts) | `switchScanAll` |
| [`merge`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/merge.ts) | `mergeWith` |
| [`mergeWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) | `mergeWith` |
| [`race`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/race.ts) | `raceFirstNotificationWith` |
| [`raceWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/raceWith.ts) | `raceFirstNotificationWith` |
| [`combineLatest`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatest.ts) | `combineLatestOnAnyWith` |
| [`combineLatestWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) | `combineLatestOnAnyWith` |
| [`withLatestFrom`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) | `combineLatestOnSourceWith` |
| [`combineLatestAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts) | `combineLatestAllOnSourceComplete` |
| [`combineAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineAll.ts) | `combineLatestAllOnSourceComplete` |
| [`buffer`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) | `bufferSignal` |
| [`window`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts) | `windowSignal` |
| [`bufferTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) | `bufferTime` |
| [`windowTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowTime.ts) | `windowTime` |
| [`bufferToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferToggle.ts) | `bufferOpenSignalCloseWhen` |
| [`windowToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowToggle.ts) | `windowOpenSignalCloseWhen` |
| [`bufferWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts) | `bufferCloseWhen` |
| [`windowWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts) | `windowCloseWhen` |
| [`sample`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) | `sampleFreshLatestSignal` |
| [`sampleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sampleTime.ts) | `sampleFreshLatestPeriodicTime` |
| [`throttle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) | `throttleLeadingOnlyWhen` |
| [`throttleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttleTime.ts) | `throttleLeadingOnlyTime` |
| [`audit`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts) | `auditLatestWhen` |
| [`auditTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/auditTime.ts) | `auditLatestTime` |
| [`debounce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) | `debounceLatestWhen` |
| [`debounceTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) | `debounceLatestTime` |
| [`delay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delay.ts) | `delayEachTime` |
| [`delayWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts) | `delayEachWhen` |
| [`timeout`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts) | `errorOnTimeout` |
| [`timeoutWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeoutWith.ts) | `switchOnTimeoutWith` |
| [`timestamp`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timestamp.ts) | `mapWithTimestamp` |
| [`timeInterval`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeInterval.ts) | `mapWithElapsedTime` |
| [`retryWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retryWhen.ts) | `retryOnErrorWhen` |
| [`repeatWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeatWhen.ts) | `repeatOnCompleteWhen` |
| [`observeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) | `scheduleDeliveryOn` |
| [`subscribeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) | `scheduleConnectionOn` |

## Selected configurations

Keep the numbers and functions in the arguments. Give distinct policies distinct names. For example, a finite `mergeMap` concurrency limit can make inputs wait. A trailing throttle can deliver a pending value at the end of the interval.

| Original call | New name |
| --- | --- |
| `first(predicate)` | `filterTakeFirstOrError` |
| `first(predicate, fallback)` | `filterTakeFirstOrDefault` |
| `last(predicate)` | `filterTakeLastOrErrorOnComplete` |
| `takeWhile(test, true)` | `takeWhileInclusive` |
| `shareReplay({ bufferSize: 1, refCount: true })` | `shareReplayRefCount` |
| `mergeMap(project, 2)` | `mergeMapAllWithLimit` |
| `throttleTime(d, clock, { leading: false, trailing: true })` | `throttleTrailingOnlyTime` |
| `throttleTime(d, clock, { leading: true, trailing: true })` | `throttleLeadingAndTrailingTime` |
| `retry({ count: 2, delay: 500 })` | `retryOnErrorAfterTime` |
| `repeat({ count: 3, delay: 500 })` | `repeatOnCompleteAfterTime` |

## Source notes

- [Composable Behaviors](https://github.com/hansschenker/rxjs-composable-behaviors/blob/fe91b513f2f8a19c99d6d076c9dcc4b4c8c96791/README.md) introduces the naming proposal. Both [operator tables](https://github.com/hansschenker/rxjs-composable-behaviors/blob/fe91b513f2f8a19c99d6d076c9dcc4b4c8c96791/operator-names.md) use the same spelling and grouping here and in the [book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/composable-behaviors.md).
- Inspect [mergeInternals](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts), [switchMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) and [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts). Find where each projection is called relative to queueing, cancellation or admission.
- Continue with [Lesson 9 on concurrency](09-theme-based-teaching.md#case-2--concurrency) and [the distinction between a higher-order function and a combinator](higher-order-functions-and-combinators.md).

## Essential Statements

> **Every operator name should make its constituent behaviors and policies explicit.**

> **Learn the base behaviors once. Understand their combinations everywhere.**

> **The vocabulary of operator names should reflect the compositional nature of RxJS itself.**

[Essential Statements 253–255 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#composable-behaviors) · [Series credits](../credits.md)

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
