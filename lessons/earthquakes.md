# Earthquakes · Can a lookup finish before we connect?

[Course outline](../course-outline.md#level-2--reactive-programming) · [The two Scala repositories](#two-scala-repositories) · [Open the Earthquakes Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/) · [Download the worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/earthquakes/Earthquakes-Lab.html) · [Assignment](#assignment-for-a-third-report) · [Book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c30777970a43089aaf6d8325fe1a00767cdd02d5/chapters/04-first-principles.md#can-b-finish-before-we-connect-to-it)

**Opening shot** · Show two reports with coordinates. A arrives at 0 ms. B arrives at 100 ms. The first country lookup takes 300 ms and the second takes 50 ms. The display must show A before B.

> At 150 ms, the display is still empty. Has anyone already found B’s country?

Give the audience time to answer **yes**, **no** or **we need more information**. Ask what they would measure. Keep the code and the timing table hidden.

## Lectures, Worksheets and Assignments

This is our teaching model for the [eight-part course](../course-outline.md). It draws on the structure of the Scala material. Each stage gives the learner a different job.

| Stage | Learner’s task | What the learner produces here |
| --- | --- | --- |
| **Lectures** · Intuition | Explain how a sequence of reports can use one country lookup per report. | A prediction about B and a reason for it. |
| **Worksheets** · Specification | Hold the reports fixed. Change one rule at a time. Name the observations that distinguish the rules. | A table with separate times for starting, connecting, finishing and showing. |
| **Assignments** · Verification | Apply the rule to a new situation. Write down the expected trace before running the implementation. | Predictions and checks for a third report, including the order of answers at equal times. |

**Recording plan** · Allow about three minutes for the lecture and five for the worksheet. Leave the assignment for independent work. Open the [browser lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/) or save [Earthquakes-Lab.html](../labs/earthquakes/Earthquakes-Lab.html) for offline use. Both contain the same eight measured RxJS 7.8.2 traces. The [TypeScript lab](../labs/earthquakes/scenario.mts) regenerates the observations.

## Lecture · One report and a sequence of reports

A report has a latitude and a longitude. Given one pair of coordinates, a lookup can eventually succeed with a country or fail. Given a sequence of reports, we may have several lookups in progress. Each lookup supplies one **Branch**. How should we combine their answers?

Follow the [Scala example](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/EarthQuakes.scala#L26-L45) from the inside out.

1. [Usgs](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/usgs/Usgs.scala#L13-L30) requests a collection once. It turns that single response into a sequence of individual reports. A list inside one response and a sequence of reports are two useful ways to view the same data.
2. [ReverseGeocode](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/geocode/Geocode.scala#L20-L39) starts a request for a report’s coordinates and returns a `Future`. The work can already be underway when another part of the program receives the Future.
3. [ToObservable](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/ToObservable.scala#L10-L26) uses an `AsyncSubject` to retain the successful result on completion or forward a failure. A late subscriber can still receive the finished answer.
4. [withCountry](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/EarthQuakes.scala#L26-L41) takes a **flattening function as an argument**. Its callers choose whether to merge or concatenate the Branches. Changing the combining rule leaves the country lookup intact.

**Pause here.** Odersky asks us to treat handlers as first-class values. In this example we can also pass the rule for combining whole sequences. Compare [the original lecture discussion](CF-30-odersky.md#composable-event-abstractions) with [Parts 4 and 5](../course-outline.md#level-2--reactive-programming).

The Scala [nested interval example](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/Nested.scala#L37-L54) makes a useful contrast. Each interval begins ticking when its Branch gets a subscriber. A country request can start earlier. In both examples concatenation connects to the next Branch after the preceding one completes.

## Worksheet · Four observations

Our two reports, locations and durations are fictional. A virtual scheduler supplies the clock. No external data or web service is needed. Each experiment has a fresh source and one reader. A job that starts belongs to the simulated service. Its answer remains available through one `AsyncSubject` for that job.

### Eight browser experiments

Choose any experiment below. Predict when B will be ready, then press **Reveal**. Follow **Next experiment** to change just one choice at a time. The first four keep the reader connected. The next four repeat those settings in reverse order with the reader closing at 120 ms.

| Start each lookup | Connect with | Stay connected | Close at 120 ms |
| --- | --- | --- | --- |
| On report arrival | `concatAll` | [Experiment 1](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-concat) | [Experiment 8](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-concat-close) |
| On Branch connection | `concatAll` | [Experiment 2](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-concat) | [Experiment 7](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-concat-close) |
| On Branch connection | `mergeAll` | [Experiment 3](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-merge) | [Experiment 6](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#connection-merge-close) |
| On report arrival | `mergeAll` | [Experiment 4](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-merge) | [Experiment 5](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/#arrival-merge-close) |

### What to record

| Observation | What to record |
| --- | --- |
| Start | The service begins work. |
| Connect | The flattening operator subscribes to the Branch. |
| Ready | The service finishes and stores the answer. |
| Shown | The reader receives the report and country together. |

**Comparison 1** · Select **On report arrival** and **concatAll**. Leave **Close at 120 ms** unchecked. Write down B’s four times. Press **Reveal**. Compare the work line with the connection line.

**Comparison 2** · Choose **Predict again**. Change only the start rule to **On Branch connection**. A and B must still appear in that order. Which column for B stays the same?

**Comparison 3** · Change only the flattening operator to **mergeAll**. Compare both start rules. If the results agree, explain why this particular input hides the difference.

<details>
<summary>Reveal the four completed runs</summary>

| Start rule | Flatten | B starts | B connects | B ready | Shown in order |
| --- | --- | ---: | ---: | ---: | --- |
| On arrival | `concatAll` | 100 ms | 300 ms | 150 ms | A then B at 300 ms |
| On connection | `concatAll` | 300 ms | 300 ms | 350 ms | A at 300 ms, B at 350 ms |
| On arrival | `mergeAll` | 100 ms | 100 ms | 150 ms | B at 150 ms, A at 300 ms |
| On connection | `mergeAll` | 100 ms | 100 ms | 150 ms | B at 150 ms, A at 300 ms |

With concatenation, B connects at 300 ms in both runs. In the first it has already finished. In the second it has yet to do 50 ms of work. With merging, B can connect as soon as the report arrives, so both rules start work at 100 ms.

</details>

**Comparison 4** · Select **Close at 120 ms**. Try all four combinations. Write two lists, one for jobs that finish and one for answers that reach the reader.

<details>
<summary>Reveal the four early closes</summary>

The reader sees no answers and receives no completion notification. With `mergeAll`, both jobs have started. With `concatAll` and starts on arrival, B has started even though the reader never connects to B. All three runs still finish both jobs. With `concatAll` and starts on connection, only A starts and finishes. B stays unstarted.

Closing a subscription releases the reader. The simulated jobs have no abort mechanism. An adapter that owns a cancellable request can arrange to stop it on teardown. `defer` controls when a factory runs. By itself it cannot abort a job that has already started.

</details>

### Read the code after the predictions

Open [the reusable workflow](../labs/earthquakes/earthquakes.mts). The function `lookup` translates one report into a source of country names. The parameter `flatten` combines a sequence of Branches. The report stays paired with its country even when B arrives first.

```ts
export const withCountry = (reports$: Observable<Report>, lookup: Lookup, flatten: Flatten) =>
  reports$.pipe(
    map(report => lookup(report).pipe(
      map(country => ({ report, country }))
    )),
    flatten
  )
```

Now open [the scenario](../labs/earthquakes/scenario.mts). Point to the two decisions separately.

```ts
const reply$ = start === 'arrival' ? launch(report) : defer(() => launch(report))

const flatten: Flatten = policy === 'merge' ? mergeAll() : concatAll()
```

Both runs create a Branch when the report arrives. In the first, calling `launch` also starts work. In the second, subscribing invokes the factory. Replacing `map(launch), concatAll()` with `concatMap(launch)` also changes when `launch` is called. [Lesson 4](04-first-principles.md#level-2--reactive-experiments) uses on-demand lookups, so its queue defers the start.

## Assignment for a third report

> The display must show A, B and C in that order. C arrives at 130 ms. Its lookup takes 60 ms. The service can charge us for every job that starts, even after the reader leaves.

1. Keep `concatAll`. Predict C’s start, connection, ready and shown times under each start rule.
2. Choose a start rule that permits at most one active lookup in an uninterrupted run. Explain why an ordered display alone gives insufficient evidence.
3. Write expected lists of job starts and displayed answers for both policies. Check the sequence within a millisecond as well as the times. Then run the assignment below.

<details>
<summary>Instructor key and independent checks</summary>

On arrival, C starts at 130 ms and finishes at 190 ms. A finishes at 300 ms. The reader sees A, B and C in order at 300 ms. Both later results were waiting. All three jobs overlap from 130 to 150 ms.

On connection, C connects and starts at 350 ms and finishes at 410 ms. The display shows A at 300 ms, B at 350 ms and C at 410 ms. With one result followed immediately by completion per job, the second rule keeps only one job active. The [assignment tests](../labs/earthquakes/earthquakes.test.mts) specify the expected traces independently of the scheduler.

**Extension** · Close at 120 ms with `replay('arrival', 'concat', 120, true)`. Does C ever enter the workflow? Only A and B have arrived when the input subscription closes. Try the same change with `'connection'`. Only A has started.

</details>

### Run the lab

Use Node.js 22 or later. Start at the course repository root.

```bash
cd labs/earthquakes
npm ci --ignore-scripts
npm run demo
npm run demo -- --assignment
npm test
```

The [demo](../labs/earthquakes/demo.mts) prints measured times. The [checks](../labs/earthquakes/earthquakes.test.mts) verify the report identities, connection times, output order, early closure and third report. After changing the inputs, use `npm run sync:lab` to refresh the [offline worksheet](../labs/earthquakes/Earthquakes-Lab.html) and rerun the checks.

## Two Scala repositories

The [lecture playlist](https://www.youtube.com/playlist?list=PLMhMDErmC1TdBMxd3KnRfYiBV2ELvLyxN) accompanies *Principles of Reactive Programming*, taught by Martin Odersky, Erik Meijer and Roland Kuhn. [Odersky’s announcement](https://www.scala-lang.org/blog/2013/08/27/coursera-announcements.html) describes their collaboration. The two repositories answer different questions.

### How did the course progress?

[vasnake/Principles-of-Reactive-Programming](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/README.md) collects the seven-week syllabus, [47 Scala worksheets](https://github.com/vasnake/Principles-of-Reactive-Programming/tree/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala) and six assignment projects. Some files are exercises with `???` placeholders. Use the instructions, types and tests to reconstruct the intended behavior. The right-hand column below gives our RxJS teaching choices.

| Week | Scala material | Original assignment | Question for RxJS Deep Dive |
| --- | --- | --- | --- |
| 1 | [Functions, collections and monads](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws06Monads.sc) | [QuickCheck / ScalaCheck](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w1/week1.quickcheck-instructions.pdf) | Which property should hold for every input? |
| 2 | [State, events and FRP](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws2.8FRP.sc) | [Calculator](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w2/week2.calculator-instructions.pdf) | Who remembers the last count when a second view connects? |
| 3 | [Latency and Futures](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws3.4Latency2.sc#L31-L46) | [NodeScala](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w3/week3.nodescala-instructions.pdf) | How does one request report success or failure? |
| 4 | [Iterables to Observables](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.3Iterables2Observables2.sc#L42-L89) | [Wikipedia Suggestions](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w4/week4.suggestions-instructions.pdf) | Is one list of suggestions one answer or many emissions? |
| 5 | [Actor model](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws5.2ActorModel.sc) | [Actor Binary Tree](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w5/week5.actorbintree-instructions.pdf) | Can we check the replies against a simple reference model? |
| 6 | [Failure handling and supervision](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws6.1ActorsFailureHandling.sc#L54-L69) | [Replicated Key-Value Store](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w6/week6.kvstore-instructions.pdf) | Who takes responsibility for a missing position? |
| 7 | [Distribution and responsiveness](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws7.6Responsiveness.sc#L4-L28) | No seventh assignment listed | What happens when many readers [retry together](CF-30-odersky.md#the-100-reader-experiment)? |

**Look more closely at Week 4.** Start with the [pull model](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.2Iterables2Observables.sc#L51-L74) and its [push counterpart](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.3Iterables2Observables2.sc#L42-L89). Move from [timed values](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.4ObservablesExample.sc#L20-L34) to [combining Branches](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.5RXOperators.sc#L103-L114). Then ask who can close a [subscription](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.6Subscriptions.sc#L24-L46), what a [late reader receives](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.7ObservablesSubjects.sc#L65-L87) and what can follow a [terminal notification](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.9ObservableContract.sc#L62-L65).

The [Wikipedia API exercise](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w4/suggestions/src/main/scala/suggestions/gui/WikipediaApi.scala#L18-L32) returns a Future containing a list. Its [adapter](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w4/suggestions/src/main/scala/suggestions/observablex/ObservableEx.scala#L14-L22) can emit the whole list as **one value**. Successive search terms create successive lookup opportunities. The [ordered recovery exercise](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/w4/suggestions/src/main/scala/suggestions/gui/WikipediaApi.scala#L61-L86) asks learners to retain order and continue after an individual failure. Compare that requirement with a search screen that accepts only the latest answer.

### What did the lecturer demonstrate?

[Erik Meijer](https://icfp23.sigplan.org/profile/erikmeijer) uses the handle [headinthebox](https://github.com/headinthebox). His [CourseraCodeSamplesReactiveProgramming repository](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/README.md) contains the examples for Futures, Promises and Rx. Follow the worked examples alongside the worksheets.

| Start with | Ask the learner | Follow the code |
| --- | --- | --- |
| The adventure game | What if an action fails? | [Represent failure with Try](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/adventure/safe/SafeAdventure.scala) |
| A network request | What if its answer takes time? | [Represent the eventual outcome with a Future](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/socket/safe/Socket.scala) |
| A clock | How do overlapping pairs of even ticks arise? | [Filter and group ticks](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/HelloObservables.scala#L13-L25) |
| Two report lookups | Can we change the order of delivery while keeping the same lookup? | [Pass a flattening function](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/EarthQuakes.scala#L26-L41) |
| Three nested intervals | Does a queued interval already tick? | [Check when the clock starts](https://github.com/headinthebox/CourseraCodeSamplesReactiveProgramming/blob/312ae41b44f6c4519b8bb1a048a88ee05149c7d0/src/test/scala/coursera/rx/Nested.scala#L37-L54) |

The Scala references describe historical code. The TypeScript experiment, its virtual times, cancellation model and third-report assignment are our own. The same timing question appears with station names in [Chapter 4 of the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c30777970a43089aaf6d8325fe1a00767cdd02d5/chapters/04-first-principles.md#can-b-finish-before-we-connect-to-it).

## Essential Statement

> **The flattening strategy determines when a Branch is connected. The source creation strategy determines when its underlying work begins.**

[Statement 226 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#branch-connection-and-the-start-of-work) · [Series credits](../credits.md)

**Hans Schenker, author · ChatGPT (OpenAI), AI co-author**
