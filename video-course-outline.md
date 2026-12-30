# RxJS Deep Dive · Video course outline

[Watch Our RxJS Journey](https://netxpert.ch/rxjs-deep-dive-course-gpt/) · [Run Module 01](#run-module-01) · [Run Module 02](#run-module-02) · [Run Module 03](#run-module-03) · [20-day workplan](video-workplan.md) · [Plan a session](#one-module-per-session) · [Captions and translations](#captions-and-translations) · [Course home](README.md)

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author  
**RxJS 7.8.2** · TypeScript · [Series credits](credits.md)

**20 modules · 60 videos · 60 code samples.** Aim for one module per session. Watch a short video, run its sample, then move to the next pair. Every third sample closes a module.

**Start here.** The snake is moving right. You press Up and then Left before it moves. Should it keep the first turn or the last? Carry your answer into the station finder, where the newest letter can change which reply belongs on screen.

**[Where to resume](video-workplan.md#where-to-resume)** · [01.1](https://netxpert.ch/rxjs-deep-dive-course-gpt/) is the published **Lesson 00**. Its eight chapters count as one video. The [production calendar](video-workplan.md#production-calendar) tracks which pairs are available. The descriptions below specify what each example should demonstrate. Use the linked lessons and labs to prepare it.

The video numbers give a viewing order. Existing lesson numbers, the [eight-part study path](course-outline.md) and the [five-chapter principles curriculum](lessons/principles.md) keep their original meanings.

## The five parts

| Part | Four modules | Question to carry forward |
| --- | --- | --- |
| **1 · RxJS History and Evolution** | [01 Two keys and a search](#module-01--two-keys-and-a-station-search) · [02 LINQ](#module-02--how-linq-made-queries-composable) · [03 Pull and push](#module-03--from-pull-to-push-at-microsoft) · [04 Early RxJS](#module-04--how-rx-reached-javascript) | Why did asynchronous programming need a common language? |
| **2 · Functional Programming (FP)** | [05 Functions](#module-05--functions-as-rules) · [06 Composition](#module-06--composition-and-algebra) · [07 State](#module-07--one-rule-for-a-display-and-a-receipt) · [08 Closing reports](#module-08--deriving-four-closing-reports) | How can we build a larger rule from small, testable functions? |
| **3 · Functional Reactive Programming (FRP)** | [09 Behaviors](#module-09--values-events-and-behaviors) · [10 Motion](#module-10--time-and-motion) · [11 The reactive engine](#module-11--the-reactive-engine-and-its-world) · [12 Pict and RxJS](#module-12--pictures-that-change-over-time) | How do we describe a value that changes over time? |
| **4 · RxJS** | [13 Lifetime](#module-13--description-connection-and-lifetime) · [14 Concurrency](#module-14--four-choices-when-work-overlaps) · [15 Search cancellation](#module-15--cancelling-a-search-on-the-right-edit) · [16 Sharing](#module-16--one-search-two-displays) | How do we choose when work starts, overlaps, stops and gets shared? |
| **5 · Our RxJS Endeavour** | [17 Vocabulary](#module-17--from-our-experiments-to-a-vocabulary) · [18 Construction Engine](#module-18--from-an-intention-to-a-verified-workflow) · [19 100 messages](#module-19--one-hundred-messages-in-the-right-order) · [20 100 readers](#module-20--one-hundred-readers-recover-together) | How far can we get from a request in everyday language to verified code? |

## Part 1 · RxJS History and Evolution

Begin with a problem in a search box. Then follow the ideas behind LINQ, Microsoft’s Reactive Extensions for .NET and their move to JavaScript. The historical examples use modern TypeScript translations throughout. [Chapter 1 and its historical sources](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/01-history-and-evolution.md) anchor this part.

### Module 01 · Two keys and a station search

A player presses twice. A traveller types one more letter. Which input should still count?

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **01.1** · [Our RxJS Journey](https://netxpert.ch/rxjs-deep-dive-course-gpt/) · Lesson 00 · Published | [Reserve a turn](labs/video-course/01/01-1-snake.mts) with `scan`. Start facing right and press Up and Left before the first tick. Press Left again before the second. | Only ticks move the snake. The moves are Up, then Left. |
| **01.2** · How did Berlin get back on the screen? | [Replay two successful lookups](labs/video-course/01/01-2-stations.mts) with a virtual clock. Wait for 100 ms of quiet with `debounceTime`, then let both lookups finish with `mergeMap`. | Bern arrives at 380 ms. Berlin arrives at 430 ms and replaces it. |
| **01.3** · Can the final screen hide a mistake? | [Compare each answer with the latest edit](labs/video-course/01/01-3-freshness.mts) using `withLatestFrom`. Give the old lookup a shorter delay. | Berlin is already stale at 300 ms. Bern at 380 ms hides the mistake. |

[Opening lesson](lessons/00-our-rxjs-journey.md) · [Historical investigation](lessons/01-history.md) · [Run the three samples](#run-module-01)

Use two separate runs. In each, Ber starts at 190 ms, Bern is typed at 230 ms and its lookup starts at 330 ms. Change only the duration of the Ber lookup, from 240 ms to 110 ms. [Module 15](#module-15--cancelling-a-search-on-the-right-edit) tests the fix.

### Module 02 · How LINQ made queries composable

The ticket clerk wants the first two useful searches. Does the limit apply to inputs or to matches?

**Ready offline** · [Run all three samples](#run-module-02) · [English captions, chapters and editable scenes](videos/02/README.md). Public playback is pending.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **02.1** · What did LINQ let us ask? | [Translate `Select` into `map(trim)`](labs/video-course/02/02-1-select.mts) for the cards `B`, ` Be `, `Ber`, `Bern`. | Four cards enter. Four leave. The spaces around Be disappear. |
| **02.2** · Which two count? | [Compare `take(2)` before and after `filter(useful)`](labs/video-course/02/02-2-order.mts). Require two characters after trimming. | Limiting first gives Be. Filtering first gives Be and Ber. |
| **02.3** · Who asks for the next card? | [Use `next()` on an iterator](labs/video-course/02/02-3-reads.mts). Then put a read counter before `filter(useful), take(2)` on the same trimmed inputs. | Both need three cards for two matches. Who initiates each delivery? |

[Lesson 2](lessons/02-linq.md) · [LINQ and RxJS in the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/02-linq.md)

### Module 03 · From pull to push at Microsoft

Follow Erik Meijer’s question about turning a collection query into a way of listening to events.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **03.1** · What changes when the producer takes the initiative? | [Compare a `for...of` loop with a subscription](labs/video-course/03/03-1-initiative.mts) over the same four cards. | The cards arrive in the same order. Both runs can finish synchronously. |
| **03.2** · What does an Observer hear? | [Record the notifications](labs/video-course/03/03-2-notifications.mts) from `of('A')` and from a source that sends A and fails. | Read the notifications as next then complete, or next then error. |
| **03.3** · One result or many over time? | [Let B finish before A](labs/video-course/03/03-3-results.mts). Compare `forkJoin([a$, b$])` with `merge(a$, b$)`. | One produces the pair `[A, B]` at closing. The other delivers B and then A. |

**Ready offline** · [Run all three samples](#run-module-03) · [English captions, chapters and editable scenes](videos/03/README.md). Public playback is pending.

[Lesson 3](lessons/03-rx-net.md) · [Task Parallel Library and Rx.NET](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/01-history-and-evolution.md#from-the-task-parallel-library-to-rxjs) · [Reactive Extensions for .NET](https://github.com/dotnet/reactive)

### Module 04 · How Rx reached JavaScript

Revisit Matthew Podwysocki’s early examples and translate their behavior into the pipeable style of RxJS 7.8.2.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **04.1** · How far did the mouse move? | Use `pairwise()` on horizontal positions 10, 16, 13 during a drag. End the drag on release. | Two displacements appear, +6 and −3. A later move belongs to no active drag. |
| **04.2** · Why does Dictionary Suggest wait? | Replay B, Be, Ber and Bern at 0, 40, 90 and 230 ms. Compare `debounceTime(100)` and default `throttleTime(100)` through 500 ms. | The quiet rule gives Ber at 190 and Bern at 330. The leading rule gives B at 0 and Bern at 230. |
| **04.3** · What survived the move to pipe? | Rewrite a method chain as `edits$.pipe(map(trim), filter(useful))`. Apply the same operators to a recorded log and live edits. | The same four edits select Be, Ber and Bern in order. Connection times still matter. |

[Original mouse example](https://weblogs.asp.net/podwysocki/introduction-to-the-reactive-extensions-to-javascript/) · [Versions and examples](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/01-history-and-evolution.md#reading-examples-across-generations) · [Translate the timing rule](lessons/03-rx-net.md#translate-a-timing-rule)

[Back to the five parts](#the-five-parts)

## Part 2 · Functional Programming (FP)

Write each business rule as a function you can test with ordinary values. Then give that function to an operator. Introduce `reduce` before deriving the familiar closing reports.

### Module 05 · Functions as rules

An empty basket can hold two apples. Separate the Add event from the rule that calculates the next count.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **05.1** · Can a click leave the count unchanged? | Define `add = (n: number) => Math.min(2, n + 1)` and apply it three times from zero. | The three answers are 1, 2, 2. All three events were handled. |
| **05.2** · Can we pass the rule around? | Give a function accepting `update` the rules `add` and `remove`. Run Add, Add, Remove. | The result is 1. The caller decides which rule to pass. |
| **05.3** · How do we change the capacity? | Make `addTo(limit)` return a function of the current count. Repeat the three Add clicks from 05.1. | Capacity 2 finishes at 2. Capacity 4 finishes at 3. |

[Functions and state](course-outline.md#1-pass-a-rule-to-another-function) · [Counter experiment](labs/CF-30/CF-30.counter.mts)

**From Module 05 to 06** · [Higher-Order Functions and Combinators](lessons/higher-order-functions-and-combinators.md) follows a predicate into a station display. Pause at 230 ms and predict who can still receive French.

### Module 06 · Composition and algebra

Read a workflow from left to right. Find a change that preserves the answer and another that breaks it.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **06.1** · What does an identity function preserve? | Compare `from([1, 2])` with the same sequence passed through `map(x => x)`. | Both observations are 1 then 2, followed by completion. |
| **06.2** · When can two maps become one? | Compare `map(double), map(increment)` with `map(x => increment(double(x)))` using pure, value-only functions. | Inputs 1 and 2 give 3 and 5 on both paths. |
| **06.3** · When does changing the order matter? | Reverse those same two functions. Then write a test that distinguishes the two orders. | Incrementing before doubling gives 4 and 6. One counterexample settles the question. |

[Identity and composition](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/main/chapters/ALG-01.md) · [Transformation worksheet](lessons/principles.md#2-transformation) · [Two levels of composition](lessons/rxjs-as-a-dsl.md#specification--two-levels-of-composition)

**Companion worksheet** · [10 Rules for Functional Reactive Programming](lessons/06-functional-reactive-programming.md) connects composition to state. Before Module 07, [play three rounds of FizzBuzz twice](labs/fizz-buzz/README.md) and check whether the first result can change.

### Module 07 · One rule for a display and a receipt

The packing station receives crates of two and three apples. Decide when the total should become visible.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **07.1** · What does a fold remember? | Calculate `[2, 3].reduce(sum, 0)` by hand, then repeat with an empty list. | The totals are 5 and 0. The seed supplies the opening state. |
| **07.2** · When may the printer issue a receipt? | Run `crates$.pipe(reduce(sum, 0))`. Delay normal completion after the second crate. | The printer stays silent until closing, then prints 5. |
| **07.3** · What does the live display show? | Reuse `sum` in `scan(sum, 0), startWith(0)`. Compare the last reading with the receipt. | The display shows 0, 2, 5. The opening 0 comes from `startWith`. |

[State worksheet](lessons/principles.md#1-state) · [Seeded reduction law](https://github.com/hansschenker/rxjs-algebra-of-programming/blob/main/chapters/ALG-10.md#4-the-seeded-reduction-law)

### Module 08 · Deriving four closing reports

A clerk asks for the number of readings, their extremes and the original list. Decide what each report needs to remember.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **08.1** · Can a total count arrivals? | Use `reduce(n => n + 1, 0)` and compare it with `count()` for 4, 2, 7. | Three readings give 3. An empty run gives 0. |
| **08.2** · What is the minimum of an empty day? | Compare unseeded numeric reductions with `min()` and `max()` on both runs. | The extremes are 2 and 7. On the empty run both close without a value. |
| **08.3** · How much must a list remember? | Accumulate a fresh array from `[]` and compare it with `toArray()` on the same small input. | Both return `[4, 2, 7]`. An empty run yields `[]`. A growing list retains every item. |

[The 21 teaching themes](lessons/09-theme-based-teaching.md#21-main-themes) · [Tests of the four derivations](labs/CF-30/principles.test.mts)

[Back to the five parts](#the-five-parts)

## Part 3 · Functional Reactive Programming (FRP)

Follow a ball, a train and a game. State which events can change each value and when a viewer can observe it. Our RxJS experiments use discrete observations and explicit clocks. Some FRP models also describe values at every instant.

### Module 09 · Values, events and behaviors

Move a pointer to A, click once, then move it to B. Where is the selected ball when nothing else happens?

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **09.1** · What happened and what is true now? | Record `move A`, `click`, `move B`. Use `filter(isClick)` to count selections separately from movements. | There are two pointer moves and one selection. |
| **09.2** · Which position did the click select? | Let `clicks$.pipe(withLatestFrom(pointer$))` sample the latest position on each click. | The click selects A. Moving to B alone produces no new selection. |
| **09.3** · What remains between events? | Use `startWith('Home')` and `shareReplay({ bufferSize: 1, refCount: true })` on the selected positions. Keep the first view connected. | A late view receives A immediately. Explain how a held value models this behavior at observation times. |

[CF-21 · Values, events and behaviors](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-21.md) · [FRP experiments](https://github.com/hansschenker/rxjs-cf/blob/main/examples/CF-21.test.mts)

### Module 10 · Time and motion

Change a train’s target while it is moving. Identify the state needed to avoid a jump.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **10.1** · How far does a train travel between readings? | For constant speed, add `speed * elapsedSeconds` with `scan`. Compare a one-second step with two half-steps at 4 m/s. | Both runs advance 4 m. Counting frames alone gives no such guarantee. |
| **10.2** · Where should the new journey begin? | Redirect two trains from 40 toward 20. Give one the previous target 100 and the other the last displayed position. | One jumps to 100. The other starts at 40. |
| **10.3** · Does a second display change the journey? | In the Coast experiment, connect a second view to the shared position. Compare its first reading with a fresh calculation at that instant. | At 750 ms the view replays 0.5 m recorded at 500 ms. A fresh observation would give 1 m. |

[CF-25](lessons/CF-25.md) · [Redirect](https://netxpert.ch/rxjs-deep-dive-course-gpt/motion/#redirect) · [Coast](https://netxpert.ch/rxjs-deep-dive-course-gpt/motion/#coast) · [Monitor](https://netxpert.ch/rxjs-deep-dive-course-gpt/motion/#monitor)

### Module 11 · The reactive engine and its world

Replay the same game with a keyboard and with a recorded sequence. Keep its rules in one place.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **11.1** · Which events enter the game? | Translate key presses and clock ticks into typed actions and combine them with `merge(keys$, ticks$)`. | The recording contains two choices before the first tick. Neither choice moves the snake. |
| **11.2** · Who remembers the next turn? | Build the model with `scan(update, initialModel)` and `startWith(initialModel)`. Add an illegal Left before a legal Up while facing right. | The illegal reversal leaves the slot free. Up can still be reserved. |
| **11.3** · Can two views watch one game? | Apply `shareReplay({ bufferSize: 1, refCount: true })` to the model, then project a board and a move counter. | One tick produces one move in the shared model. Closing the board leaves the counter connected. |

[CF-22 · The engine and its world](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-22.md) · [Original turn rule](labs/video-course/01/01-1-snake.mts)

### Module 12 · Pictures that change over time

Use two small languages together. Pict composes pictures. RxJS composes the changing inputs that select each picture.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **12.1** · Will the sea urchin fit? | Apply `surround(occupant, 20)` to a 196 × 196 occupant. Recompute both dimensions when the occupant changes. | Twenty units on each side require a 236 × 236 tank. |
| **12.2** · Can one frame tell us the speed? | Use `map(frameAt)` on animation times 0.5 s and 1 s. Compare the two fish in Reversal. | At 1 s both face left. At 0.5 s only the orange fish points down. |
| **12.3** · What changes at half speed? | Use `map(seconds => seconds * speed)` before selecting the frame. Play at 1× and 0.5×. | The same one-second picture appears after one or two seconds of wall time. |

[Pict and RxJS](lessons/pict-and-rxjs.md) · [Replacement](https://netxpert.ch/rxjs-animations/#replacement) · [Reversal](https://netxpert.ch/rxjs-animations/#reversal) · [Five experiments](lessons/pict-and-rxjs.md#worksheet--five-experiments)

[Back to the five parts](#the-five-parts)

## Part 4 · RxJS

Read RxJS as a language for composing reactive computations. Start from a decision someone can observe. Identify the source, the operator policy and the owner of the connection. Track subscription times alongside values.

### Module 13 · Description, connection and lifetime

Follow one connection from its first read until completion, failure or cancellation. Count the work as well as the output.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **13.1** · When does a description start doing work? | Wrap a source factory with `defer`. Build a pipeline and connect two private readers. Log each call to the factory. | Building the description makes zero calls. Two connections make two calls. |
| **13.2** · Who supplies the clock? | Compare `subscribeOn(clock, 10)` with `observeOn(clock, 10)` using a virtual clock. Record when the source starts and when its first value arrives. | For a synchronous source the first run starts at 10 ms, the second at 0 ms. Both deliver at 10 ms. |
| **13.3** · Where should Finish go? | Send 2 and 3 before a Finish signal. Compare `takeUntil(finish$), reduce(sum, 0)` with the reverse order. Log teardown with `finalize`. | The first prints 5. The second completes without a total. A manual disconnect sends no terminal notification. |

[Apple Conveyor and reader lifetime](lessons/what-happens-next.md) · [Lifecycle worksheet](lessons/principles.md#5-lifecycle) · [CF-16 · Communication protocol](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-16.md)

### Module 14 · Four choices when work overlaps

A starts at 0 ms and needs 300 ms. B arrives at 100 ms and needs 50 ms. Each job has its own sequence, which we call a Branch. Start the job when its Branch connects unless the experiment says otherwise.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **14.1** · Should the second job wait? | Compare `mergeMap(load)` with `concatMap(load)` for two photos and two ordered saves. | Overlap gives B at 150 then A at 300. Queueing gives A at 300 then B at 350. |
| **14.2** · Should the new input replace the old one? | Compare `switchMap(search)` with `exhaustMap(submit)` on the same arrival trace. | Search delivers only B. The busy submit button ignores B and delivers A. |
| **14.3** · Can a lookup finish before we connect? | In the Earthquakes Lab, use `concatAll()` twice. Start jobs on arrival, then on Branch connection. Close the reader at 120 ms in a second run. | If the service starts B on arrival, it is ready at 150 ms. With on-demand start and early closure, B never starts. |

[Four timelines](figures/flattening-policies.svg) · [Earthquakes worksheet](lessons/earthquakes.md) · [Run the lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/) · [Queue or pace](lessons/CF-26.md)

### Module 15 · Cancelling a search on the right edit

Return to the traveller. At 230 ms the text changes to Bern. The next search cannot start until 330 ms. Who owns the gap?

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **15.1** · Why can the old answer still get through? | Run `debounceTime(100), switchMap(lookup)` with the old reply due at 300 ms. Keep the edit source open through both waits. | Ber still has a listener at 300 ms. The later switch happens at 330 ms. |
| **15.2** · Can we cancel now and start later? | Give each edit its own wait using `switchMap(q => timer(100).pipe(switchMap(() => lookup(q))))`. | The new edit closes the previous Branch at 230 ms. Only Bern reaches the screen at 380 ms. |
| **15.3** · How do we prove when listening stopped? | Use `TestScheduler` and `expectSubscriptions` for the two versions. Repeat with the slower reply due at 430 ms. | Both can show only Bern on the slow run. Their Ber connections still close at different times. Server work depends on the adapter. |

[Lesson 4](lessons/04-first-principles.md) · [Station workflow](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/src/station-search.ts) · [Original reply log](labs/video-course/01/01-2-stations.mts)

### Module 16 · One search, two displays

Follow a list and its count through three pages. Use Line, Branch, Loop, Split and Join to explain the work.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **16.1** · Where does the next address come from? | Use `expand(page => page.next ? load(page.next) : EMPTY)` to follow pages AB, CD and E. Accumulate their items with `scan`. | The list grows to 2, 4, 5. The third page has no next address, so there is no fourth request. |
| **16.2** · Three requests or six? | Compare two private runs with one shared accumulated list using `shareReplay({ bufferSize: 1, refCount: true })`. Attach the badge after page two. | Private runs request six pages. Sharing requests three and the late badge immediately reads 4. |
| **16.3** · Who keeps the last page alive? | Join Search and Refresh as triggers. Start a fresh run and close the list while the badge remains. Repeat with both views closed before the last reply. | One listener keeps the active run alive. Closing the last listener tears down the pending on-demand work. |

[Pagination and topology](lessons/04-first-principles.md#a-two-level-teaching-model) · [Replay figure](figures/pagination-replay.svg) · [CF-24](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-24.md)

[Back to the five parts](#the-five-parts)

## Part 5 · Our RxJS Endeavour

Return to our [work together since late 2023](https://github.com/hansschenker/rxjs-cse#why-this-project-exists). Follow the ideas from human-readable explanations to machine-readable knowledge, then try a construction prototype and two larger tests.

### Module 17 · From our experiments to a vocabulary

How did a question about Snake grow into a vocabulary for choosing operators? Start from a trace, then connect a teaching card to its machine-readable record.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **17.1** · What do we need to observe? | Use `tap` and `finalize` on `take(2)` over three edits. Record values, completion and the last source read. | The observer gets two edits. A cooperative synchronous source stops before the third. |
| **17.2** · What changes when one word changes? | Compare `take(2)` with `takeLast(2)` for Be, Ber, Bern. Delay completion. | The first pair arrives early. The last pair needs completion. Describe that distinction before naming it. |
| **17.3** · Which parameter changes the behavior? | Compare `bufferCount(3)` and `bufferCount(3, 2)` on 1 through 5. Find the matching human card and machine record. | The second setting opens Batches at 1, 3 and 5. Normal completion releases the partial final Batch `[5]`. |

[Our collaboration](https://github.com/hansschenker/rxjs-cse#why-this-project-exists) · [Conceptual Foundations](https://github.com/hansschenker/rxjs-cf) · [Teaching cards](https://github.com/hansschenker/rxjs-rku/blob/main/cards/bufferCount.md) · [Machine records](https://github.com/hansschenker/rxjs-rag/blob/main/knowledge/rkus.json) · [Naming tool](https://netxpert.ch/rxjs-operator-renaming/) · [Vocabulary](https://netxpert.ch/rxjs-vocabulary/)

### Module 18 · From an intention to a verified workflow

Take a small request through the RxJS Construction Engine study. Separate what the person wants, how we construct it and how we check it.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **18.1** · What did the person mean by first five? | Turn “double the numbers and give me the first five” into executable Given–When–Then tests for eight, three and zero inputs. | The examples specify five, three and zero outputs. Decide whether reading a sixth input is allowed. |
| **18.2** · Which workflow expresses that rule? | Trace the bounded DoubleNumbers example from structured input to `from(numbers).pipe(map(double), take(5))`. | Before connection the input has not been read. Connecting to 1 through 8 delivers 2, 4, 6, 8, 10. |
| **18.3** · Could a wrong workflow pass our test? | Compare the candidate with an eager version that doubles all eight numbers before slicing. Count source reads and calls to `double` independently. | Both give five answers. Only the incremental version stops after five reads and five calls. |

[Write the clerk’s and auditor’s scenarios](lessons/rxjs-as-a-dsl.md#from-rxjs-to-the-language-of-a-business) · [Construction Engine goal](https://github.com/hansschenker/rxjs-cse/blob/main/GOAL.md) · [SO-07 bounded prototype](https://github.com/hansschenker/rxjs-so/blob/main/docs/SO-07.md#5-doublenumbers-vertical-slice) · [Verification demo](https://github.com/hansschenker/rxjs-so/blob/main/scripts/demo-construction.mjs)

The prototype uses a fixed example with independent checks. Constructing a workflow from an unrestricted request remains a research goal. The next module tests a hand-written reference implementation.

### Module 19 · One hundred messages in the right order

Ayşe reads “Take the second one” before either train option has arrived. Decide which messages to show while her phone catches up.

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **19.1** · Does showing every message once guarantee order? | Run `replay('arrival')` and inspect the first occurrence of each direct message. Compare it with the rule `distinct(message => message.id)`. | The direct chat can show D43 before D41 and D42. Removing duplicates leaves the gap. |
| **19.2** · Can one conversation wait while another moves? | Run `replay('ordered')`. Use `scan` to keep a separate next position and waiting set for each conversation. | G1 appears at 51 ms. D42 releases the waiting D43 at 53 ms. A second D43 adds nothing. |
| **19.3** · What survives a reconnect? | Compare `replay('unhandled')` with `replay('recovery')`. Restrict retry to the history Branch while the live channel continues. | In recovery, G2 is visible at 72 ms. The retry starts at 77 ms and D43 becomes readable at 81 ms. |

[Advanced Acceptance Test 01](lessons/AAT-01.md) · [100-message simulation](https://netxpert.ch/rxjs-whatsapp/) · [Reference workflow](labs/CF-30/CF-30.mts) · [Six runs](labs/CF-30/CF-30.demo.mts)

### Module 20 · One hundred readers recover together

Repeat the 100-message scenario for 100 independent inboxes. Each reader has one history retry. Can the group meet both a delivery deadline and a limit on demand?

| Video | Code sample after the video | What to check |
| --- | --- | --- |
| **20.1** · What happens if everyone retries together? | Run `summarize(runReaders(spread(1)))`. Observe the peak number of starts in any millisecond and the last delivery of D43. | All 100 retries start at 77 ms. Everyone gets D43 by 81 ms, but the peak exceeds 20. |
| **20.2** · Does a smaller peak guarantee timely delivery? | Change the number of equal groups to 2 and then 10. Keep the first wait at 25 ms and add 1 ms per group. | Two groups peak at 50. Ten groups peak at 10, but only 50 readers receive D43 by 85 ms. |
| **20.3** · Which policy keeps both promises? | Test 1, 2, 5 and 10 groups against independent limits. Check G2 for every reader as well. | Five groups alone meet both limits. Peak 20, last D43 at 85 ms, every G2 at 72 ms. |

[Final assignment](assignments/100-readers.md) · [Reader simulation](labs/CF-30/CF-30.readers.mts) · [Run the four schedules](labs/CF-30/CF-30.readers.demo.mts) · [Acceptance checks](labs/CF-30/principles.test.mts)

These are simulated client clocks with fixed service times. The exercise measures demand and delivery. Measuring how a server scales would require a service and a shared queue.

[Back to the five parts](#the-five-parts)

## Run Module 01

From the course checkout, use Node.js 22 or later and npm. The samples run locally on a virtual clock or on a recorded list of actions. They make no station or network requests.

```bash
cd labs/video-course
npm ci
npm test
npm run demo:01
```

[01.1 · Snake](labs/video-course/01/01-1-snake.mts) · [01.2 · Two station replies](labs/video-course/01/01-2-stations.mts) · [01.3 · Check freshness](labs/video-course/01/01-3-freshness.mts) · [Run the demonstration](labs/video-course/01/demo.mts) · [Check the predictions](labs/video-course/01/module.test.mts)

**Try one change.** In the keyboard recording, move the first tick between Up and Left. Does Left now have to be pressed a second time? For the station run, compare a trace of every reply with a screenshot of the final result.

## Run Module 02

Use Node.js 22 or later. From the course root, run the following commands.

```bash
cd labs/video-course
npm ci
npm test
npm run demo:02
```

[02.1 · Trim](labs/video-course/02/02-1-select.mts) · [02.2 · Move the limit](labs/video-course/02/02-2-order.mts) · [02.3 · Count reads](labs/video-course/02/02-3-reads.mts) · [12 tests](labs/video-course/02/module.test.mts) · [Rebuild the offline lab](videos/02/README.md)

**Try one change.** Require three characters after trimming. Limiting the inputs first now yields no matches. Filtering first yields Ber and Bern. Increase the minimum to four. Both readers inspect all four cards and find only Bern. The iterator then makes one last call to discover the end. That call returns no card.

## Run Module 03

Use Node.js 22 or later. From the course root, run the following commands.

```bash
cd labs/video-course
npm ci
npm test
npm run demo:03
```

[03.1 · Ask or receive](labs/video-course/03/03-1-initiative.mts) · [03.2 · Record the ending](labs/video-course/03/03-2-notifications.mts) · [03.3 · Wait for a pair](labs/video-course/03/03-3-results.mts) · [13 tests](labs/video-course/03/module.test.mts) · [Rebuild the offline lab](videos/03/README.md)

**Try one change.** B reports the platform at 10 ms. A reports the fare at 30 ms. Keep B open until 50 ms without sending another value. The display still updates twice. The ticket prints once, at 50 ms, because the platform could still change. Both experiments start their own jobs on the same virtual clock.

## One module per session

Keep the same rhythm across all five parts. The three videos follow **Intuition → Specification → Verification**. Each video ends with its own example for the learner to run.

| Pair | On screen | Immediately afterwards |
| --- | --- | --- |
| 1 · Intuition | Pause before the event that decides the outcome. Invite a prediction. | Run the smallest example that makes the decision visible. |
| 2 · Specification | Change one condition. Put the desired rule into everyday language. | Run the second example with the same observations and compare. |
| 3 · Verification | Ask which trace would prove the rule wrong. | Run a boundary case or counterexample. Check it against an expectation written first. |

Before marking a pair complete, run its TypeScript sample and test, compare the trace with the animation, then review the narration, spelling, caption timing and playback. Record which pairs are ready and link to the next unfinished one. A session ends with three checked pairs when production and review fit. Otherwise resume the same module at its first unfinished pair.

## Captions and translations

Use the [published MP4](videos/00/Our-RxJS-Journey.mp4), [English SRT](videos/00/Our-RxJS-Journey.en.srt) and [English WebVTT](videos/00/Our-RxJS-Journey.en.vtt) as the model. For future videos, keep the script, editable scene labels and animation source in the repository. [Store video files outside GitHub](video-workplan.md#browser-delivery) and link the player to the approved host. Keep one filename stem per video, for example `01-2-stations`. Deliver `.mp4`, `.en.srt` and `.en.vtt` together with the matching TypeScript sample.

| If you want to change… | What to edit |
| --- | --- |
| English captions | Edit `01-2-stations.en.srt` and regenerate the matching `.en.vtt` for browser playback. Compare each cue with the audio. |
| Caption language | Keep English. Translate a copy as `.de.srt`, produce `.de.vtt`, add the German track to the player and offer a language selector. Check line length and reading time. |
| A title, diagram label or word drawn into the picture | Edit the scene text and render the affected shots again. A caption file cannot change pixels. |
| Spoken words | Record or generate the revised narration. Replace the audio and recheck animation timing and captions. |
| A subtitle track embedded in the downloaded MP4 | Replace that track in the MP4 container. The separate SRT and WebVTT files do not update an existing download. |

The [current player](videos/00/index.html) offers English captions with an on/off control. The German filenames illustrate a future translation. The [Lesson 00 check](videos/check-journey.mjs) compares all 51 English cues and verifies the original MP4.

[Back to the five parts](#the-five-parts) · [Course home](README.md)
