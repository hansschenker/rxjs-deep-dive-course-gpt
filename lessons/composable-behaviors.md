# Composable Behaviors

[Course](../README.md) · [Lesson 4](04-first-principles.md#practical-rxjs-operator-naming-scheme) · [Two directions](#read-the-table-in-both-directions) · [Worksheet](#worksheet) · [Value-based operators](#value-based-operators) · [Time-based operators](#time-based-operators) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/composable-behaviors.md)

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

### Read the table in both directions

Use the [time-based table](#time-based-operators) twice. Cover **Behavior** until you have made a prediction. Give each run its own connection and the same input times.

| Time | Input |
| --- | --- |
| 0 ms | Language becomes German |
| 10 ms | The traveller selects Bern |
| 20 ms | Language changes to French |
| 30 ms | The traveller selects Basel |

**Pass 1 · Learning.** Start with the **Original name** in `station$.pipe(combineLatestWith(language$))`. Find its **New name**, separate the parts and predict every pair the display receives. Which part explains your answer at 20 ms? Reveal the hint to check.

**Pass 2 · Construction.** Hide **Original name**. The new display should update only when the traveller selects a station. It should use the latest language at that instant. Keep the parts that still apply, replace one part and find the resulting **New name**. Reveal the original RxJS spelling and write the call.

**Check your choice.** Which single input distinguishes the two policies? What would you miss if you checked only the final pair? Try disconnecting at 25 ms.

<details>
<summary>Reveal both names and compare the predictions</summary>

| Direction | Original name | New name | Behavior |
| --- | --- | --- | --- |
| Learning | `combineLatestWith` | `combineLatestOnAnyWith` | Combine latest when any input emits |
| Construction | `withLatestFrom` | `combineLatestOnSourceWith` | Combine latest when the source emits |

Both inputs must supply a value before a pair can appear. The first run delivers **Bern, German** at 10 ms, **Bern, French** at 20 ms and **Basel, French** at 30 ms.

For the second run, change `OnAny` to `OnSource`. Put the station sequence in the source position with `station$.pipe(withLatestFrom(language$))`. The language change at 20 ms updates the remembered value silently. The display receives **Bern, German** at 10 ms and **Basel, French** at 30 ms.

The last pair agrees in both runs. Disconnect at 25 ms and the last visible pairs differ. The first display shows **Bern, French** and the second still shows **Bern, German**. Neither reader receives Basel or a completion notification on cancellation.

</details>

[Try the book example](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/composable-behaviors.md#one-table-two-directions) with the station arriving before the first language. Predict whether the first language can release a pair.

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

For a transfer exercise, take a pair from the tables that you have not studied. Hide **New name**. Give a partner the inputs and the two hints in **Behavior**. Ask for a name, a prediction and one observation that could prove that prediction wrong.

<details>
<summary>Check the cancellation case</summary>

The query source completed at 101 ms. At 120 ms the reader leaves and the active Ber lookup closes. Bern was queued and never reaches the projection. The reader gets neither a reply nor a completion notification. A reader who stays receives both replies and completes at 350 ms.

</details>

## From a use case to a name

Ask three questions independently. **On** asks which event activates the action. **When** asks whether a function supplies a Control Source. **By** asks which criterion determines membership, pairing or connection lifetime. Treat `OnScheduler` as one scheduling instruction.

Hide the answers. Find the teaching name, then locate the original in the tables.

1. Retry immediately when the source fails. Now let a function select a permission sequence for all failures. Which part changes?
2. Close each Batch using one supplied Save signal. Now select a closing signal for each Batch. Can both runs deliver the same Batches?
3. Pair first with first, second with second. Now collect Branches and wait for the source supplying them to complete before connecting. Which part stays the same?
4. Split the readings. What would you ask before selecting an operator?

<details>
<summary>Check your decisions</summary>

1. `retryOnError` (`retry`) becomes `retryOnErrorWhen` (`retryWhen`). The error still activates the policy. A separate signal permits the next connection. Leaving during the wait cancels it.
2. `bufferSignal` (`buffer`) becomes `bufferCloseWhen` (`bufferWhen`). Yes. The [subscription experiment](https://github.com/hansschenker/rxjs-composable-behaviors/blob/41277d29f8fbce9fa694a7cdeb35388f67b502a6/test/trigger-control.test.mjs) observes one continuous connection to the signal versus a fresh connection for each Batch.
3. Both names retain `ByIndex`. `combineByIndexWith` (`zipWith`) becomes `combineByIndexAllOnSourceComplete` (`zipAll`). Completion of the Branch source allows connection. A pair still needs both values.
4. Do we need two paths for matches and nonmatches, or one live group per station? The answers lead to `partitionByPredicate` (`partition`) and `partitionByKeyIntoLiveGroups` (`groupBy`).

</details>

Try the [rules and lookup tool](https://github.com/hansschenker/rxjs-composable-behaviors/blob/41277d29f8fbce9fa694a7cdeb35388f67b502a6/naming-rules.md) with “One live group per station” and “Split the readings”. The first gives a name. The second asks for the missing criterion.

## Reference tables

The left column links to the RxJS 7.8.2 source. **Use the original names in code.** The middle column gives our teaching names for the default policies. Cover **Behavior**, predict the result and reveal the hint to check your answer. Some names already carry the intended meaning. Four aliases are included, so the 114 spellings represent 110 exported functions. Older overloads can differ even when the proposed names agree.

We use the [Reactive Semantic Matrix](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/matrix.json) to give each name one place. A required time dependency takes precedence, including cases that also use values. A policy that only becomes time-dependent with optional settings is grouped by its default. The two groups are a teaching choice.

In these tables, `Signal` takes a Control Source directly, `When` takes a function that selects or creates a Control Source, and `Time` points to a clock. With `…AllOnSourceComplete`, the source that must complete is the one supplying Branches. For the seven pipeable names `combineLatest`, `concat`, `merge`, `onErrorResumeNext`, `partition`, `race` and `zip`, use the [rxjs/operators entry point](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts). Their names have a different role at the package root.

## Value-based operators

We group values, counts, positions, sequence order and lifecycle events here when the default policy has no separate timing requirement. For example, `bufferCount(3)` releases a Batch after three values, however far apart they arrive.

| Original name | New name | Behavior |
| --- | --- | --- |
| [`map`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) | `map` | Transform each value |
| [`mapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) | `mapConstant` | Emit one fixed value per input |
| [`pluck`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) | `mapPath` | Read a nested property from each value |
| [`filter`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) | `filter` | Keep values that pass the test |
| [`partition`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts) | `partitionByPredicate` | Split matches from nonmatches |
| [`groupBy`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts) | `partitionByKeyIntoLiveGroups` | Open one live group per key |
| [`pairwise`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pairwise.ts) | `bufferAdjacentPairs` | Pair each value with the previous one |
| [`ignoreElements`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/ignoreElements.ts) | `skipValuesKeepTermination` | Pass only completion or error |
| [`take`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) | `takeFirstCount` | Take up to N values, then complete |
| [`skip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) | `skipFirstCount` | Ignore the first N values |
| [`takeLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) | `takeLastCountOnComplete` | Emit the last N values on completion |
| [`skipLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipLast.ts) | `skipLastCount` | Hold back the last N values |
| [`takeWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) | `takeWhileExclusive` | Stop before the first nonmatch |
| [`skipWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipWhile.ts) | `skipWhile` | Skip until the first nonmatch |
| [`elementAt`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/elementAt.ts) | `takeAtIndexOrError` | Emit the value at the index or error |
| [`first`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) | `takeFirstOrError` | Emit the first value or error if empty |
| [`last`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) | `takeLastOrErrorOnComplete` | Emit last on completion, error if empty |
| [`single`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/single.ts) | `requireExactlyOneOrError` | Error unless exactly one value matches |
| [`find`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/find.ts) | `filterTakeFirstOrUndefined` | Emit the first match or undefined |
| [`findIndex`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/findIndex.ts) | `filterTakeFirstIndexOrMinusOne` | Emit the first matching index or -1 |
| [`distinct`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) | `distinctHistory` | Skip previously seen keys |
| [`distinctUntilChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) | `distinctConsecutive` | Skip repeats of the last emitted value |
| [`distinctUntilKeyChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts) | `distinctConsecutiveKey` | Skip consecutive equal key values |
| [`every`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/every.ts) | `testEveryUntilFalse` | Emit false at the first failed test |
| [`isEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/isEmpty.ts) | `testEmptyUntilFirstValue` | Emit true only on empty completion |
| [`sequenceEqual`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) | `compareInOrderWith` | Check equal values in the same order |
| [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) | `scanEach` | Emit each updated state |
| [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts) | `reduceOnComplete` | Emit the final state on completion |
| [`count`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) | `reduceCountOnComplete` | Emit the count on completion |
| [`max`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts) | `reduceMaxOnComplete` | Emit the largest value on completion |
| [`min`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) | `reduceMinOnComplete` | Emit the smallest value on completion |
| [`toArray`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) | `bufferOnComplete` | Emit one array on completion |
| [`concat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concat.ts) | `concatWith` | Connect to each source in turn |
| [`concatWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) | `concatWith` | Connect to each source in turn |
| [`startWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts) | `concatValuesBefore` | Emit given values before connecting |
| [`endWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/endWith.ts) | `concatValuesOnComplete` | Append values after normal completion |
| [`zip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zip.ts) | `combineByIndexWith` | Pair values by position |
| [`zipWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipWith.ts) | `combineByIndexWith` | Pair values by position |
| [`zipAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipAll.ts) | `combineByIndexAllOnSourceComplete` | On source completion, pair by index |
| [`bufferCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) | `bufferCount` | Collect N values per Batch |
| [`windowCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowCount.ts) | `windowCount` | Open a live Window every N values |
| [`catchError`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) | `switchOnError` | Switch to a replacement on error |
| [`onErrorResumeNext`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` | Move to the next source even on error |
| [`onErrorResumeNextWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` | Move to the next source even on error |
| [`retry`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts) | `retryOnError` | Reconnect after an error |
| [`repeat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts) | `repeatOnComplete` | Reconnect after normal completion |
| [`defaultIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/defaultIfEmpty.ts) | `emitDefaultIfEmpty` | Emit a fallback on empty completion |
| [`throwIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throwIfEmpty.ts) | `errorIfEmpty` | Signal an error on empty completion |
| [`tap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts) | `tap` | Observe events as they pass |
| [`finalize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/finalize.ts) | `tapOnTeardown` | Run on completion, error or cancellation |
| [`materialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts) | `materialize` | Turn notifications into values |
| [`dematerialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/dematerialize.ts) | `dematerialize` | Turn values back into notifications |
| [`connect`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) | `shareWithinSelector` | Share one source within the selector |
| [`multicast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/multicast.ts) | `shareViaSubjectOnConnect` | Share via a Subject when connected |
| [`publish`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publish.ts) | `publishLiveOnConnect` | Broadcast live on explicit connection |
| [`publishBehavior`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishBehavior.ts) | `publishCurrentFromInitial` | Start with a seed and share the latest |
| [`publishLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishLast.ts) | `publishLastOnComplete` | Share the last value on completion |
| [`publishReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts) | `publishReplayOnConnect` | Replay saved values to late readers |
| [`refCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) | `connectByRefCount` | Connect while readers are present |
| [`share`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) | `shareLiveRefCount` | Share until the last reader leaves |
| [`shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) | `shareReplayKeepConnected` | Stay connected even with no readers |

## Time-based operators

A clock, a scheduler, a control signal or the relative progress of active Branches affects the result. This group includes operators that also inspect values. For example, `bufferTime(300)` releases a Batch after 300 ms, however many values arrived.

| Original name | New name | Behavior |
| --- | --- | --- |
| [`takeUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) | `takeUntilSignal` | Stop when the signal emits |
| [`skipUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipUntil.ts) | `skipUntilSignal` | Pass values once the signal emits |
| [`mergeAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) | `mergeAll` | Let Branches overlap |
| [`mergeMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) | `mergeMapAll` | Project inputs and let Branches overlap |
| [`mergeMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMapTo.ts) | `mergeMapConstantAll` | Run the same Branch with overlap |
| [`flatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/flatMap.ts) | `mergeMapAll` | Project inputs and let Branches overlap |
| [`concatAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) | `concatAll` | Run one Branch at a time in order |
| [`concatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) | `concatMapAll` | Queue inputs before projection |
| [`concatMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMapTo.ts) | `concatMapConstantAll` | Queue runs of the same Branch |
| [`switchAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchAll.ts) | `switchAll` | Keep only the latest Branch connected |
| [`switchMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) | `switchMapAll` | Close the old Branch before projecting |
| [`switchMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMapTo.ts) | `switchMapConstantAll` | Restart the same Branch on each input |
| [`exhaustAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustAll.ts) | `exhaustAll` | Ignore new Branches while busy |
| [`exhaust`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaust.ts) | `exhaustAll` | Ignore new Branches while busy |
| [`exhaustMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) | `exhaustMapAll` | Skip new inputs while a Branch is active |
| [`expand`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/expand.ts) | `expandMergeMapAll` | Feed each result back into projection |
| [`mergeScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeScan.ts) | `mergeScanAll` | Update state from overlapping Branches |
| [`switchScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchScan.ts) | `switchScanAll` | Update state from the latest Branch |
| [`merge`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/merge.ts) | `mergeWith` | Interleave values as they arrive |
| [`mergeWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) | `mergeWith` | Interleave values as they arrive |
| [`race`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/race.ts) | `raceFirstNotificationWith` | First notification wins the race |
| [`raceWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/raceWith.ts) | `raceFirstNotificationWith` | First notification wins the race |
| [`combineLatest`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatest.ts) | `combineLatestOnAnyWith` | Combine latest when any input emits |
| [`combineLatestWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) | `combineLatestOnAnyWith` | Combine latest when any input emits |
| [`withLatestFrom`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) | `combineLatestOnSourceWith` | Combine latest when the source emits |
| [`combineLatestAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts) | `combineLatestAllOnSourceComplete` | On source completion, combine latest |
| [`combineAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineAll.ts) | `combineLatestAllOnSourceComplete` | On source completion, combine latest |
| [`buffer`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) | `bufferSignal` | Release the Batch on each signal |
| [`window`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts) | `windowSignal` | Open a new live Window on each signal |
| [`bufferTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) | `bufferTime` | Release a Batch at each time boundary |
| [`windowTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowTime.ts) | `windowTime` | Open a live Window per time interval |
| [`bufferToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferToggle.ts) | `bufferOpenSignalCloseWhen` | Open on signal, close each Batch by rule |
| [`windowToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowToggle.ts) | `windowOpenSignalCloseWhen` | Open on signal, close by Window rule |
| [`bufferWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts) | `bufferCloseWhen` | Renew the close signal for each Batch |
| [`windowWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts) | `windowCloseWhen` | Renew the close signal for each Window |
| [`sample`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) | `sampleFreshLatestSignal` | On signal, emit the latest if fresh |
| [`sampleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sampleTime.ts) | `sampleFreshLatestPeriodicTime` | On each tick, emit the latest if fresh |
| [`throttle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) | `throttleLeadingOnlyWhen` | Emit first, then wait for a signal |
| [`throttleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttleTime.ts) | `throttleLeadingOnlyTime` | Emit first, then wait a fixed time |
| [`audit`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts) | `auditLatestWhen` | Emit the latest on the closing signal |
| [`auditTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/auditTime.ts) | `auditLatestTime` | Emit latest when the first timer ends |
| [`debounce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) | `debounceLatestWhen` | Restart the wait for the latest value |
| [`debounceTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) | `debounceLatestTime` | Emit the latest after a quiet interval |
| [`delay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delay.ts) | `delayEachTime` | Delay each value by the given time |
| [`delayWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts) | `delayEachWhen` | Each value waits for its own signal |
| [`timeout`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts) | `errorOnTimeout` | Signal an error if a deadline is missed |
| [`timeoutWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeoutWith.ts) | `switchOnTimeoutWith` | Switch to a fallback on timeout |
| [`timestamp`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timestamp.ts) | `mapWithTimestamp` | Attach the current time to each value |
| [`timeInterval`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeInterval.ts) | `mapWithElapsedTime` | Attach time since last value or start |
| [`retryWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retryWhen.ts) | `retryOnErrorWhen` | After error, retry on a signal |
| [`repeatWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeatWhen.ts) | `repeatOnCompleteWhen` | After completion, repeat on a signal |
| [`observeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) | `scheduleDeliveryOnScheduler` | Schedule delivery to the reader |
| [`subscribeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) | `scheduleConnectionOnScheduler` | Schedule connection to the source |

## Selected configurations

Keep the numbers and functions in the arguments. Give distinct policies distinct names. For example, a finite `mergeMap` concurrency limit can make inputs wait. A trailing throttle can deliver a pending value at the end of the interval.

| Original call | New name | Behavior |
| --- | --- | --- |
| `first(predicate)` | `filterTakeFirstOrError` | Emit the first match or signal an error |
| `first(predicate, fallback)` | `filterTakeFirstOrDefault` | Emit the first match or a fallback |
| `last(predicate)` | `filterTakeLastOrErrorOnComplete` | On completion, emit last match or error |
| `takeWhile(test, true)` | `takeWhileInclusive` | Include the first value that fails |
| `shareReplay({ bufferSize: 1, refCount: true })` | `shareReplayRefCount` | Replay one, disconnect at zero readers |
| `mergeMap(project, 2)` | `mergeMapAllWithLimit` | Run at most two Branches at once |
| `throttleTime(d, clock, { leading: false, trailing: true })` | `throttleTrailingOnlyTime` | Emit the latest only at interval end |
| `throttleTime(d, clock, { leading: true, trailing: true })` | `throttleLeadingAndTrailingTime` | Emit first, then latest if pending |
| `retry({ count: 2, delay: 500 })` | `retryOnErrorAfterTime` | Retry up to twice, waiting 500 ms each |
| `repeat({ count: 3, delay: 500 })` | `repeatOnCompleteAfterTime` | Run three times with 500 ms gaps |

## Source notes

- [Composable Behaviors](https://github.com/hansschenker/rxjs-composable-behaviors/blob/41277d29f8fbce9fa694a7cdeb35388f67b502a6/README.md) introduces the naming proposal. Both [operator tables](https://github.com/hansschenker/rxjs-composable-behaviors/blob/41277d29f8fbce9fa694a7cdeb35388f67b502a6/operator-names.md) use the same spelling and grouping here and in the [book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/composable-behaviors.md).
- Inspect [mergeInternals](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts), [switchMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) and [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts). Find where each projection is called relative to queueing, cancellation or admission.
- Continue with [Lesson 9 on concurrency](09-theme-based-teaching.md#case-2--concurrency) and [the distinction between a higher-order function and a combinator](higher-order-functions-and-combinators.md).

## Essential Statements

> **Every operator name should make its constituent behaviors and policies explicit.**

> **Learn the base behaviors once. Understand their combinations everywhere.**

> **The vocabulary of operator names should reflect the compositional nature of RxJS itself.**

### Learning and construction

> **An operator name can become a compositional specification of its behavior.**

> **Learn the basic behaviors once. Derive the operators from their composition.**

[Essential Statements 253–257 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#composable-behaviors) · [Series credits](../credits.md)

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
