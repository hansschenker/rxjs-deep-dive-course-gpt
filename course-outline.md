# Principles of Reactive Programming in RxJS

[RxJS Deep Dive](README.md) · [20-module video outline](video-course-outline.md) · [Odersky’s opening lecture](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=563s) · [From a button to 100 readers](lessons/CF-30-odersky.md) · [Series credits](credits.md)

**Course question** · A reader presses a button to recover missing messages. What should happen if the reader presses again, the connection changes, or a hundred other readers need help at the same instant?

This eight-part study path follows the order of topics in [*Principles of Reactive Programming*](https://www.youtube.com/playlist?list=PLMhMDErmC1TdBMxd3KnRfYiBV2ELvLyxN). [Martin Odersky’s announcement](https://www.scala-lang.org/blog/2013/08/27/coursera-announcements.html) and the [division of teaching at 10:56](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=656s) explain how he, Erik Meijer and Roland Kuhn shared the course. The three levels below are our interpretation for TypeScript and RxJS 7.8.2. The numbers describe a reading order. Existing lesson numbers and lab names stay the same.

**Five-chapter curriculum** · [Follow the algebraic dependencies](lessons/principles.md) from one closing report through transformation, competing lookups, sharing and cancellation. Each chapter has a prediction, a worksheet and an assignment. Its chapter numbers describe a separate route through the eight parts below.

## Contents of this course

| Part | Starting point in the Scala course | What we study in RxJS Deep Dive |
| --- | --- | --- |
| 1 | Review of functional programming | [Pass a rule to another function](#1-pass-a-rule-to-another-function) |
| 2 | An important class of functional patterns · monads | [Compose a function that returns a sequence](#2-compose-a-function-that-returns-a-sequence) |
| 3 | Functional programs in a stateful world | [Decide who remembers the count](#3-decide-who-remembers-the-count) |
| 4 | Abstracting over events: futures | [Wait for one outcome](#4-wait-for-one-outcome) |
| 5 | Abstracting over event streams: observables | [Compose a sequence of events](#5-compose-a-sequence-of-events) |
| 6 | Message passing architecture · actors | [Address a request to a recipient](#6-address-a-request-to-a-recipient) |
| 7 | Handling failures · supervisors | [Decide what can fail together](#7-decide-what-can-fail-together) |
| 8 | Scaling out · distributed actors | [Follow demand across 100 readers](#8-follow-demand-across-100-readers) |

For each part, **predict** one visible result, **specify** the rule that would make it true, then **verify** it with a trace. Introduce the operator after the prediction. Use [Lesson 9’s teaching hierarchy](lessons/09-theme-based-teaching.md#the-teaching-hierarchy) when there are competing policies.

## Lectures, Worksheets and Assignments

Use the same question at three stages. In the **lecture**, introduce a concept and ask for a prediction. In the **worksheet**, vary one choice, specify what should happen and inspect the trace. In the **assignment**, change the problem and verify an independent answer. This gives *Intuition → Specification → Verification* a practical rhythm throughout the course.

| Teaching format | Example from Parts 4 and 5 |
| --- | --- |
| [Lecture](lessons/earthquakes.md#lecture--one-report-and-a-sequence-of-reports) | Can a later earthquake report’s country be known first? |
| [Worksheet](lessons/earthquakes.md#worksheet--four-observations) | Compare when the lookup starts, when the reader connects, when the answer is ready and when it appears. |
| [Assignment](lessons/earthquakes.md#assignment-for-a-third-report) | A third report arrives. Predict the order and choose a policy that limits concurrent work. |

[Open the Earthquakes Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/) · [How the two Scala repositories inform this model](lessons/earthquakes.md#two-scala-repositories) · [Martin Odersky’s three-level teaching model](lessons/CF-30-odersky.md#the-three-level-teaching-model)

## Level 1 · Functional Programming

**How do we compose computations?** Start with a rule small enough to check on paper.

### 1 Pass a rule to another function

A click is an occurrence. An increment is a rule. Give the same rule to a button counter and a counter of incoming texts. Does it need to know anything about a button or a chat?

**Try it** · In [Lesson 2](lessons/02-linq.md), predict the result of choosing two items before or after filtering. In [the counter](labs/CF-30/CF-30.counter.mts), find the function that could count either kind of event. Check that an input count of 2 gives 3 without changing any external variable.

**From a rule to a history** · [10 Rules for Functional Reactive Programming](lessons/06-functional-reactive-programming.md) starts with the answer for 15. In the [three FizzBuzz experiments](labs/fizz-buzz/README.md), Anna keeps her first result. Check whether it changes as Ben plays.

**Two levels of composition** · [Give the ticket desk its own vocabulary](lessons/rxjs-as-a-dsl.md). Apply operators to an Observable, then compose operators into a reusable rule. In [the lab](labs/dsl/README.md), close the desk after just one match. Compare a receipt for up to two searches with a receipt for exactly two.

**Higher-Order Functions and Combinators** · [Can two queries produce three updates?](lessons/higher-order-functions-and-combinators.md) Compare the signature of `pipe` with the job of `combineLatest`. Then [move the limit in the station display](labs/dsl/README.md#two-queries-three-pairs).

**Fold — Abstracted Recursion** · [Find the two decisions in a fold](lessons/fold-abstracted-recursion.md). Then [predict when the receipt is ready](lessons/fold-abstracted-recursion.md#worksheet) and test what happens if the run never closes.

**Fold as Abstracted Recursion and Function Composition** · [Build a function with a fold](lessons/fold-composition.md). Then [predict the output of four readers](lessons/fold-composition.md#worksheet) as two functions arrive. Can the result be used again with a different input?

**Curried RxJS OperatorFunctions** · [Which function is ready for `pipe`?](lessons/curried-operator-functions.md) Fix the update now and choose the opening balance later. [Predict which readers share a counter](lessons/curried-operator-functions.md#worksheet) and [test the connection lifetimes](labs/curried-operator-functions/README.md).

**Picture experiment** · [Pict and RxJS as functional DSLs](lessons/pict-and-rxjs.md) takes the same idea into the Animation Lab. Can a rule that surrounds one fish with a tank also surround a school? [Try the five predictions](lessons/pict-and-rxjs.md#worksheet--five-experiments), then separate the picture from the clock that drives it.

### 2 Compose a function that returns a sequence

A station name can give us a string, or it can start a lookup that yields several results. In the first case, projecting gives us the values we want. In the second, projecting alone gives us a sequence of Branches. How should their answers reach one reader?

**Try it** · Take a finite example on paper. Let the rule for a number *n* return the sequence *n, n + 10*. For inputs 1 and 2, write the two Branches first. Then concatenate them to get **1, 11, 2, 12**. This is the intuition behind monadic composition. In RxJS, [compare `map(rule)` followed by `concatAll()` with `concatMap(rule)`](labs/CF-30/CF-30.readers.test.mts) on these inputs. In [Lesson 4](lessons/04-first-principles.md#a-three-level-teaching-model), give the Branches different durations. Predict the effect of overlap, queuing, replacement and ignoring a request while busy. Each policy has its own timing and cancellation behavior.

**Dependent Generators and Higher-Order Observables** · [Choose a return day](lessons/dependent-generators.md) using the departure day as a lower bound. Turn three rows into six pairs, then [stop the clock at 15 ms](lessons/dependent-generators.md#worksheet). Which policies can still deliver the last pair from row 1?

**Composable Behaviors** · [Build a missing operator name](lessons/composable-behaviors.md) from the policy, projection and flattening steps. Use the two reference tables to predict a second example, then [trace projection and connection](labs/dsl/README.md#composable-behaviors) separately.

### 3 Decide who remembers the count

Two views watch the same button. A late view should see the current count. Closing one view should leave the other working.

**Try it** · Follow [the shared counter](lessons/CF-30-odersky.md#from-a-button-to-a-sequence-of-counts) and [its lifetime check](labs/CF-30/CF-30.readers.test.mts). Then compare [CF-25’s moving symbol](lessons/CF-25.md#1--redirect) with [Lesson 4’s paginated search](lessons/04-first-principles.md#read-the-pipeline-after-the-predictions). Point to the state that survives a change of Branch and the state that starts over.

**Configuration Composition and Operator Composition** · [Does a second replay buffer change the result?](lessons/configuration-composition.md) Predict what a late reader sees and [when the last connection closes](lessons/configuration-composition.md#worksheet). [Run all three versions](labs/configuration-composition/README.md).

**Pattern Matching in TypeScript** · [Predict what each reader sees](lessons/pattern-matching.md#worksheet) when the counter pauses and the first reader leaves. [Run the experiment](labs/pattern-matching/README.md) and add a reset action. Which decisions can the compiler check?

**Functional RxJS Programming** · [Build an application vocabulary at five levels](lessons/functional-rxjs-programming.md). [Predict state, history and search](lessons/functional-rxjs-programming.md#worksheet) before [testing each operator and the complete workflows](labs/functional-rxjs-programming/README.md).

**TSDoc for Functional RxJS Operators** · [Read the policy at the call site](lessons/tsdoc-for-functional-rxjs-operators.md). [Predict what survives a gap](lessons/tsdoc-for-functional-rxjs-operators.md#worksheet) and [verify the four hover examples](labs/tsdoc-for-functional-rxjs-operators/README.md).

**Currying as a Design Strategy** · [Turn one loader into named application operators](lessons/currying-as-a-design-strategy.md). [Predict the first free slot](lessons/currying-as-a-design-strategy.md#worksheet) and [verify the queue and cancellation times](labs/currying-as-a-design-strategy/README.md).

## Level 2 · Reactive Programming

**How do we compose reactions over time?** Give the reader a source that can deliver information later.

**Two abstractions from the [course outline at 10:23](https://www.youtube.com/watch?v=fy_QYnoq9XQ&t=623s)**

> Abstracting over events: futures
>
> Abstracting over event streams: observables

Give one ticket reader two jobs. First ask for one reading. Then ask to follow the readings as passengers arrive. The station name has the same type in both jobs. What changes is how many times an answer can arrive and how long we stay connected.

**From FP101x to RxJS** · [Turn Erik Meijer’s list into a sequence of arrivals](lessons/fp101.md). A gate and an auditor agree on the answer when the scanner finishes. [Change the ending at 6 ms](lessons/fp101.md#worksheet) and derive a test that distinguishes the readers.

### 4 Wait for one outcome

The Scala course introduces Futures. Our JavaScript example uses a ticket reader that returns a Promise. Its eventual outcome can be a station or a failure. The traveller can also click a favourite station while waiting.

**Try it** · In [Lesson 3](lessons/03-rx-net.md#one-unifying-interface-for-event-sources), Bern wins before the ticket reader supplies Basel. Trace when we stop accepting answers. Wrapping an existing Promise with `from` leaves any already started work running. `defer` can postpone creating the work until connection. To stop the work itself, the producer needs a cancellation mechanism and the adapter must invoke it on teardown.

**From one outcome to several values** · In [Future, Promise and Observable](lessons/future-promise-observable.md#latency-failure-and-multiplicity), Bern’s bike board needs a cached count and a fresh count. Can a single lookup supply both? Change the second count to a failure, then [test what the board receives](lessons/future-promise-observable.md#verification). In [The symmetry of success and failure](lessons/future-promise-observable.md#the-symmetry-of-success-and-failure), decide whether to calculate the answer now or start another lookup.

### 5 Compose a sequence of events

[From Iterable to Observable](lessons/iterable-to-observable.md) starts with the four cards from Lesson 3. Follow the six steps from a request for the next card to a connection that the reader can close. In the [station experiment](lessons/iterable-to-observable.md#rxjs-experiment), predict which reader will hear Basel and which will hear the ending.

**Try the same scanner twice** · Connect two views to one shared source before anyone scans. The first view takes one reading. The second stays connected until the clerk closes it.

| Step | First view | Second view |
| --- | --- | --- |
| Scan Bern | Receives Bern and completes | Receives Bern |
| Scan Basel | Already closed | Receives Basel |
| The clerk closes the second view, then someone scans Zürich | Already closed | Already closed |

The scanner supplies the timing. The two subscriptions share one listener. An Observable can deliver zero, one or many values, synchronously or asynchronously. A single reading is one policy we can apply to a sequence. Run [the two ticket checks](labs/CF-30/CF-30.readers.test.mts) to compare a pending Promise, a deferred read and a shared scanner.

Let the traveller search again. Each new name can start a Branch. Return a sequence from each step so that the next step can select, remember or combine its values.

**Try it** · Reconstruct [the late Berlin reply](lessons/01-history.md) and [choose when to close the old search](lessons/04-first-principles.md). Then use [the first-class events exercise](lessons/CF-30-odersky.md#composable-event-abstractions) to explain how a click, a typed message and a reusable reaction fit together. Check the time of the final accepted reply and the closing time of the previous Branch separately.

**Practice the derivation** · [Our Third Step — Discovering the Principles of Reactive Computation](lessons/our-third-step.md) gives both search plans a 300 ms pause. Can two identical screens hide different cancellation times? [Complete the worksheet](lessons/our-third-step.md#worksheet), then explain why the same input policy would fail in Snake.

**From Futures to Observables** · In [Erik Meijer’s earthquake example](lessons/earthquakes.md#lecture--one-report-and-a-sequence-of-reports), each report needs one geographical lookup. The reports themselves form a sequence. In [our RxJS worksheet](lessons/earthquakes.md#worksheet--four-observations), pass the combining rule as a function and test which work can start before the reader connects.

## Level 3 · Reactive Systems

**How do cooperating components keep serving people?** Follow a request beyond the local sequence. The labs exercise the client side. Each extension below names the extra system behavior that a future demonstration would need to measure.

### 6 Address a request to a recipient

**Try it** · In [AAT-01](lessons/AAT-01.md), separate the fact “D43 arrived” from the request “History service, send the messages after D40.” Identify the sender, the intended recipient and the reply. Then ask which component owns the next position in each chat. A shared Observable can distribute notifications to local consumers. An actor has an identity, receives addressed messages and controls its own state.

**Extension to build** · Put the history reader behind a mailbox, send two requests with different IDs and verify that each reply reaches its intended reader even when the replies arrive out of order.

### 7 Decide what can fail together

**Try it** · Compare [unhandled failure](lessons/CF-30.md#4--unhandled-error) and [retrying only history](lessons/CF-30.md#5--retry-history). Predict whether a group message reaches Ayşe at 72 ms. Find the owner of the retry timer. Closing the inbox must cancel that timer. A local retry opens a new subscription to the request.

**Extension to build** · Give a supervisor responsibility for a failing worker. Stop the worker during a request. Check who restarts it, what happens to unfinished work and which other readers keep receiving messages. A healthy client subscription alone cannot establish that the worker recovered.

### 8 Follow demand across 100 readers

**Try it** · Run [the 100-reader experiment](lessons/CF-30-odersky.md#the-100-reader-experiment). Compare one shared retry time with ten staggered times. Record the busiest millisecond, the last direct reply and the time of the live group message. Compare this with [queueing and pacing in CF-26](lessons/CF-26.md).

**Extension to build** · Route the same workload to workers on separate nodes. Increase and then reduce the arrival rate. Record queue depth, active workers and end-to-end response times, including a worker failure. Look for automatic changes in capacity. Spreading retry starts changes demand. Scaling out changes the resources available to serve it.

**Final assignment** · [Can 100 readers still get their messages?](assignments/100-readers.md) Choose a retry schedule, check the deadline for every reader, and explain what evidence each Reactive Manifesto principle requires.

## Closing exercise

Return to the button. Explain one design decision at each level without naming an operator. Then [run the checks](lessons/CF-30-odersky.md#run-the-checks) and supply the evidence.

1. Which pure function can a second application reuse?
2. Which connection is still open when G2 arrives?
3. Which measurement would tell us whether the history service coped with the burst?

**Hans Schenker, author · ChatGPT (OpenAI), AI co-author**
