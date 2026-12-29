# Our Third Step — Discovering the Principles of Reactive Computation

[Course](../README.md) · [Our RxJS Journey](00-our-rxjs-journey.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/our-third-step.md) · [Worksheet](#worksheet) · [Check your predictions](#verification)

*Companion lesson · RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

**Learning goal** · Take a request you have never seen before, derive a workflow, explain the placement of each operator and design a test that could prove you wrong.

In [our Rubik’s Cube analogy](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/00-our-rxjs-journey.md#learning-to-solve-the-cube), first we learned to turn the faces. Then we learned to recognize the pieces by their colors. The hardest step is discovering which moves solve the puzzle and why. Ultimately, we want to teach someone else to solve a fresh scramble.

## Intuition

**On screen** · Show a traveller typing **Ber**, then **Bern**. Keep the code hidden. Tell the class what the traveller asked for.

> As soon as I edit the text, the previous search loses permission to update my screen. Wait for 300 ms of quiet before starting a new search.

| Virtual time | What happens |
| --- | --- |
| 0 ms | The display connects and the first edit supplies Ber. |
| 300 ms | The Ber lookup starts. It takes 200 ms. |
| 400 ms | The traveller adds the final n. |
| 500 ms | The Ber reply is due. |
| 800 ms | The input recording ends. |

**Pause at 400 ms.** The next lookup will take 50 ms once it starts. What must stop now? What must wait? Ask each learner to mark both instants on paper.

## Worksheet

Try the two plans below. In each run, one reader connects to a fresh recording. Each lookup starts on connection and can be cancelled.

- **Plan A** waits for quiet before passing an edit to the step that replaces the active lookup.
- **Plan B** gives every edit its own wait and lookup. The next edit closes that whole Branch immediately.

| Prediction | Plan A | Plan B |
| --- | --- | --- |
| When does the Ber lookup close, and why? | | |
| Can Ber reach the display at 500 ms? | | |
| When does the Bern lookup start? | | |
| Which replies reach the display, and when? | | |

**Change one condition.** Make the Ber lookup take 550 ms instead of 200 ms. Both screens now show the same replies. What should you record to distinguish the plans?

<details>
<summary>Instructor answers</summary>

| Observation | Plan A | Plan B |
| --- | --- | --- |
| Ber closes | Completes at 500 ms | Cancelled at 400 ms |
| Ber visible at 500 ms | Yes | No |
| Bern starts | 700 ms | 700 ms |
| Replies | Ber at 500 ms, Bern at 750 ms | Bern at 750 ms |

With the longer lookup, Ber would answer at 850 ms. Plan A disconnects it at 700 ms. Plan B still disconnects it at 400 ms. Both display only Bern at 750 ms. Record the lifetime of each lookup as well as the output values.

</details>

## Specification

**Given** a Ber lookup is active, **when** Bern arrives at 400 ms, **then** close the Ber connection at 400 ms. If the text stays unchanged, connect to the Bern lookup at 700 ms. Only its reply may reach the display.

> **The event that invalidates an ongoing computation determines where its cancellation policy must be applied.**

Test the principle by changing the schedule. An edit during the wait must also cancel the wait. Can the same choice cover both cases?

### Twelve questions for reasoning about RxJS

Use this table when two candidate workflows seem equally plausible. Pick a row that could reveal a difference.

| Principle | Question to ask in this example |
| --- | --- |
| Transformation | Which part of the input event becomes the query? |
| Composition | Which steps must belong to one edit? |
| Algebra | Would moving the wait across the switch preserve both replies and connection times? |
| State | Which piece of work must remain identifiable as the current one? |
| Time | From which event do we measure 300 ms? |
| Concurrency | How many lookups may remain connected for one reader? |
| Cancellation | Which event takes away an earlier reply’s permission to appear? |
| Lifetime | What happens to the timer if the reader leaves? |
| Topology | Where does the Branch begin and what belongs inside it? |
| Distribution | If a second reader joins, should the two share one lookup? |
| Parameterization | Is the pause fixed or chosen separately for each query? |
| Verification | Which trace would disprove our explanation even if the final screen looked right? |

### Derive the workflow

The input adapter can use `fromEvent` and `map` to supply a sequence of strings. Start here with those strings. Use `switchMap` where every edit is visible. Put both the 300 ms timer and the lookup inside that Branch. The timer supplies a single signal authorizing the lookup.

```ts
import { switchMap, timer, type Observable } from 'rxjs'

const searchAfterQuiet = (
  edits$: Observable<string>,
  search: (term: string) => Observable<string>
) =>
  edits$.pipe(
    switchMap(term =>
      timer(300).pipe(
        switchMap(() => search(term))
      )
    )
  )
```

Plan B puts the whole Branch under the control of the new edit. The outer switch closes the previous Branch. The inner switch receives one timer signal and connects to the chosen lookup. In Plan A, `debounceTime(300)` sits before `switchMap(search)`. The switch cannot react to the 400 ms edit until 700 ms.

The example has no sharing operator. Each reader gets its own wait and lookup. Leaving closes that reader’s active Branch. A real request stops only if its adapter and ownership allow it. Clearing a result already on screen is a separate display rule.

## Verification

**Predict three more runs before opening the tests.** Each starts from the original recording.

1. Move the Ber reply to any whole millisecond from 401 through 699. Does either plan ever change its decision inside this interval?
2. Move the Bern edit to 200 ms. Does the Ber lookup start?
3. Close the only display at 350 ms. Does it receive a completion message?

<details>
<summary>Instructor answers</summary>

1. In all 299 cases Plan A still admits Ber. Plan B closed Ber at 400 ms. The tests keep simultaneous events out of this comparison.
2. In Plan B the Bern edit cancels the pending timer. Only Bern starts, at 500 ms, and answers at 550 ms.
3. The display disconnects silently. In Plan B both the input and the active Ber lookup lose their connections at 350 ms.

</details>

Open the [300 ms tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/test/our-third-step.test.mjs) after completing the worksheet. Use the current [book repository](https://github.com/hansschenker/rxjs-deep-dive-book-gpt) with Node.js 22 or later. From its root, run the following commands.

```bash
npm ci
npm run build
node --test test/our-third-step.test.mjs
```

[Lesson 4](04-first-principles.md) uses a different recording and a 100 ms pause. Explain why the same placement still works. If a prediction fails, isolate one event, revise your rule and try another schedule. Write down the rule, the conditions under which it held and one trace that would contradict it. A test can disprove a rule. Passing the schedules we chose leaves other schedules open.

## Assignment · A fresh scramble

A snake moves right. Before the next tick the player presses **Up**, then **Left**. The first legal turn reserves the next move. A tick spends that reservation. Apply these seven steps.

1. **Identify responsibilities.** What does a key decide? What does a tick decide?
2. **Determine transformations.** Which inputs update memory and which produce a visible move?
3. **Select strategies and policies.** Decide what to do with a second key while a turn is reserved.
4. **Set parameters.** How many turns may be reserved? Which direction is forbidden?
5. **Derive the composition.** Draw the inputs, remembered state and output before naming operators.
6. **Explain each decision.** Why would the station finder’s latest-edit rule fail here?
7. **Verify independently.** Predict both moves for each recording below, then check them against the [Snake sample](../labs/video-course/01/01-1-snake.mts).

| Recording | First move | Second move |
| --- | --- | --- |
| Up, Left, tick, tick | | |
| Up, tick, Left, tick | | |

<details>
<summary>Instructor answers and follow-up</summary>

**Up, Up** in the first recording. Left arrives while Up is reserved and is ignored. Without another accepted turn, the snake continues Up. **Up, Left** in the second. The first tick uses the reservation, so Left is now a legal turn from Up. If the last key always won, the first recording would reverse the snake from Right to Left before it moved Up.

Merge the key and tick inputs if they arrive separately. Use `scan` to remember the current heading and an optional reserved turn. Select the states produced by ticks with `filter` and project their headings with `map`. Compare the [Module 01 checks](../labs/video-course/01/module.test.mts) and [run the samples](../video-course-outline.md#run-module-01).

The question that transfers is **“What may the next input change?”** Each edit replaces the station search. The snake keeps its first legal turn until the next tick.

</details>

## Where the research helps

The [Conceptual Foundations](https://github.com/hansschenker/rxjs-cf), [operator specifications](https://github.com/hansschenker/rxjs-operator-specs) and [teaching themes](09-theme-based-teaching.md) help us name the decisions. [Algebra](https://github.com/hansschenker/rxjs-algebra-of-programming) helps us question whether a rearrangement is safe. The [Reactive Knowledge Units](https://github.com/hansschenker/rxjs-rku) describe the available behaviors.

Our [Reactive Intention Model](https://github.com/hansschenker/rxjs-rim) and [Reactive Intention Language](https://github.com/hansschenker/rxjs-ril) help us record the request and its structure. [Reactive BDD](https://github.com/hansschenker/rxjs-bdd), [state machines](https://github.com/hansschenker/rxjs-operator-mealy-tuples) and tests let us check the predictions. The [RxJS Construction Engine](https://github.com/hansschenker/rxjs-cse) explores how to make this reasoning executable.

## Essential Statements

> **The first step teaches us how RxJS works. The second step teaches us what RxJS provides. The third step teaches us how to reason with RxJS.**

> **The objective of the third step is to discover the principles that transform reactive intentions into correct reactive computations.**

> **The ultimate test of understanding is the ability to derive a solution to a problem we have never encountered before.**

[Essential Statements 241–243 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#our-third-step) · [Series credits](../credits.md)
