# RxJS Deep Dive · Video course

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author

[Watch Our RxJS Journey](https://netxpert.ch/rxjs-deep-dive-course-gpt/) · [Lesson notes](lessons/00-our-rxjs-journey.md) · [Series credits](credits.md) · [The book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) · [Part I reading edition](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/editions/RxJS-Deep-Dive-Part-I.pdf)

## [Video course outline · 20 modules](video-course-outline.md)

Work through one module per session. The plan pairs **60 videos** with **60 TypeScript samples**, each with a prediction to check. Start with RxJS history and evolution, then explore functional programming, functional reactive programming, RxJS and our RxJS Endeavour.

[Priority 1 · 20-day production plan](video-workplan.md) · [Explore the five parts](video-course-outline.md#the-five-parts) · [Module 01 samples](video-course-outline.md#run-module-01) · [Module 02 samples](video-course-outline.md#run-module-02) · [Module 02 captions and player source](videos/02/README.md) · [Module 03 samples](video-course-outline.md#run-module-03) · [Module 03 captions and player source](videos/03/README.md) · [Captions and translations](video-course-outline.md#captions-and-translations)

## Principles of Reactive Programming in RxJS

[Follow the eight-part course outline](course-outline.md) · [See the three-level teaching model](lessons/CF-30-odersky.md#the-three-level-teaching-model)

Start with a rule that counts one button press. Follow a single ticket reading, then a sequence of readings. End with a hundred inboxes recovering from the same failure. This study path draws on Martin Odersky, Erik Meijer and Roland Kuhn’s Scala course. It connects existing lessons and identifies the remaining work on actors, supervision and distribution.

### Five chapters and a final assignment

[Study the five chapters](lessons/principles.md) · [Take the 100-reader assignment](assignments/100-readers.md) · [Check your predictions](lessons/principles.md#run-the-checks)

Can one update rule serve a live display and a closing report? Begin with `reduce` and derive four reports. Follow **State → Transformation → Concurrency → Communication → Lifecycle** through the Earthquakes Lab and the two displays. Finish by choosing a retry schedule for 100 readers with a deadline of 85 ms and a limit of 20 retry starts per millisecond.

### Future, Promise and Observable

[Explore latency, failure and multiplicity](lessons/future-promise-observable.md#latency-failure-and-multiplicity) · [Try the bike board worksheet](lessons/future-promise-observable.md#worksheet) · [Compare success and failure](lessons/future-promise-observable.md#the-symmetry-of-success-and-failure) · [When both lookups fail](lessons/future-promise-observable.md#which-error-should-the-reader-see) · [Run 22 checks](lessons/future-promise-observable.md#verification)

Bern reports two bikes from a cached count. Can the same lookup correct the number or fail? Select Basel while Bern is still connected, then compare two policies that agree on every delivery and finish at different times. Finally, trace four ways to display 2 bikes. Which two begin with a timeout?

### From Iterable to Observable

[Follow Erik Meijer’s derivation in six steps](lessons/iterable-to-observable.md) · [Download the offline lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/iterable-to-observable/Pull-Push-Lab.html) · [Run Scala and RxJS](labs/iterable-to-observable/README.md)

Four cards spell out **B**, **Be**, **Ber**, **Bern**. Why does one reader need a fifth move to discover the end? Then connect a board and a phone to one station feed. Both connections close. Which reader heard the ending?

### 10 Rules for Functional Reactive Programming

[Read the ten rules](lessons/06-functional-reactive-programming.md) · [Try three FizzBuzz experiments](lessons/06-functional-reactive-programming.md#worksheet--three-fizzbuzz-experiments) · [Download the offline lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fizz-buzz/FizzBuzz-Lab.html) · [Run the TypeScript](labs/fizz-buzz/README.md)

Anna saves the first answer in her game. Ben plays three rounds. Can his game change what Anna saved? Compare one array for both readers, one array per reader and one snapshot per update. Then let Anna leave after Fizz.

### RxJS as a DSL for composing reactive computations

[Explore the two levels of composition](lessons/rxjs-as-a-dsl.md) · [Write a business scenario](lessons/rxjs-as-a-dsl.md#from-rxjs-to-the-language-of-a-business) · [Run the TypeScript lab](labs/dsl/README.md)

The clerk wants **up to two** useful searches on a receipt. The auditor wants **exactly two**. Start with the same station keyboard, give a group of operators a name and express each request in the language of the ticket desk. When would the two readers first disagree?

### Higher-Order Functions and Combinators

[Read the lesson](lessons/higher-order-functions-and-combinators.md) · [Predict the next pair](lessons/higher-order-functions-and-combinators.md#worksheet--two-queries-three-pairs) · [Download the offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/dsl/Combinators-Lab.html) · [Run the TypeScript](labs/dsl/README.md#two-queries-three-pairs)

The traveller switches to French ten milliseconds after the second station query. Can the display still change? Combine two predicates with `and`, two operators with `pipe` and two sources with `combineLatest`. Move `take(2)` to find out what the limit counts.

### Dependent Generators and Higher-Order Observables

[Read the lesson](lessons/dependent-generators.md) · [Predict the four results](lessons/dependent-generators.md#worksheet) · [Run the TypeScript lab](labs/dsl/README.md#dependent-generators)

Three departure days give six valid trips. Why does a reader see all six under every policy in the first run? Allow just one pair through every 10 ms per row. Now look for `(2,2)` and `(1,3)`.

### Pattern Matching in TypeScript

[Read the lesson](lessons/pattern-matching.md) · [Try the worksheet](lessons/pattern-matching.md#worksheet) · [Download the offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/pattern-matching/Pattern-Matching-Lab.html) · [Run the TypeScript lab](labs/pattern-matching/README.md)

The counter is quiet at 50 ms and 70 ms. At which instant does the counting rule still run? Match four pairs, predict the deliveries to two readers and let the compiler find two missing decisions when you add reset.

### From FP101x to RxJS

[Read the lesson](lessons/fp101.md) · [Predict when each reader leaves](lessons/fp101.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fp101/Decisive-Event-Lab.html) · [Run the TypeScript lab](labs/fp101/README.md)

A gate and an auditor both need to know whether ticket 2 appeared. Why can the gate open at 3 ms while the auditor must wait? Revisit Erik Meijer’s Haskell list, introduce a failure at 6 ms and use the outcome to choose a pipeline.

### Fold — Abstracted Recursion

[Read the lesson](lessons/fold-abstracted-recursion.md) · [Predict the five endings](lessons/fold-abstracted-recursion.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-abstracted-recursion/Fold-Recursion-Lab.html) · [Run the RxJS lab](labs/fold-abstracted-recursion/README.md)

The display shows 15 km. Can the sponsor print a receipt yet? Extract the recursion in two Haskell functions, compare `scan` and `reduce`, then move one stop signal across the reduction.

### Fold as Abstracted Recursion and Function Composition

[Read the lesson](lessons/fold-composition.md) · [Make a prediction](lessons/fold-composition.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-composition/Fold-Composition-Lab.html) · [Run the RxJS lab](labs/fold-composition/README.md)

Start at 3. The source delivers “add one” and then “double”. Why does one reader show 8 while another shows 7? Reverse the rules, remove both or change how the source ends. Check which readers have an answer to show.

### Curried RxJS OperatorFunctions

[Read the lesson](lessons/curried-operator-functions.md) · [Make a prediction](lessons/curried-operator-functions.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/curried-operator-functions/Curried-Operator-Functions-Lab.html) · [Run the RxJS lab](labs/curried-operator-functions/README.md)

Two accounts use one update rule. Can they start at different balances? Compare `scan(sum, 10)` with `stagedScan(sum)(10)`, then find out why moving a two-message limit changes what a late reader sees.

### Configuration Composition and Operator Composition

[Read the lesson](lessons/configuration-composition.md) · [Make six predictions](lessons/configuration-composition.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/configuration-composition/ShareReplay-Lab.html) · [Run the RxJS lab](labs/configuration-composition/README.md)

A station remembers one count. How can a late display receive two? Compare one configured `shareReplay` with two chained operators, then limit both buffers and check when the source disconnects.

### Functional RxJS Programming

[Read the lesson](lessons/functional-rxjs-programming.md) · [Predict three workflows](lessons/functional-rxjs-programming.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/functional-rxjs-programming/Functional-RxJS-Lab.html) · [Run the RxJS lab](labs/functional-rxjs-programming/README.md)

Match five levels of construction to the code behind a station display. Decide when the count restarts, what the message view remembers and which search result can still arrive after the next keystroke.

### TSDoc for Functional RxJS Operators

[Read the lesson](lessons/tsdoc-for-functional-rxjs-operators.md) · [Make four predictions](lessons/tsdoc-for-functional-rxjs-operators.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/tsdoc-for-functional-rxjs-operators/TSDoc-Lab.html) · [Run the hover lab](labs/tsdoc-for-functional-rxjs-operators/README.md)

Hover over two operators with the same type. Predict what the next reader receives and which timer fires first. Verify both answers with virtual time.

### Currying as a Design Strategy

[Read the lesson](lessons/currying-as-a-design-strategy.md) · [Make four predictions](lessons/currying-as-a-design-strategy.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/currying-as-a-design-strategy/Currying-Design-Lab.html) · [Run the report lab](labs/currying-as-a-design-strategy/README.md)

Save the loader once as `mergeMapLoad`. Choose one, two or three active loads and predict when the next request can start. Stop one reader and see which loads the other reader still receives.

## Introduction · Our RxJS Journey

**[Watch Lesson 00 in your browser](https://netxpert.ch/rxjs-deep-dive-course-gpt/)** · 2 min 50 sec · English AI narration and captions · RxJS 7.8.2

[Download the video](https://netxpert.ch/rxjs-deep-dive-course-gpt/Our-RxJS-Journey.mp4) · [English subtitles (SRT)](videos/00/Our-RxJS-Journey.en.srt) · [WebVTT captions](videos/00/Our-RxJS-Journey.en.vtt)

The snake is moving right. You press **Up**, then **Left**, before the clock ticks. Write down the next move. Keep your prediction until the lesson returns to the two keys.

[Opening lesson](lessons/00-our-rxjs-journey.md) · [Nine-page illustrated handout](handouts/Our-RxJS-Journey.pdf) · [Download the PDF](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/handouts/Our-RxJS-Journey.pdf)

The lesson and handout include the same 60 links to the original explanations, code and labs. For a quick overview, read pages 1 and 8. On page 9 you can try the [Motion Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/#redirect) before moving on to [Lesson 1](lessons/01-history.md).

### Our Third Step — Discovering the Principles of Reactive Computation

[Read the companion lesson](lessons/our-third-step.md) · [Complete the worksheet](lessons/our-third-step.md#worksheet) · [Check the predictions](lessons/our-third-step.md#verification)

The traveller edits **Ber** to **Bern** at 400 ms. Both plans start the Bern lookup at 700 ms. Can the old reply still reach the display at 500 ms? Work backwards from the requirement, compare two connection histories, then try the same reasoning on Snake.

## The first station search

A traveller types Bern. The station finder shows the right results. Then Berlin comes back. Can you find the moment when the earlier reply should have lost permission to reach the screen?

This is the opening question of Lesson 1. The [book manuscript](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) is the source for explanations, examples, historical references and tests. This repository holds recording notes, spoken passages, visual cues and questions for learners. The four Part I lessons, [Lesson 9](lessons/09-theme-based-teaching.md) and the companion lessons for [CF-25](lessons/CF-25.md), [Pict and RxJS](lessons/pict-and-rxjs.md), [CF-26](lessons/CF-26.md), [AAT-01](lessons/AAT-01.md) and [CF-30](lessons/CF-30.md) are drafts. The opening video is a condensed adaptation of [Lesson 00](lessons/00-our-rxjs-journey.md).

## Part I · The origins of a reactive workflow

| Lesson | Book pages | What the audience does |
| --- | --- | --- |
| [1 · How did Berlin get back on the screen?](lessons/01-history.md) | 3–12 | Reconstruct a failure from five events, then trace the idea back to early Rx. |
| [2 · What does “the first two” count?](lessons/02-linq.md) | 13–16 | Choose a position for a limit and predict how much work it saves. |
| [3 · Who makes the next move?](lessons/03-rx-net.md) | 17–24 | Compose a button, a callback and a Promise through one interface. Compare two timing rules. |
| [4 · When does an answer become stale?](lessons/04-first-principles.md) | 25–35 | Choose when to cancel a lookup, [follow a paginated search](lessons/04-first-principles.md#a-two-level-teaching-model) and [compare four policies for competing requests](lessons/04-first-principles.md#a-three-level-teaching-model). |

## Earthquakes · When does the work begin?

[Open the Earthquakes Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/earthquakes/) · [Choose one of eight experiments](lessons/earthquakes.md#eight-browser-experiments) · [Compare both Scala repositories](lessons/earthquakes.md#two-scala-repositories) · [Teach the lesson](lessons/earthquakes.md) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/earthquakes/Earthquakes-Lab.html) · [Try the assignment](lessons/earthquakes.md#assignment-for-a-third-report)

A arrives first. B takes only 50 ms to look up. Can B finish before we even connect to its answer? Change when each lookup starts, then change how the Branches are combined. Close the reader at 120 ms and check which jobs finish without it.

This companion to Parts 4 and 5 uses [Lectures, Worksheets and Assignments](course-outline.md#lectures-worksheets-and-assignments). The [TypeScript experiment](labs/earthquakes/earthquakes.mts) passes the flattening policy as a function. [Run the demo and checks](lessons/earthquakes.md#run-the-lab) with RxJS 7.8.2 and a virtual clock.

## Practical RxJS Operator Naming Scheme

[Teach this exercise in Lesson 4](lessons/04-first-principles.md#practical-rxjs-operator-naming-scheme) · [Open the interactive teaching tool](https://netxpert.ch/rxjs-operator-renaming/) · [Compare all 114 names](https://netxpert.ch/rxjs-operator-renaming/#test)

Start with `map` and ask the viewer to predict what arrives. Then read `takeLastCount(2)` aloud. Which word tells us where to look? Which word tells us what the 2 counts? Hold back the completion card until the audience has decided when the last two edits can be delivered.

## Composable Behaviors

[Lesson and worksheet](lessons/composable-behaviors.md) · [61 value-based names](lessons/composable-behaviors.md#value-based-operators) · [53 time-based names](lessons/composable-behaviors.md#time-based-operators) · [TypeScript lab](labs/dsl/README.md#composable-behaviors)

Hide one cell in the operator grid. Build its name from the other three, then predict when the lookup starts. The lab records projection and connection separately so two identical displays can reveal different work.

## Lesson 9 · Theme-Based Teaching of RxJS

[Teach the lesson](lessons/09-theme-based-teaching.md) · [21 Main Themes](lessons/09-theme-based-teaching.md#21-main-themes) · [The teaching hierarchy](lessons/09-theme-based-teaching.md#the-teaching-hierarchy) · [Download the offline practice cards](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/09/Theme-Cards.html) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6494a5a65b271b0fe4df7601c8b36eaaa5ad8231/chapters/operator-themes.md)

**Theme → Strategy → Policy → Parameterization → Operator**

The bike station opens with eight bikes. Three come back, two leave and one comes back. At 35 ms the dispatcher sees ten bikes. Why is the accountant still waiting? Pause before closing and change only the policy for releasing the answer.

Open [Theme-Cards.html](labs/09/Theme-Cards.html) locally and reveal one decision at a time. Use the first three cases for State, Concurrency and Projection. The remaining cases cover the other 18 themes. The [21 checks](lessons/09-theme-based-teaching.md#check-the-predictions) run against RxJS 7.8.2.

## CF-25 · Time, Motion and State in Reactive Computation

[Run the Motion Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/motion/) · [Open the lesson](lessons/CF-25.md) · [Download the offline Motion Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-25/Motion-Lab.html) · [Book companion to Chapter 10](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/chapters/motion.md)

At 400 ms two train symbols are at 40. At 450 ms the destination changes to 20. How can one train jump all the way to 100 when both have cancelled the old movement? Use the [prediction card](figures/motion-question.svg) before uncovering [the four observations](figures/motion-reveal.svg).

This companion to *Time as an input* builds on [Lesson 4](lessons/04-first-principles.md#read-the-pipeline-after-the-predictions). Choose an experiment below to open it in your browser. For offline use, save [Motion-Lab.html](labs/CF-25/Motion-Lab.html) and open it locally. Each experiment pauses for a prediction. Press **Next** to reveal an event or **Replay** to see the complete run. No installation is needed for the browser lab.

| Run in browser | Recording cue | TypeScript source | Change one thing |
| --- | --- | --- | --- |
| [Redirect](https://netxpert.ch/rxjs-deep-dive-course-gpt/#redirect) | [Where does the symbol start?](lessons/CF-25.md#1--redirect) | [redirect.mts](labs/CF-25/redirect.mts) | Change the target from 20 to 60. Predict which way each train moves. |
| [Coast](https://netxpert.ch/rxjs-deep-dive-course-gpt/#coast) | [Does the car stop?](lessons/CF-25.md#2--coast) | [coast.mts](labs/CF-25/coast.mts) | Release the accelerator at 250 ms. Predict the distance at 1,000 ms. |
| [Monitor](https://netxpert.ch/rxjs-deep-dive-course-gpt/#monitor) | [Which reports get through?](lessons/CF-25.md#3--monitor) | [monitor.mts](labs/CF-25/monitor.mts) | Give the gauge a longer interval while leaving the icon connected. |

### Run the CF-25 experiments

For the TypeScript scripts and tests, use Node.js 22 or later. Begin in the **course repository**. The three experiments share the [RxJS 7.8.2 implementation](labs/CF-25/CF-25.mts) and [16 checks](labs/CF-25/CF-25.test.mts), including 100 generated acceleration and observation histories.

```bash
cd labs/CF-25
npm ci
npm test
npm run demo:cf25
```

To show just one run after building, use `node dist/redirect.mjs`, `node dist/coast.mjs` or `node dist/monitor.mjs` from that directory. Each script starts with one adjustable parameter. Run `npm run build` after editing a script. The offline HTML has its own copy of the compiled workflow and controls for changing parameters.

## Pict and RxJS as functional DSLs

**[Follow the lesson in your browser](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/)** · [Interactive worksheet](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#worksheet) · [Teaching notes](lessons/pict-and-rxjs.md) · [Run the Animation Lab](https://netxpert.ch/rxjs-animations/) · [Illustrated book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/chapters/pict-and-rxjs.md) · [Playback assignment](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#assignment)

Two fish face left at exactly one second. Which one is turning faster? Ask for a second observation, then follow one moment from the RxJS clock to both pictures. Play each experiment alongside its prediction and explanation. [Inside RxJS](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#rxjs) shows both angles for the same clock reading. To study offline, save [Pict-and-RxJS.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/pict-and-rxjs/Pict-and-RxJS.html) and open it in a browser.

| Interactive worksheet | Make a prediction | Standalone lab |
| --- | --- | --- |
| [Replacement](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#replacement) | Why do the spines stick out? | [Play Replacement](https://netxpert.ch/rxjs-animations/#replacement) |
| [Reversal](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#reversal) | Can a turn be played backwards? | [Play Reversal](https://netxpert.ch/rxjs-animations/#reversal) |
| [Magic Move](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#magic-move) | What keeps the leaders connected? | [Play Magic Move](https://netxpert.ch/rxjs-animations/#magic-move) |
| [Recursion](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#recursion) | How many fish will there be? | [Play Recursion](https://netxpert.ch/rxjs-animations/#recursion) |
| [Evaluation](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#evaluation) | Which operation remains? | [Play Evaluation](https://netxpert.ch/rxjs-animations/#evaluation) |

## CF-26 · Concurrency, Backpressure and Distribution in Reactive Computation

[Open the lesson](lessons/CF-26.md) · [Download the offline Ticket Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-26/Ticket-Lab.html) · [Book companion to Chapter 12](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/2bc7ced34caeea05fd4ff99e20a96725a16609d3/chapters/readiness.md)

One printer delivers A at one second, B at two and C at three. [Where is C after half a second?](figures/readiness-question.svg) Give the audience time to decide whether the receipts tell the whole story. Then [reveal the reads](figures/readiness-reveal.svg). Compare the two runs with a sender waiting at an unbuffered CSP channel.

Open [Ticket-Lab.html](labs/CF-26/Ticket-Lab.html) locally in a browser. It runs offline without installation. Step through virtual time with the arrow keys or choose a timestamp. Change the disconnection time or close a display and predict what will still run.

| Recording cue | TypeScript experiment | Change one thing |
| --- | --- | --- |
| [Where do B and C wait?](lessons/CF-26.md#1--queue) | [Queue](labs/CF-26/queue.mts) | Disconnect at 1,500 ms. How many tickets have left the reader? |
| [Which completion allows another read?](lessons/CF-26.md#2--pace) | [Pace](labs/CF-26/pace.mts) | Move `repeat(3)` past `concatMap(print)`. Does C ever leave the reader in the interrupted run? |
| [How many prints for two displays?](lessons/CF-26.md#3--share) | [Share](labs/CF-26/share.mts) | Move `share()` across the print operation. What happens when the desk closes? |

### Run the CF-26 experiments

From the course repository root, use Node.js 22 or later. The [shared module](labs/CF-26/CF-26.mts) and [12 checks](labs/CF-26/CF-26.test.mts) come from [CF-26](https://github.com/hansschenker/rxjs-cf/blob/bdac564c3356bd0aeef59228be26dce0e2092fc3/docs/CF-26.md). The checks include 100 generated print schedules.

```bash
cd labs/CF-26
npm ci
npm test
npm run demo:cf26
```

Run one scene with `npm run demo:queue`, `npm run demo:pace` or `npm run demo:share`. The two station scripts each show a full run and an interrupted run. Give both scripts the same `closeAt` value for a fair comparison. The browser lab has its own controls. If you change the shared workflow, run `npm run sync:lab` and `npm test` to update and check the embedded copy.

## What Happens Next?

[Read the 11-page guide (PDF)](handouts/RxJS-What-Happens-Next.pdf) · [Download the interactive RxJS Trace Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-26-29/RxJS-Trace-Lab.html) · [Teach the four scenes](lessons/what-happens-next.md)

Use this review after [CF-26](lessons/CF-26.md). It brings together CF-26 through CF-29, from the printer’s first read to the continuation behind `pipe()`. Open the downloaded [RxJS-Trace-Lab.html](labs/CF-26-29/RxJS-Trace-Lab.html) in a browser. The four simulations work offline without installation.

Start at 500 ms. Switch from **Queue** to **Pace** and watch ticket C. Next, reverse the order of two consumers, move a delay across `take(1)` and follow an apple from the scale to the display. The guide closes with Essential Statements 183–207.

## Advanced Acceptance Test 01 — Reactive Messaging

[Open the interactive WhatsApp simulation](https://netxpert.ch/rxjs-whatsapp/) · [Teach the lesson](lessons/AAT-01.md) · [Book companion to Chapter 18](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/58f13583f318b7739cc9a705decdfbfabf16b146/chapters/message-order.md#advanced-acceptance-test-01--reactive-messaging)

Ali writes “Take the second one.” His advice reaches Ayşe before either train option. Show the [prediction card](figures/messaging-question.svg) and ask when she can make sense of his reply. Step from 52 to 53 ms, then [reveal both conversations](figures/messaging-reveal.svg). Can a test that checks all 100 message IDs catch the mistake?

## CF-30 · The Structure of Reactive Values

[Open the 12-minute lesson](lessons/CF-30.md) · [Download the offline Inbox Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Inbox-Lab.html) · [Read the Chapter 18 companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acccc5d4a754cb98e5227812c4a87117b9b9a4cc/chapters/message-order.md#the-structure-of-reactive-values)

The [AAT-01 lesson](lessons/AAT-01.md) ends by asking what happens if the phone remembers D42. Try that change in **Cache**. Then use [the prediction card](figures/CF-30-question.svg) before the history failure. Follow both readers, [reveal the illustrated timeline](figures/CF-30-timeline.svg) and use [Value, Means and Form](lessons/CF-30.md#value-means-and-form) to explain which changes keep the group responsive.

Open the downloaded [Inbox-Lab.html](labs/CF-30/Inbox-Lab.html) locally. Each WhatsApp-style run sends 60 direct texts and 40 group texts. The clock starts at the reconnect. **Next** advances to the next key time. The slider visits any millisecond. Switch runs at the same instant to see what changed. Expand the event log to compare arrivals with both displays.

| Run | Pause at | Ask the audience |
| --- | ---: | --- |
| [First arrival](lessons/CF-30.md#1--first-arrival) | 49 ms | What will the first live reply mean to Ayşe? |
| [Ordered](lessons/CF-30.md#2--ordered) | 50 ms | Does a missing direct text delay a group text? |
| [Cache](lessons/CF-30.md#3--cache) | 51 ms | What can the phone show when D41 arrives? |
| [Unhandled error](lessons/CF-30.md#4--unhandled-error) | 51 ms | If history fails, which reader loses the live feed? |
| [Retry history](lessons/CF-30.md#5--retry-history) | 72 ms | Has the retry started yet? |
| [Retry fails](lessons/CF-30.md#6--retry-fails) | 80 ms | How many of the 100 texts can Ayşe still see at the end? |

### Run the CF-30 experiments

For the TypeScript version, use Node.js 22 or later and start in the course repository. The [workflow](labs/CF-30/CF-30.mts), [scenario](labs/CF-30/CF-30.scenario.mts), [demo](labs/CF-30/CF-30.demo.mts) and [14 checks](labs/CF-30/CF-30.test.mts) follow [CF-30](https://github.com/hansschenker/rxjs-cf/blob/39783dcddd016f76ffef7d701bdf76e37bb33079/docs/CF-30.md).

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run demo
npm test
```

Change the retry delay in the browser from 25 ms to 5 ms. Which text moves, D43 or G2? [Check the result](lessons/CF-30.md#check-your-prediction). If you edit the TypeScript, use `npm run sync:lab` and `npm test` to refresh the offline copy and compare its traces with the compiled experiments.

### Martin Odersky and the Reactive Manifesto

[Teach the companion lesson](lessons/CF-30-odersky.md) · [First-class events and handlers](lessons/CF-30-odersky.md#composable-event-abstractions) · [Download the offline Retry Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Retry-Lab.html) · [Read the book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acccc5d4a754cb98e5227812c4a87117b9b9a4cc/chapters/message-order.md#what-if-100-readers-retry-together)

History fails at 52 ms for 100 readers. Each reader retries once. Can spreading the retries over ten milliseconds change when a live group message appears? Open [Retry-Lab.html](labs/CF-30/Retry-Lab.html) locally, predict the peak, then reveal the comparison. In `labs/CF-30`, run `npm run demo:readers` after the setup above. The same `npm test` runs the 14 original checks, [eight companion checks](labs/CF-30/CF-30.readers.test.mts), [eight checks for the five chapters and final assignment](labs/CF-30/principles.test.mts) and [22 checks for the bike board](labs/CF-30/stations.test.mts).

## Prepare the demonstration once

For **Part I**, use a separate checkout of [the book revision for Part I](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/tree/d0382e9e790d0296c0a4afe044f485b137c82a83). In its root directory, run the following commands with Node.js 22 or later.

```bash
npm ci
npm test
npm run demo
npm run demo:sources
npm run demo:pagination
npm run demo:flattening
```

Keep the terminal output hidden until the audience has made a prediction. Show the relevant section only. The station search and pagination use virtual milliseconds. The presenter can explain one instant at any pace.

| Command | What to show |
| --- | --- |
| `npm run demo` | The four station search sections, one per lesson. |
| `npm run demo:sources` | The [station choice exercise](lessons/03-rx-net.md#one-unifying-interface-for-event-sources) in Lesson 3, with a real Promise and no clock. |
| `npm run demo:pagination` | Seven runs for the [two-level teaching model](lessons/04-first-principles.md#a-two-level-teaching-model) in Lesson 4. Compare the visible results before revealing the request counts. |
| `npm run demo:flattening` | Six runs for the [three-level teaching model](lessons/04-first-principles.md#a-three-level-teaching-model) in Lesson 4. Compare four policies, then close one or both views during a lookup. |

[Example functions](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-search.ts) · [Demonstration](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/demo.ts) · [Checks](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/station-search.test.mjs) · [Full-size timing figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/d0382e9e790d0296c0a4afe044f485b137c82a83/figures/when-ber-closes.svg)

### Lesson 4 recording visuals

Open each widescreen figure on its own. [Computational movement](figures/pagination-movement.svg) pauses on page two. [Computational topology](figures/pagination-topology.svg) adds a second input and a second display. [The late badge](figures/pagination-replay.svg) puts both arrangements on one clock. The [book experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination-demo.ts) supplies the times.

### Three levels of reactive learning

Use [Lesson 4](lessons/04-first-principles.md#a-three-level-teaching-model) with [book pages 33–35](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/04-first-principles.md#a-three-level-teaching-model).

1. **Reactive Examples** · [Pause when Bern arrives](figures/flattening-question.svg). Let the viewer predict which reply will reach the traveller.
2. **Reactive Experiments** · [Reveal four timelines](figures/flattening-policies.svg). Compare `mergeMap`, `switchMap`, `concatMap` and `exhaustMap` on the same two arrivals.
3. **Reactive Applications** · Close the list at 120 ms. Follow the badge into the [shared model](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening.ts) and verify who keeps the lookup alive in the [tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs).

## How a chapter becomes a lesson

Begin with one question that can be answered by looking at the screen. Pause before the decisive event. Give the audience enough information to predict it. Show the trace and only then reveal the source. Close with one changed assumption that the audience can test.

When a chapter changes, rerun its examples and review the corresponding lesson. Update the revision links together after checking the times and the wording. Part I runs from the book. The companion lessons include local teaching copies of the [CF-25](https://github.com/hansschenker/rxjs-cf/blob/32b7f453f8ced451132fada86c927b946433e770/examples/CF-25.mts), [CF-26](https://github.com/hansschenker/rxjs-cf/blob/bdac564c3356bd0aeef59228be26dce0e2092fc3/examples/CF-26.mts) and [CF-30](https://github.com/hansschenker/rxjs-cf/blob/39783dcddd016f76ffef7d701bdf76e37bb33079/examples/CF-30.mts) workflows so presenters can run the demonstrations from one checkout. Each lab opens at a prediction. The [book plan](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/journey.md) guides the later modules.

The AI co-author contributed research, drafting, screen demonstrations and verification. The earlier companion text *From folds to RxJS* credits **GPT-6.3 Astra** as AI co-author. See the [screen credits and spoken opening](credits.md) for the series attribution.
