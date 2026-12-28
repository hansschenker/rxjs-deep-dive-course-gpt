# Higher-Order Functions and Combinators

[Course](../README.md) · [Two levels of composition](rxjs-as-a-dsl.md) · [Offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/dsl/Combinators-Lab.html) · [TypeScript lab](../labs/dsl/README.md#two-queries-three-pairs) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acbe8b7a7bb88cf9eb828fd2b87b25c65e7b5370/chapters/02-linq.md#is-a-combinator-always-a-higher-order-function)

**Learning goal** · Given a function, identify what it accepts and returns. Then explain which pieces it combines, if any. Use both questions to predict what a station display will show.

## Intuition · Can two queries produce three updates?

A traveller types **Bern**. The display pairs each matching query with the current language. It accepts the first two queries starting with **Ber**. After the second match, the traveller switches from German to French.

**Pause before the language change.** The display already shows Bern in German. Is it still listening for French? Write down which connection you think closed when the second match arrived.

We will build the rule in three steps. First combine tests, then operators, then Observable sequences.

## Lecture · Two questions about a function

1. **What does it accept or return?** A higher-order function accepts a function, returns a function, or does both. Look at its signature.
2. **What does it build?** In an embedded language we often call a function a combinator when it builds a larger expression from smaller pieces. Look at its role in the language.

### Build a rule from two rules

A predicate answers a yes-or-no question. Give `greaterThan` a number and it returns a new question we can ask of many values.

```ts
type Predicate<T> = (value: T) => boolean

const greaterThan = (limit: number): Predicate<number> =>
  value => value > limit

const greaterThan10 = greaterThan(10)
```

Which function is higher-order? `greaterThan` returns a function. The result, `greaterThan10`, takes a number and returns a Boolean. It is first-order.

Now ask whether a number is **positive and even**. We can supply the two tests separately and give their combination a name.

```ts
const and = <T,>(left: Predicate<T>, right: Predicate<T>): Predicate<T> =>
  value => left(value) && right(value)

const positive = greaterThan(0)
const even = (n: number) => n % 2 === 0
const positiveAndEven = and(positive, even)
const valid = and(positiveAndEven, greaterThan10)
```

`and` is both higher-order and a predicate combinator. It receives two functions and returns a function. Its result is another predicate, so it fits back into `and`. Try `10`, `11` and `12`. Which test rejects each of the first two?

<details>
<summary>Check the three decisions</summary>

10 is positive and even, but it does not exceed 10. For 11 the even test fails and `&&` skips the final test. Only 12 passes all three. Changing the threshold changes the rule without changing `and`.

</details>

### Build an operator from operators

Return to the station. `startingWith('Ber')` gives us a predicate on strings. `stationQueries` turns it into an operator. As in the [ticket desk lesson](rxjs-as-a-dsl.md), we trim spaces before applying the business rule.

```ts
import { combineLatest, filter, map, pipe, take } from 'rxjs'

const trim = (text: string) => text.trim()
const startingWith = (prefix: string): Predicate<string> =>
  query => query.startsWith(prefix)

const stationQueries = (accept: Predicate<string>) =>
  pipe(map(trim), filter(accept))

const matching = stationQueries(startingWith('Ber'))
const firstTwo = pipe(matching, take(2))
```

The standalone `pipe` accepts operator functions and returns one operator. It is both higher-order and a combinator. Applying `firstTwo` to a source gives an Observable of **strings**. A higher-order Observable would emit **Observables**.

### Build a display from two sequences

The keyboard supplies `edits$` and the language selector supplies `language$`. A display needs one value from each before it can show its first pair. After that, either input can change the pair.

```ts
const display$ = combineLatest([edits$.pipe(firstTwo), language$])
```

In this call `combineLatest` receives an array of Observables and returns an Observable. It combines sequences without accepting or returning a function. Other overloads can have different signatures.

| Function as used here | What goes in? | What comes out? | What does it do? |
| --- | --- | --- | --- |
| `greaterThan` | A threshold | A predicate | Parameterizes a rule |
| `and` | Two predicates | A predicate | Requires both tests to pass |
| Standalone `pipe` | Two operators | An operator | Applies decisions in order |
| `combineLatest` | Two Observables in an array | An Observable of pairs | Keeps the latest value from each input |

This is how the vocabulary of an embedded domain-specific language grows. A new predicate fits wherever a predicate belongs. A named operator fits into the next workflow. A combined Observable can supply another display.

### Parser combinators and Observable combinators

**Parser combinators build parsers. Observable combinators build Observables.** The useful question in both languages is “Can the result be used as the next building block?”

Imagine a ticket machine that reads a station code followed by a number. A parser for the letters `BER` and a parser for the digits `12` can be combined into one parser for `BER12`. That parser can then become part of a larger ticket parser.

Now put two keyboards beside the ticket machine. A clerk wants every edit from either keyboard. `merge(left$, right$)` gives the clerk one Observable. The combined edits can go straight into the same station rule we used for one keyboard.

| Vocabulary | What gets combined? | What can we reuse? |
| --- | --- | --- |
| Parser sequencing, shown as `sequence(code, number)` | Two parsers | A parser that reads the code and then the number |
| Observable combination, `merge(left$, right$)` | Two Observable sequences | An Observable that forwards arrivals from either source |
| Operator composition, `pipe(matching, take(2))` | Two operators | An operator that takes the first two matches |

The analogy concerns the shape of the result. In the parser example the second parser starts where the first stopped reading. With `merge`, both keyboards can contribute while connected. With `combineLatest`, a display needs a value from each source before it can form a pair.

**Where do pipeable operators fit?** `filter(accept)` is a unary Observable combinator. Give it one Observable and it returns another. `filter` itself is the higher-order function that creates that operator. This distinction tells us which pieces we can plug together.

**Try it aloud.** A clerk types Ber on the left and another types Bern on the right. If the same display applies `firstTwo` after merging, how many matches can it show? What changes if each keyboard gets its own `firstTwo` before merging?

<details>
<summary>Check the scope of the count</summary>

After merging there is one counter and at most two matches in total. Before merging there are two counters and at most four matches in total. With one match from each keyboard both arrangements show the same two names. A third matching edit on either keyboard distinguishes them.

</details>

## Worksheet · Two queries, three pairs

[Download the offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/dsl/Combinators-Lab.html) and open it in a browser, or [run the TypeScript experiment](../labs/dsl/README.md#two-queries-three-pairs). The replay illustrates the checked traces. The TypeScript runs RxJS 7.8.2 on a virtual clock.

Each run starts with one reader connected at 0 ms. The keyboard and language selector are live sources. Neither replays values to late readers. Each subscription to the display has its own counter and latest values. We have added no sharing operator.

| Time | Keyboard | Language |
| ---: | --- | --- |
| 0 ms | `"B"` | German (`de`) |
| 40 ms | `" Be "` | |
| 90 ms | `"Ber"` | |
| 230 ms | `"Bern"` | |
| 240 ms | | French (`fr`) |
| 300 ms | | Completes |
| 500 ms | Completes | |

Compare two descriptions. Move only the limit.

```ts
const countQueries$ = combineLatest([edits$.pipe(firstTwo), language$])
const countPairs$ = combineLatest([edits$.pipe(matching), language$]).pipe(take(2))
```

1. Which two edits pass the prefix test? When does the display first have both a query and a language?
2. At 230 ms, which connections close in each version?
3. At 240 ms, who can still see French? When does each display complete?

<details>
<summary>Reveal the two traces and the reason for the third pair</summary>

| Time | Count two queries | Count two display pairs |
| ---: | --- | --- |
| 90 ms | `['Ber', 'de']` | `['Ber', 'de']` |
| 230 ms | `['Bern', 'de']`. Keyboard connection closes. | `['Bern', 'de']`. Display completes and both connections close. |
| 240 ms | `['Bern', 'fr']` | Already closed |
| 300 ms | Language completes. Display completes. | Already closed |

When the limit counts queries, `combineLatest` remembers Bern after the query sequence completes. The language selector is still connected. French is enough to trigger the third pair. When the limit counts pairs, the second pair completes the whole display.

The keyboard itself can keep producing events for other readers. Both versions close their own keyboard connection at 230 ms.

</details>

## Assignment · Who saw German?

Keep the limit on queries. In one run, disconnect the reader at 235 ms. In another, keep the original reader and connect a second reader at 50 ms. Predict the values and completion notices before opening the [last two tests](../labs/dsl/combinators.test.mts).

<details>
<summary>Check cancellation and the late reader</summary>

At 235 ms the first reader has received both German pairs. Leaving closes its remaining language connection silently. It receives neither French nor a completion notice.

The reader joining at 50 ms missed German. It sees both matching queries, but its first language arrives only at 240 ms. Its only pair is `['Bern', 'fr']`. It receives completion at 300 ms.

</details>

**Recording cue** · Put two cards labelled *query* and *language* beside the display. At 230 ms turn over the keyboard connection card, leaving Bern visible. Pause. Change the language card to French. Replay with the limit after pairing and ask the viewer which cards to remove.

## Why another book may use the word differently

In lambda calculus a **combinator** is a closed expression. Every variable it uses is bound within the expression. Two familiar examples are the identity combinator **I** and the composition combinator **B**.

```ts
const identity = (x: number) => x
const compose = <B, C>(f: (b: B) => C) =>
  <A,>(g: (a: A) => B) => (x: A) => f(g(x))
```

At the type shown, `identity` is first-order. The expression for `compose` binds `f`, `g` and `x` itself and works with functions. Compare the order in `compose(f)(g)` with `pipe(g, f)`. Both apply `g` first.

## Source notes

- [Book, Chapter 2](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/acbe8b7a7bb88cf9eb828fd2b87b25c65e7b5370/chapters/02-linq.md#is-a-combinator-always-a-higher-order-function) supplies the station scenario. The second run changes which values the limit counts.
- [Cornell on higher-order functions](https://www.cs.cornell.edu/courses/cs312/2003sp/lectures/rec03.htm), [Peter Ljunglöf on parser combinators, section 2](https://gup.ub.gu.se/file/207636#page=5) and [The Lambda Calculus, section 2.2](https://plato.stanford.edu/entries/lambda-calculus/) explain the different uses of these terms.
- Inspect the RxJS 7.8.2 signatures and implementation for [pipe](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/pipe.ts), [combineLatest](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/combineLatest.ts) and [take](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts).

## Essential Statements

> **Higher-order functions allow us to parameterize behavior.**

> **Combinators allow us to construct behavior through composition.**

> **An embedded DSL emerges when we provide a vocabulary of domain-specific building blocks and combinators for composing them.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#higher-order-functions-and-combinators) · [Series credits](../credits.md)

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
