# Martin Odersky and the Reactive Manifesto

[Eight-part course outline](../course-outline.md) · [CF-30](CF-30.md) · [Opening lecture](https://www.youtube.com/watch?v=fy_QYnoq9XQ) · [Chapter 18 companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acccc5d4a754cb98e5227812c4a87117b9b9a4cc/chapters/message-order.md#what-do-the-arrows-mean) · [Download the offline Retry Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Retry-Lab.html)

**Learning goal** · Take a rule you can explain for one button press, compose it with other reactions, then predict what happens when 100 readers follow the same rule.

**Recording plan** · About 10 minutes plus pauses. Open [Retry-Lab.html](../labs/CF-30/Retry-Lab.html) locally. Keep the comparison hidden and select **10**. Have [the original six runs](CF-30.md#six-runs) ready for anyone who wants to inspect a single reader.

## The opening prediction

> Ayşe’s phone tries to recover two missing texts. Her history read fails. She can still read the group chat while her phone waits 25 milliseconds to try again. Now put 99 other readers beside her. All their requests fail together. What will the history service see next?

**Screen** · Point to the single column at 77 ms. Invite a prediction about how the second chart will look if ten readers wait 25 ms, ten wait 26 ms and so on through 34 ms. Ask which reader has to wait the longest and which conversation keeps moving. Return to this prediction after the counter.

## What the arrows mean

At [2:40](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=160s), Odersky asks what a system reacts to. At [3:23](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=203s), he explains the arrows. Handling events helps a system cope with changing load and recover from failure. All three capabilities support timely responses to users.

**Screen** · Compare [the 2013 diagram, v1.1, page 2](https://www.reactivemanifesto.org/pdf/the-reactive-manifesto-1.1.pdf#page=2) with [the 2014 diagram, v2.0, page 2](https://www.reactivemanifesto.org/pdf/the-reactive-manifesto-2.0.pdf#page=2). Follow the arrows from the bottom up. They express relationships between properties. They do not specify the execution order of a pipeline.

| React to | Lecture and v1.1 | v2.0 | What to look for in the inbox |
| --- | --- | --- | --- |
| Events | Event-driven | Message Driven | The phone announces a reconnect. The inbox addresses a request to the history service. Can it handle live messages while waiting for a reply? |
| Load | Scalable | Elastic | More workers might serve more readers. What measures demand and automatically adds or releases workers? |
| Failures | Resilient | Resilient | A history read fails. Does the live feed stay connected? Who restores an unhealthy service? |
| Users | Responsive | Responsive | How long before Ayşe can read the group chat and understand the direct reply? |

Odersky distinguishes [scaling up and scaling out](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=272s), then turns to [isolation and supervision](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=336s). His warning at [6:33](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=393s) matters for our experiment. Even with these capabilities, an algorithm or a growing queue can keep a user waiting. The [Manifesto glossary](https://www.reactivemanifesto.org/glossary) explains how back-pressure communicates overload to the sender and how elasticity adjusts capacity.

## Composable event abstractions

**Screen** · At [6:59](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=419s), a button listener increments a variable. At [8:12](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=492s), Odersky points out how the result gets communicated through a change to that variable. Ask the class how another view could consume the count.

Use the following lines from the [lecture slide discussed at 9:08](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=548s). Reveal the first two lines together, then the four principles one at a time.

> Use fundamental constructions from functional programming ...
>
> ... to get composable event abstractions.
>
> Events are first class.
>
> Events are often represented as messages.
>
> Handlers of events are also first-class.
>
> Complex handlers can be composed from primitive ones.

**Our RxJS reading** · A press is an occurrence. A message such as `{ type: 'RetryPressed', chat: 'direct' }` can carry that fact to a recipient. We can pass the message to a function, hand the source of future presses to another function and return a new source. The counting rule is itself a value we can pass around. That is what *first class* lets us do here.

## From a button to a sequence of counts

> One view connects and shows zero. Press once. A second view connects. Press again. Close the first view. Press a third time. Can the second view announce the third press?

**Pause** · Have the audience write a row for each view. The second view wants only the milestone, so show its incoming counts separately from its visible announcement.

| Moment | First view | Counts reaching the second view | Announcement |
| --- | --- | --- | --- |
| First view connects | 0 | — | — |
| First press | 1 | — | — |
| Second view connects | 1 | 1 | — |
| Second press | 2 | 2 | — |
| First view closes, then third press | Closed | 3 | 3 |

**Show the code** · Open [the counter](../labs/CF-30/CF-30.counter.mts) and [the two-view check](../labs/CF-30/CF-30.readers.test.mts). The button supplies the timing. A single call to `countPresses` produces the source both views consume.

```ts
import { filter, fromEvent, scan, shareReplay, startWith, type Observable } from 'rxjs'

const increment = (count: number) => count + 1

const countPresses = (presses$: Observable<unknown>) =>
  presses$.pipe(
    scan(increment, 0),
    startWith(0),
    shareReplay({ bufferSize: 1, refCount: true })
  )

const button = document.querySelector('#retry')
if (!button) throw new Error('Add a button with id="retry" to the page')
const presses$ = fromEvent(button, 'click')
const count$ = countPresses(presses$)
const thirdPress$ = count$.pipe(filter(count => count === 3))
```

Connect the first view to `count$` and the milestone view to `thirdPress$`. The first connection starts the count. The second receives the latest count. While the source is still live, closing the last view removes the click listener and releases this count. A new connection starts at zero. Move the filter before the counter and it would receive the button events themselves. Its position decides what it can inspect.

## The three-level teaching model

The [course outline at 10:23](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=623s) and the [instructor handover at 10:56](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=656s) suggest this teaching progression. The level names and the RxJS questions are our interpretation.

| Level | Original course | Question for our class | Evidence |
| --- | --- | --- | --- |
| 1 · Functional Programming | Martin Odersky · functions, monads and state | How do we compose computations? | Pass the same increment rule to a counter of presses or incoming texts. |
| 2 · Reactive Programming | Erik Meijer · Futures and Observables | How do we compose reactions over time? | Count presses, share the latest count and let one view select a milestone. |
| 3 · Reactive Systems | Roland Kuhn · actors, supervisors and distribution | How do cooperating components keep serving people? | Isolate the history failure, then measure the demand from a hundred recovering clients. |

**Transition** · Ask for the next ticket reading, then ask to follow every passenger. The first request has one eventual outcome. The second gives us a sequence whose lifetime we must manage. [Parts 4 and 5](../course-outline.md#level-2--reactive-programming) turn the distinction between Futures and Observables into two tests with a ticket reader.

This model follows what we learn to compose. [Value, Means and Form](CF-30.md#value-means-and-form) asks what a system should achieve for its users and how it can achieve it. Use both questions when returning to the opening prediction.

## The 100-reader experiment

**Screen** · First reconstruct [one recovery](CF-30.md#5--retry-history). D43 says “Take the second one.” Until D41 and D42 supply the train options, D43 must wait. G2 is the second live group message. It can appear independently.

1. At **49 ms** the reader reconnects. The first history read fails at **52 ms**.
2. At **72 ms** G2 arrives over the live connection. No reader has retried yet.
3. The first retry starts at **77 ms**. Three milliseconds later it supplies D41, then D42 one millisecond after that. D42 releases D43.

**Change one assumption** · Give 100 independent copies of Ayşe’s inbox different delays. Each copy still runs the original 100-message scenario and makes exactly one retry. The clocks start together. Select **10** and press **Reveal comparison**. Try **2** and **5** afterward.

<details>
<summary>Reveal the four schedules and explain the cost</summary>

| Delay groups | Wait after failure | Retry starts | Peak starts in 1 ms | Last D43 | G2 for everyone |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | 25 ms | 77 ms | 100 | 81 ms | 72 ms |
| 2 | 25–26 ms | 77–78 ms | 50 | 82 ms | 72 ms |
| 5 | 25–29 ms | 77–81 ms | 20 | 85 ms | 72 ms |
| 10 | 25–34 ms | 77–86 ms | 10 | 90 ms | 72 ms |

The peak falls from **100 to 10 starts per millisecond**. The last direct reply takes **9 ms longer**. The number of retries stays at 100. Every reader sees G2 at 72 ms. Ask the audience which benefit came from isolating history and which came from distributing the start times.

</details>

**Show the code last** · In [the experiment](../labs/CF-30/CF-30.readers.mts), reader numbers start at zero. With ten groups, `25 + reader % 10` assigns delays from 25 through 34 ms. The [scenario](../labs/CF-30/CF-30.scenario.mts) supplies virtual time. Within each run Ayşe and Cem share one live source. Only Ayşe’s history Branch retries. Replacing her connection or closing the reader cancels the pending timer or the active read.

**Return to the two-way arrow between Elastic and Resilient.** A failed worker leaves less capacity available. A wave of retries can raise demand just then. The simulation holds service times fixed and has no shared server queue. We measured the demand clients would generate. To evaluate elasticity, vary incoming traffic and watch actual capacity, queue length and user-visible response times as workers join and leave.

## Run the checks

From the course repository with Node.js 22 or later, run the following in Bash.

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run demo:readers
npm test
```

The [original checks](../labs/CF-30/CF-30.test.mts) cover the six inbox runs. The [companion checks](../labs/CF-30/CF-30.readers.test.mts) cover composing finite Branches, the shared counter, one ticket outcome, repeated scans and all four schedules. The offline Retry Lab displays the measured results of those schedules. After changing the experiment, use `npm run sync:lab` to refresh the offline files and `npm test` to compare them with the TypeScript results.

**Closing prediction** · If the peak must stay at or below 20 starts per millisecond, which of these four schedules gives the earliest last D43? Verify your choice with the chart. What else would you need to know before choosing it for a real service?

**Final assignment** · [Choose a schedule for 100 readers](../assignments/100-readers.md). Keep that limit, add an 85 ms deadline and count how many people see D43 in time. The [five chapters](principles.md) supply a question for each decision.

## Essential Statements

These three statements express our interpretation of the lecture and experiments. Use them as closing cards. [Read them in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#martin-odersky-and-the-reactive-manifesto).

**Show the three levels.**

> **Functional Programming makes computations composable. Reactive Programming makes reactions composable. Reactive Systems make cooperating components responsive under changing conditions.**

**Show the shared counter next to the inbox.**

> **RxJS provides the language for expressing how a computation reacts. The Reactive Manifesto describes the qualities we expect from the system in which that computation participates.**

**Return to the retry charts.**

> **The ability to react is a computational capability. The ability to remain responsive is an architectural achievement.**

## Sources and credits

[Martin Odersky’s course announcement](https://www.scala-lang.org/blog/2013/08/27/coursera-announcements.html) · [*Principles of Reactive Programming*, lecture playlist](https://www.youtube.com/playlist?list=PLMhMDErmC1TdBMxd3KnRfYiBV2ELvLyxN) · [The Reactive Manifesto](https://www.reactivemanifesto.org/) · [Bonér and Klang on reactive programming and reactive systems](https://www.oreilly.com/radar/reactive-programming-vs-reactive-systems/) · [Book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acccc5d4a754cb98e5227812c4a87117b9b9a4cc/chapters/message-order.md#what-if-100-readers-retry-together)

**Hans Schenker, author · ChatGPT (OpenAI), AI co-author** · [Series credits](../credits.md)
