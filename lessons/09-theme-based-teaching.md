# 9 · Theme-Based Teaching of RxJS

[Course](../README.md) · [Download the 21 practice cards](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/09/Theme-Cards.html) · [21 Main Themes](#21-main-themes) · [The teaching hierarchy](#the-teaching-hierarchy) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6494a5a65b271b0fe4df7601c8b36eaaa5ad8231/chapters/operator-themes.md)

*Hans Schenker · Author and teaching direction · ChatGPT (OpenAI) · AI co-author · RxJS 7.8.2*

**Learning goal** · Explain the behavior you need before naming an operator. Change one decision, predict the effect and check your answer.

**Recording plan** · Allow about 12 minutes plus pauses. Use cards 1–3 for the main lesson. Save the other 18 for practice. The [complete map](#21-main-themes) is a reference for the presenter. Keep its last column off screen until the viewer has made a choice.

## Opening shot

**Screen** · Open [Theme-Cards.html](../labs/09/Theme-Cards.html) locally at case 1 with the answers hidden. Show one number, **8**. Bring in the changes one at a time.

> The station starts with eight bikes. Three come back, two leave, one comes back. The dispatcher wants the current stock after each report. The accountant wants one number when the station closes. Can the two readers use the same arithmetic?

**Pause** · Show the reports at 10, 20 and 30 ms. Hold back the closing signal until 40 ms. Ask the audience to write what each reader knows at 35 ms.

| Time | Station | Dispatcher receives | Accountant receives |
| --- | --- | --- | --- |
| 0 ms | Both readers connect with an opening stock of 8 | Nothing yet | Nothing yet |
| 10 ms | +3 | 11 | Nothing yet |
| 20 ms | −2 | 9 | Nothing yet |
| 30 ms | +1 | 10 | Nothing yet |
| 40 ms | Normal completion | Completion | 10, then completion |

The numbers are virtual times. Give each reader an independent replay of the same changes. On a day that never ends, the dispatcher still sees updates. If the accountant disconnects at 35 ms, that reader gets no closing report.

## The teaching hierarchy

**Theme → Strategy → Policy → Parameterization → Operator**

**Screen** · Reveal one line at a time. Stop after the fourth. The viewer should be able to explain the expected result in ordinary words before seeing the RxJS name.

| Level | What the viewer decides | Dispatcher | Accountant |
| --- | --- | --- | --- |
| 1 · Theme | What is the main question? | State | State |
| 2 · Strategy | What general approach solves it? | Accumulate changes | Accumulate changes |
| 3 · Policy | When should the reader get an answer? | After each change | Once at successful completion |
| 4 · Parameterization | Which function and starting value? | Add, starting at 8 | Add, starting at 8 |
| 5 · Operator | Which RxJS expression implements it? | `scan(add, 8)` | `reduce(add, 8)` |

> The two readers have the same starting value and the same rule for updating it. The decision about when to send the answer is what changes.

**Show the code last.** The source supplies the timing. The following descriptions do their work when a reader subscribes. There is no implicit sharing.

```ts
import { reduce, scan, type Observable } from 'rxjs'

const add = (stock: number, change: number) => stock + change

const stationReports = (changes$: Observable<number>) => ({
  dispatcher$: changes$.pipe(scan(add, 8)),
  accountant$: changes$.pipe(reduce(add, 8))
})
```

**Change one condition.** Close the station without a single change. The dispatcher’s seeded `scan` completes without a value. The accountant receives 8. To put the opening number on the dispatcher’s screen as well, place `startWith(8)` after `scan`. Putting it before `scan` would add eight extra bikes.

### Teach one operation and derive four more

Keep the closing policy. Now deliver the numbers 4, 2 and 7. Before naming an operator, ask what a reader would write on a piece of paper after each arrival.

| What to remember | Opening | After 4 | After 2 | After 7 | Reveal at closing |
| --- | --- | --- | --- | --- | --- |
| Number of reports | 0 | 1 | 2 | 3 | `count()` gives 3 |
| Smallest reading | Unset | 4 | 2 | 2 | `min()` gives 2 |
| Largest reading | Unset | 4 | 4 | 7 | `max()` gives 7 |
| Readings in order | [] | [4] | [4, 2] | [4, 2, 7] | `toArray()` gives [4, 2, 7] |

All four use `reduce` in RxJS 7.8.2. [Read the implementation table from the middle column back to the first](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/fe5064da70fcf994f58aaa9022e2815978f887a1/chapters/ALG-10.md#1-the-algebra-already-implemented-in-rxjs). That gives a teaching order. Teach the shared operation first and let learners discover its specializations.

## The same hierarchy in a station search

### Case 2 · Concurrency

**Screen** · Return to [Lesson 4’s prediction card](../figures/flattening-question.svg). A lookup for **Ber** starts at 0 ms and needs 300 ms. **Bern** arrives at 100 ms and needs 50 ms. Only the newest query may update the list.

**Ask** · What must happen at 100 ms? Would one correct reply at 150 ms prove that Ber was disconnected?

| Level | Answer to uncover |
| --- | --- |
| Theme | Concurrency. A new request arrives while another is active. |
| Strategy | Keep the latest Branch. |
| Policy | On each accepted query, disconnect the previous lookup and connect to the new one. |
| Parameterization | Supply `lookup`, a function returning an on-demand request for a query. |
| Operator | `switchMap(lookup)` |

Bern replies at 150 ms. To verify cancellation, inspect **Ber’s connection at 100 ms**. An overlapping lookup could also have let Bern reply at 150 ms. Whether closing a connection stops external work depends on the source adapter.

Now [reveal all four timelines](../figures/flattening-policies.svg). Each lookup completes when it replies. Keep the same two arrivals and change the rule for competing work.

| Decision | What happens to Bern? | Replies | Operator |
| --- | --- | --- | --- |
| Allow overlap | Starts at 100 ms | Bern at 150 ms, Ber at 300 ms | `mergeMap` |
| Queue | Waits until 300 ms | Ber at 300 ms, Bern at 350 ms | `concatMap` |
| Only latest | Replaces Ber at 100 ms | Bern at 150 ms | `switchMap` |
| Ignore while busy | Never starts | Ber at 300 ms | `exhaustMap` |

### Case 3 · Projection

**Screen** · Put the quotation marks around `" Be "` so the audience sees both spaces. Ask whether trimming the text needs the previous query or an active lookup.

**Reveal** · The theme is projection. Apply a function to each value, emit one result for each successful call and supply a function that trims the outer spaces. The expression is `map(text => text.trim())`. The result is `"Be"`.

Teach `map` first. Ask for the same fixed output on every arrival, then for one field of a record. A constant function explains `mapTo`, and a property lookup explains `pluck`. Both specialized names are deprecated in RxJS 7.8.2. Use `map` for new code.

## 21 Main Themes

Each row gives the main decision for one practice card. Some operators connect several themes. For instance, `mergeScan` remembers state and allows overlapping Branches. Its primary home below helps a learner find a starting point.

The table follows the card order. It covers the [same 114 pipeable names as the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6494a5a65b271b0fe4df7601c8b36eaaa5ad8231/chapters/operator-themes.md#a-teaching-map-of-21-themes), including four aliases shown in parentheses. The map is our teaching model for RxJS 7.8.2.

| Card | Theme | Ask before showing the names | Operators to compare |
| ---: | --- | --- | --- |
| 1 | **State** | What must be remembered? | `scan`, `reduce`, `pairwise`, `mergeScan`, `switchScan` |
| 2 | **Concurrency** | What happens when work competes? | `mergeMap` (`flatMap`), `concatMap`, `switchMap`, `exhaustMap`, `mergeAll`, `concatAll`, `switchAll`, `exhaustAll` (`exhaust`), `mergeMapTo`, `concatMapTo`, `switchMapTo` |
| 3 | **Projection** | What should each value become? | `map`, `mapTo`, `pluck` |
| 4 | **Selection** | Which values do we want? | `filter`, `first`, `last`, `find`, `findIndex`, `elementAt`, `ignoreElements` |
| 5 | **Aggregation** | What single answer is needed at closing? | `count`, `min`, `max`, `toArray` |
| 6 | **Deduplication** | Which repetitions should disappear? | `distinctUntilChanged`, `distinct`, `distinctUntilKeyChanged` |
| 7 | **Evaluation** | What yes-or-no question can we answer? | `every`, `isEmpty`, `sequenceEqual` |
| 8 | **Cardinality** | How many matches are required or allowed? | `defaultIfEmpty`, `throwIfEmpty`, `single` |
| 9 | **Boundaries** | Where should values start or stop passing? | `take`, `skip`, `takeLast`, `skipLast`, `takeWhile`, `skipWhile`, `takeUntil`, `skipUntil` |
| 10 | **Sequencing** | What should come before or after? | `startWith`, `endWith`, `concatWith`, `concat` |
| 11 | **Segmentation** | When does each Batch or live Chunk open or close? | `buffer`, `bufferCount`, `bufferTime`, `bufferToggle`, `bufferWhen`, `window`, `windowCount`, `windowTime`, `windowToggle`, `windowWhen` |
| 12 | **Routing** | Which group or path receives a value? | `groupBy`, `partition` |
| 13 | **Coordination** | Which inputs belong together and which one triggers output? | `combineLatestWith`, `withLatestFrom`, `zipWith`, `mergeWith`, `raceWith`, `combineLatest`, `zip`, `merge`, `race`, `combineLatestAll` (`combineAll`), `zipAll` |
| 14 | **Timing** | When can values pass and what time constraints apply? | `debounceTime`, `debounce`, `throttleTime`, `throttle`, `auditTime`, `audit`, `sampleTime`, `sample`, `delay`, `delayWhen`, `timestamp`, `timeInterval`, `timeout`, `timeoutWith` |
| 15 | **Scheduling** | Who schedules connection or delivery? | `subscribeOn`, `observeOn` |
| 16 | **Sharing** | Who shares work and what does a late reader see? | `share`, `shareReplay`, `connect`, `refCount`, `multicast`, `publish`, `publishBehavior`, `publishLast`, `publishReplay` |
| 17 | **Recovery** | What can continue after failure? | `catchError`, `onErrorResumeNextWith` (`onErrorResumeNext`) |
| 18 | **Resubscription** | When should the source run again? | `retry`, `retryWhen`, `repeat`, `repeatWhen` |
| 19 | **Recursion** | Can a result generate the next request? | `expand` |
| 20 | **Observation** | What can we inspect during delivery or teardown? | `tap`, `finalize` |
| 21 | **Notification Protocol** | How do signals become values and turn back into signals? | `materialize`, `dematerialize` |

## Practice without the answer key

Download the [offline practice cards](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/09/Theme-Cards.html) and open the file in a browser. The cards work without a network connection. They reveal prepared predictions. The [separate checks](../labs/09/themes.test.mjs) exercise the actual operators.

- **Right and left arrows** reveal or hide one level. The fifth reveal shows the operator and the result.
- **Down and up arrows** change cases. Use **Choose a theme** for a particular exercise. After selecting one, move focus out of the menu to resume the keyboard shortcuts.
- **R** hides the answers for the current case. Append `#14` to the local file address to begin with Timing.

**Round 1 · Selection or boundaries?** Start with case 4. Read 2, 5, 3. First keep all readings under 4. Now keep readings only while they stay under 4. Ask whether 3 gets through. The first reader sees 2 and 3. The second closes at 5 and sees only 2.

**Round 2 · Timing or scheduling?** Compare cases 14 and 15. A quiet period can replace a pending value. Scheduling the delivery of every notification keeps both values. Have learners identify what supplies time and which rule chooses what to emit.

**Round 3 · Sharing.** Use case 16. A second screen connects while the first is watching a sensor. Its latest value is 7. Give the second screen the latest value immediately and keep just one upstream connection. Which parameters say how much to remember and when to disconnect?

**Reveal** · `shareReplay({ bufferSize: 1, refCount: true })` retains one value. When both readers leave an active, unfinished source, its connection closes. Ask what a late reader would see if the live reading had been shared without replay.

## Check the predictions

Use Node.js 22 or later. From the course repository root, run

```bash
cd labs/09
npm ci --ignore-scripts
npm test
```

The checks follow the 21 cards in order. A virtual clock makes connection times, errors and early departures observable without a real sensor or search server. The [four-policy demonstration in Lesson 4](04-first-principles.md#a-three-level-teaching-model) provides the longer comparison.

## Essential Statements

> Teach the theme first, the strategy second and the operator last.

> An operator is a concrete expression of a more general computational idea.

> Learning RxJS becomes easier when we discover the small number of fundamental ideas behind its large vocabulary of operators.

**Closing question** · The station now needs a report after every third reading. Which decision changes? Invite the viewer to describe how to form a Batch before showing `bufferCount(3)`. Then ask what happens to a partial Batch on normal completion.

[Course index](../README.md) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6494a5a65b271b0fe4df7601c8b36eaaa5ad8231/chapters/operator-themes.md) · [Series credits](../credits.md)
