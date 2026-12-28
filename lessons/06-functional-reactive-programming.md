# 10 Rules for Functional Reactive Programming

[Course](../README.md) · [Module 06](../video-course-outline.md#module-06--composition-and-algebra) · [Three experiments](#worksheet--three-fizzbuzz-experiments) · [Download the offline lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fizz-buzz/FizzBuzz-Lab.html) · [Run the TypeScript](../labs/fizz-buzz/README.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/28caf83560fbb9435ec9afa7d45f7639244abc75/chapters/fizz-buzz.md)

*Companion to Modules 05–07 · RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

**Learning goal** · Given two readers of one workflow, explain what each reader receives, which state they share and whether an earlier result can change after delivery.

## Lecture · What does 15 mean?

Anna receives three numbers. For a multiple of 3 she says Fizz. For a multiple of 5 she says Buzz. For a multiple of both she says FizzBuzz. Otherwise she reads the number.

| Number | 3 | 5 | 15 |
| --- | --- | --- | --- |
| One answer | Fizz | Buzz | FizzBuzz |
| All answers so far | Fizz | Fizz, Buzz | Fizz, Buzz, FizzBuzz |

**Pause the recording.** Show only the number 15. Can you still fill in both rows below it? Which row needs the earlier answers?

The first row needs only the current number. A pure function can decide what 15 means. The second row needs the previous result as well. A pure function can decide that too, provided we give it the previous result.

Now slow the game down to one number per second. Which calculation has to change? Neither. We can change the source and keep both rules. That is the first distinction to make when reading a reactive workflow.

## Our ten rules

| # | Practice | How to apply it |
| ---: | --- | --- |
| 1 | Describe computations declaratively | Read the workflow aloud. Label each number, then keep the answers so far. Express that order with `pipe`. |
| 2 | Express business rules as pure functions | Test `fizzBuzz(15)` without a source, clock or display. Use `map` to apply it to each arrival. |
| 3 | Preserve previous values | Keep the first result. Inspect it again after the last delivery. Has it changed? |
| 4 | Make state transitions explicit | Give `scan` a starting value and a rule of the form `(previous, answer) => next`. Use `reduce` if only a closing report is needed. |
| 5 | Compose small, reusable functions | Name `map(fizzBuzz)` once. Use the same operator with three test numbers or the full game. |
| 6 | Separate configuration from application | Choose a divisor once with `divisibleBy(3)`. Apply the resulting predicate whenever a number arrives. |
| 7 | Treat time as an explicit dependency | Keep clock reads outside the rule. Use a timed source and a test scheduler when the time of delivery matters. |
| 8 | Isolate interaction with the outside world | Let a source adapter supply numbers. Let a reader print or render answers. Keep those effects out of the calculation. |
| 9 | Make concurrency and cancellation explicit | Decide what happens when a reader leaves. If each number starts more work, choose whether new arrivals may overlap, queue, replace it or be ignored while busy. |
| 10 | Make ownership and sharing explicit | Decide whether we want two games or two views of one game. If we share, choose what a late reader sees and when the source should stop. |

These are our working rules for RxJS. In [Tsoding’s JavaScript exercise](https://www.youtube.com/watch?v=pUN3algpvMs&t=101s), restrictions on loops, arrays, `if` and the number of arguments help learners explore another way of writing programs. We can ask a more useful question in a code review. **Can this function change anything somebody else can still observe?**

For instance, `n => ({ n, at: Date.now() })` fits on one line but reads a hidden clock. Passing the time in as a second argument makes the dependency visible. In [our inbox example](https://github.com/hansschenker/rxjs-cf/blob/main/examples/CF-30.mts#L31-L51), a loop builds a new list of messages ready to display. It leaves the earlier inbox intact.

## Worksheet · Three FizzBuzz experiments

Anna plays 3, 5, 15. She saves a reference to the first array she receives. Ben connects to the same description after Anna finishes. He plays 3, 5, 15 too. The source starts a new synchronous execution on each connection. No sharing operator is present.

Write down two predictions for each experiment. **How many answers does Ben receive in his first array? How many answers does Anna find in her first array after Ben finishes?**

[Download FizzBuzz-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fizz-buzz/FizzBuzz-Lab.html) and open it locally. The worksheet replays results measured by the [TypeScript lab](../labs/fizz-buzz/scenario.mts). Advance one delivery at a time. Stop on steps 1, 3, 4 and 6. Watch the length recorded at delivery and the contents of Anna’s saved array separately.

### Experiment 1 · One array for both readers

Create an empty array when describing the workflow. On each arrival, append the answer to that array and return it. Before Ben connects, has anyone emptied the array?

<details>
<summary>Check the two predictions</summary>

**Ben starts at 4. Anna’s first result ends at 6.** Each execution has a local variable for the current state. Initially both variables point to the same array. Anna’s last update changes what Ben starts with. Ben’s first update also changes what Anna can still see.

</details>

### Experiment 2 · One array per reader

Move the creation of the empty array inside the connection. Keep the update rule. Stop after Anna’s third number, before Ben has seen anything. Does her first result still contain just Fizz?

<details>
<summary>Check the two predictions</summary>

**Ben starts at 1. Anna’s first result ends at 3.** Ben gets a fresh array. Anna received three references to her own array. The second and third writes already changed the first result before Ben connected.

</details>

### Experiment 3 · One snapshot per update

Start with an empty array. On every arrival, return a new array containing the previous answers and the new one. Can both readers safely start from the same empty array now?

<details>
<summary>Check the two predictions and compare all three runs</summary>

**Ben starts at 1. Anna’s first result ends at 1.** Neither reader changes the initial array or a previously delivered result.

| History rule | Anna’s lengths at delivery | Ben’s lengths at delivery | Anna’s first result after both games |
| --- | --- | --- | --- |
| One array for both | 1, 2, 3 | 4, 5, 6 | Fizz, Buzz, FizzBuzz, Fizz, Buzz, FizzBuzz |
| One array per reader | 1, 2, 3 | 1, 2, 3 | Fizz, Buzz, FizzBuzz |
| One snapshot per update | 1, 2, 3 | 1, 2, 3 | Fizz |

Cover the last column. The final two experiments are now indistinguishable. What should a test retain to tell them apart?

</details>

## Read the code after the predictions

Read [the implementation](../labs/fizz-buzz/fizz-buzz.mts) from the business decision to the history rule. As a warm-up, try a variation on the number rule. A chosen divisor stays fixed while different numbers arrive. This is rule 6.

```ts
const divisibleBy = (divisor: number) => (n: number) => n % divisor === 0
const byThree = divisibleBy(3)
const byFive = divisibleBy(5)
```

Now connect the number rule to the three versions of history. Only the history rule changes. In the lab, each description gets two subscriptions.

```ts
import { of } from 'rxjs'
import {
  labelNumbers, reuseArray, reuseArrayPerReader, keepSnapshots, type History, type Answer
} from './fizz-buzz.mjs'

const answers$ = of(3, 5, 15).pipe(labelNumbers)
const both$ = reuseArray(answers$)
const perReader$ = reuseArrayPerReader(answers$)
const snapshots$ = keepSnapshots(answers$)
```

The first implementation calls `push` on the state it received. The second uses `defer` to build a fresh `scan` and array for each connection. The third makes the update itself safe.

```ts
const append = (previous: History, answer: Answer): History =>
  [...previous, answer]
```

Every answer in this example is a number or string. Spreading an array containing objects would still leave references to those objects. Copy the parts you change. For a display that needs only a count, keep just the count. Copying an ever-growing history costs more with each arrival.

## Assignment · Anna leaves after Fizz

Give Anna `take(1)`. Keep Ben’s game unchanged. Write down Ben’s three lengths and the final size of Anna’s first array for each experiment. Which mistake can this shorter test hide?

<details>
<summary>Compare with the measured results</summary>

| History rule | Ben’s three lengths | Final size of Anna’s first array |
| --- | --- | ---: |
| One array for both | 2, 3, 4 | 4 |
| One array per reader | 1, 2, 3 | 1 |
| One snapshot per update | 1, 2, 3 | 1 |

Closing Anna’s first connection prevents later deliveries to her. It cannot protect an object she already received. In experiment 2 she leaves too early to see a second update change her first result. A test with only one delivery misses that mistake.

</details>

### Two views of one game

The [last two tests](../labs/fizz-buzz/fizz-buzz.test.mts) put the input on a virtual clock. Each execution sends its three numbers at 1, 3 and 5 ms after it starts, then completes at 7 ms if still connected.

- **Private games.** Both readers start at 0 ms. Anna takes one answer. Her connection closes at 1 ms and Ben’s stays open until 7 ms.
- **Shared game.** Place `shareReplay({ bufferSize: 1, refCount: true })` after the snapshot update. Anna connects at 0 ms. Ben joins at 2 ms and immediately sees Fizz. Both see the second update at 3 ms. Anna leaves at 4 ms. Ben leaves at 5 ms before the scheduled third delivery. The last departure closes the one upstream connection.

The sharing decision determines which work the readers have in common. The update rule determines whether a saved result can change. Check both when you design a view of a live model.

## Verification

From the course repository, use Node.js 22 or later.

```bash
cd labs/fizz-buzz
npm ci
npm run demo
npm run demo -- --first-only
npm test
```

[Read the eleven checks](../labs/fizz-buzz/fizz-buzz.test.mts) · [Try the shared counter](CF-30-odersky.md#from-a-button-to-a-sequence-of-counts) · [Choose a concurrency policy](principles.md#3-concurrency)

## Sources

Tsoding’s [*Haskell for JavaScript programmers*](https://www.youtube.com/watch?v=pUN3algpvMs) supplies the original teaching exercise. Revisit [effects at 3:37](https://www.youtube.com/watch?v=pUN3algpvMs&t=217s), [currying at 5:09](https://www.youtube.com/watch?v=pUN3algpvMs&t=309s) and [the number rule at 13:50](https://www.youtube.com/watch?v=pUN3algpvMs&t=830s). The ten rules are our application of these ideas to RxJS. The three experiments extend the video’s FizzBuzz problem and reproduce [our book’s two-reader example](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/28caf83560fbb9435ec9afa7d45f7639244abc75/chapters/fizz-buzz.md).

In RxJS 7.8.2, follow [the seed passed to `scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts#L88-L95), [the state initialized for each connection](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scanInternals.ts#L21-L50), [the factory call inside `defer`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts#L50-L56) and [the sharing policy in `shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts).

## Essential Statements

> **Functional programming makes the transformation of values explicit. Reactive programming additionally makes their coordination over time explicit.**

> **A fresh subscription gives a computation the opportunity to start again. An immutable state transition preserves what has already happened.**

> **Business functions describe what a value means. RxJS operators describe how values participate in a computation.**

[Essential Statements 235–237 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#10-rules-for-functional-reactive-programming) · [Series credits](../credits.md)
