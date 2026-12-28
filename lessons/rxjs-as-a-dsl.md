# RxJS as a DSL for composing reactive computations

[Course](../README.md) · [Lesson 2](02-linq.md) · [Pict and RxJS](pict-and-rxjs.md) · [Run the lab](../labs/dsl/README.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/79e821f9c2aa873d107fc1763a06398169179c06/chapters/02-linq.md#rxjs-as-a-language-for-composing-reactive-computations)

**Learning goal** · Given a requirement, write an Observable that meets it. Turn part of it into a reusable operator, then use the ticket desk’s own vocabulary to express two business rules.

## Intuition · Can we teach RxJS a new word?

A ticket clerk asks for one receipt showing the first two useful station searches. A search counts if at least two characters remain after trimming spaces. The clerk connects the printer before the first edit. The keyboard stays connected until 500 ms.

| Time | Edit | After trimming | Does it count? |
| --- | --- | --- | --- |
| 0 ms | `"B"` | B | No |
| 40 ms | `" Be "` | Be | Yes |
| 90 ms | `"Ber"` | Ber | Yes |
| 230 ms | `"Bern"` | Bern | Yes |

**Pause the recording at 40 ms.** Two edits have arrived. Should we print? When can we be certain that no later edit will change this receipt?

<details>
<summary>Reveal the receipt</summary>

At **90 ms** the third edit supplies the second match. The limit tells the collector that this reader has both matches. The collector issues one receipt with **Be and Ber**. The keyboard can keep producing edits.

</details>

Read the clerk’s request aloud. “First two useful searches” is a phrase we could use again. Can we give the phrase a name and put it wherever a single RxJS operator would fit?

## Why call RxJS a language?

A **domain-specific language** gives us words and rules for expressing decisions in a particular field. SQL expresses queries over relations. [Pict](pict-and-rxjs.md) expresses how pictures fit together. With RxJS, we express **how a computation reacts as values and signals arrive over time**. The station is the application domain. The reactions are the subject of the language.

RxJS is an **embedded** language. JavaScript supplies functions, names and expressions. TypeScript can check which pieces fit. We use both the ordinary functions of our application and the vocabulary of RxJS in the same expression.

| Part of the language | At the ticket desk |
| --- | --- |
| Expression | An Observable describes a sequence a reader can observe, such as edits or receipts. |
| Vocabulary | `map` transforms, `filter` selects, `take` limits and `toArray` collects until completion. |
| Application rules | Our functions say how to trim a search and what makes one useful. The clerk supplies the limit of two. |
| Composition | The order decides whether the limit counts edits or useful searches. |
| Execution | A subscription connects a reader. The source and its clock determine when edits arrive. Completion tells the collector when to print. |

A live keyboard may already be producing events when a reader connects. An on-demand source can start work for each new connection. An Observable can deliver values synchronously or asynchronously. In this lab a virtual clock fixes the times so we can reproduce every prediction.

## Specification · Two levels of composition

### Level 1 · Compose Observable descriptions

Start with a particular source. After each decision we have another Observable. We can connect a reader at any stage or continue building the description.

```ts
import { filter, map, pipe, take, toArray, type Observable } from 'rxjs'

const trim = (text: string) => text.trim()
const longEnough = (query: string) => query.length >= 2

const receiptFor = (edits$: Observable<string>) =>
  edits$.pipe(map(trim), filter(longEnough), take(2), toArray())
```

Follow the types. The first three steps each produce an `Observable<string>`. The last produces an `Observable<string[]>`. Calling `receiptFor(edits$)` describes the receipt. Connecting a reader with `subscribe` lets that reader receive it.

### Level 2 · Compose operators

Now set the keyboard aside. Combine the first three decisions into one operator, **`firstTwoMatches`**. It has no particular source. Here `edits$` is the station feed from [the lab](../labs/dsl/scenario.mts). We could reuse the same operator on a second search field.

```ts
const firstTwoMatches = pipe(map(trim), filter(longEnough), take(2))

const report$ = edits$.pipe(firstTwoMatches, toArray())
```

| Question | Expression | Result |
| --- | --- | --- |
| What can the clerk observe? | `edits$.pipe(firstTwoMatches, toArray())` | An Observable of receipts |
| What can we reuse? | `pipe(map(trim), filter(longEnough), take(2))` | An operator from a sequence of strings to a sequence of strings |

**Why does this work?** A pipeable operator of type `OperatorFunction<A, B>` is a function from `Observable<A>` to `Observable<B>`. Compose it with an operator from B to C and the result fits the same pattern, `OperatorFunction<A, C>`. Standalone `pipe` composes ordinary one-argument functions from left to right. Here those functions happen to be operators.

This is the connection to [Pict](pict-and-rxjs.md). A picture made from several pictures can fit into a larger picture. An operator made from several operators can fit into a larger workflow.

### What can we safely change?

For compatible operators `p` and `q`, `source$.pipe(p, q)` and `source$.pipe(pipe(p, q))` apply the same operations in the same order. We can **group and name** a phrase without changing its meaning. This is an equality of behavior. Two separately constructed Observables can be different JavaScript objects.

Can we also **exchange** two words? Move the limit before the filter. The types still fit. What exactly does the number two count now?

**Try a second source** · In [Higher-Order Functions and Combinators](higher-order-functions-and-combinators.md), we combine the queries with the display language. When the second query arrives, does the display stop listening to both sources?

## From RxJS to the language of a business

**RxJS gives us a language for describing, composing and executing reactive computations. By naming reusable compositions in the vocabulary of a business, we can build a domain-specific language for expressing that business’s scenarios.**

At the ticket desk, two colleagues disagree about closing time.

- **Clerk** · “Give me one receipt for **up to two** useful searches. If we close with just one, print that one.”
- **Auditor** · “I need **exactly two** useful searches on a receipt. If we close with just one, issue nothing.”

Both reject blank receipts. Neither wants to wait for closing time once two searches qualify. A repeated useful search counts again.

Now we can write the scenarios in the words they use. Read each line aloud.

```ts
const desk$ = edits$.pipe(usefulStationSearches, receiptForUpTo(2))
const audit$ = edits$.pipe(usefulStationSearches, receiptForExactly(2))
```

Suppose the input **completes at 70 ms** instead of continuing to Ber. What would each person see?

<details>
<summary>Compare the two business rules</summary>

| Same input for both readers | Clerk | Auditor |
| --- | --- | --- |
| Two useful edits arrive | Be and Ber at 90 ms | Be and Ber at 90 ms |
| Normal closing at 70 ms | Be at 70 ms | No receipt |
| Normal closing with no useful searches | No receipt | No receipt |
| Both readers disconnect at 70 ms | No receipt | No receipt |

The clerk’s short receipt depends on **normal completion**. Cancellation at the very same instant does something different. The auditor’s rule adds one condition to the clerk’s rule. In the example below, `isFull(size)` checks whether the receipt contains exactly `size` entries.

```ts
const receiptForExactly = (size: number) =>
  pipe(receiptForUpTo(size), filter(isFull(size)))
```

[Read the ticket desk vocabulary](../labs/dsl/ticket-desk.mts). The desk defines a useful search, a nonempty receipt and a full receipt. RxJS supplies the mechanism for selecting, limiting and collecting. Each receipt here is an array of search terms. Sending it to a physical printer belongs at the edge of the program.

</details>

**What did we build?** An Observable or an operator. **Whose vocabulary did we use?** RxJS speaks of filtering and completion. The ticket desk speaks of searches and receipts. We use operator composition to define the business vocabulary, then Observable composition to express a particular scenario. Both are ordinary, executable TypeScript.

**Try it with a colleague** · Change the auditor’s request to three searches. Predict the first instant at which the auditor can receive a full receipt, keeping the original four edits. Which part of the program needs to change?

## Verification · Predict the first difference

Return to the original `firstTwoMatches` report. For each variation write down the receipt, the time, how this reader’s connection ends and whether the keyboard must stop.

<details>
<summary>Compare predictions with the virtual clock</summary>

| Change | What this reader sees | Why |
| --- | --- | --- |
| Use the named operator or write all three steps inline | `["Be", "Ber"]` and completion at 90 ms | Grouping preserves the order. |
| Limit before filtering | `["Be"]` and completion at 40 ms | The rejected B consumed the first slot. |
| Disconnect at 70 ms | No receipt and no terminal notification | The reader cancels while the collector is waiting. |
| The source fails at 70 ms | An error at 70 ms, no receipt | The collector releases its array on normal completion. |
| Another reader joins at 50 ms | First reader prints at 90 ms. Second prints `["Ber", "Bern"]` at 230 ms. | The keyboard is live. Each subscription owns its counter and array. |

The keyboard continues for other readers when one reader reaches the limit or cancels. A source failure ends the feed itself. Naming the operator shares a rule. Sharing one execution requires a separate decision, such as placing `share()` after the collector for simultaneous readers.

</details>

[Run the lab tests](../labs/dsl/README.md) · [Read the assertions](../labs/dsl/dsl.test.mts)

## Assignment · What does Finish mean?

At the [apple packing station](principles.md#1-state), crates bring 2, 3 and 7 apples at 10, 20 and 30 ms. The last crate would be followed by completion at 40 ms. The clerk presses Finish at 25 ms. The button sends `false`. Each experiment starts with a private replay of the same inputs.

1. Write a requirement for **printing the total so far** and another for **closing the display immediately without printing**.
2. Sketch both using only `takeUntil(finish$)` and `reduce(sum, 0)`. Circle whoever receives completion from `takeUntil`, the reducer or the display.
3. Predict the output and the time the connection to the crates ends. Then [compare the two implementations](../labs/dsl/dsl.mts).

<details>
<summary>Check which side of the total receives Finish</summary>

| Order from source to display | At 25 ms |
| --- | --- |
| `takeUntil(finish$)` then `reduce(sum, 0)` | The reducer receives completion and sends **5**. The display completes. |
| `reduce(sum, 0)` then `takeUntil(finish$)` | The display completes. The reducer is disconnected and its pending total is discarded. |

Both connections to the crates end at 25 ms. Any value from the control source triggers `takeUntil`, including `false`. Completing that control source without a value would let the crates continue. The addition rule never changes.

</details>

## Apply the idea across the course

Each of the [five chapters](principles.md) adds a decision we can express in this language.

| Chapter | Question to ask before choosing an operator |
| --- | --- |
| [State](principles.md#1-state) | Does the clerk need a running total after each crate with `scan`, or a final total on completion with `reduce`? |
| [Transformation](principles.md#2-transformation) | Which function defines a useful query? Which values should the next step see? |
| [Concurrency](principles.md#3-concurrency) | If each query opens a lookup Branch, may work overlap, queue, be replaced, or be ignored while busy? |
| [Communication](principles.md#4-communication) | Do two displays need independent counters or the same live report? |
| [Lifecycle](principles.md#5-lifecycle) | Does Finish close the input to the total or the output to the reader? |

Choosing a Branch policy is a separate decision from grouping operators. In the [Earthquakes experiment](earthquakes.md), `mergeMap` allows overlap, `concatMap` queues work, `switchMap` disconnects the previous Branch and `exhaustMap` ignores new arrivals while busy. Any of these decisions can live inside a reusable operator.

For the [RxJS Construction Engine](https://github.com/hansschenker/rxjs-cse), the clerk’s request gives us a useful design test. Record what counts, choose the order, express it in RxJS, then check the result against a prediction made before writing code. “Two edits” and “two useful edits” have the same TypeScript input and output types. Only one matches the clerk’s intention at 40 ms.

## Source notes

The DSL interpretation and the two levels of composition are our way of explaining the API. Compare [Martin Fowler on domain-specific languages](https://martinfowler.com/bliki/DomainSpecificLanguage.html) and the [book discussion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/79e821f9c2aa873d107fc1763a06398169179c06/chapters/02-linq.md#rxjs-as-a-language-for-composing-reactive-computations).

Check the implementation in RxJS 7.8.2 · [OperatorFunction](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/types.ts#L26-L30) · [standalone pipe](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/pipe.ts#L78-L95) · [Observable.pipe](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts#L425-L428) · [toArray](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) · [takeUntil](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts)

## Essential Statements

> **RxJS is a domain-specific language for describing, composing and executing reactive computations.**

> **The Observable is the fundamental expression of the language. Operators provide its vocabulary. Composition gives the program its structure. Execution reveals its behavior.**

> **Learning RxJS means learning how to express reactive intentions through the composition of computational behaviors.**

[Read these statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#rxjs-as-a-dsl-for-composing-reactive-computations) · [Series credits](../credits.md)

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
