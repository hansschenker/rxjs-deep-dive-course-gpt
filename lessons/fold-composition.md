# Fold as Abstracted Recursion and Function Composition

[Course](../README.md) · [Level 1](../course-outline.md#1-pass-a-rule-to-another-function) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-composition/Fold-Composition-Lab.html) · [Run the lab](../labs/fold-composition/README.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-composition.md)

**Learning goal** · Look at the type of a fold’s answer and explain what it remembers. Predict which rule receives an input first, when a reader sees a result and which results survive an interrupted run.

[Previous lesson · Fold — Abstracted Recursion](fold-abstracted-recursion.md) uses numbers on the cards. This time each card carries a function.

## Intuition · Play two roles

Write **+1** on one card and **×2** on another. Reveal them in that order. Start with 3.

1. **Keep a number.** Each time a card appears, apply it to the number in your hand. Give the answer to a player who started with 3.
2. **Keep a function.** Start with a blank instruction sheet. Each time a card appears, put its instruction at the top, above any instructions already there. Now read the sheet from top to bottom, starting with 3.
3. A second player starts with 10. Which answer from the first round can you reuse directly? Which one depends on knowing the first player’s starting score?

**Teaching cue** · Ask someone to point to the first instruction the second player will follow. Keep the cards in arrival order on the desk and the instruction sheet beside them. You can see both orders at once.

## Specification · Find the missing pieces

Recall [Erik Meijer’s lesson on `foldr`](https://github.com/hansschenker/functional-programming-101-erik-meijer/blob/82a6c27e2589b9617297ed55cfc676b26104b975/lessons/015/README.md#one-recursion-many-meanings). Every nonempty list has a head and a tail. The fold handles the recursive call on the tail. We supply the empty answer and a step that combines the head with the answer for the tail.

| Task | Answer for `[]` | Combine the head with the answer for the tail |
| --- | --- | --- |
| Add the numbers | `0` | `x + answer` |
| Multiply the numbers | `1` | `x * answer` |
| Build a function | `id` | `f . answer` |

Read [the composition law](https://github.com/hansschenker/functional-programming-101-erik-meijer/blob/82a6c27e2589b9617297ed55cfc676b26104b975/lessons/016/README.md#laws-of-composition) aloud. Applying `f . g` to `x` means applying `f` to the result of `g x`. In `foldr (.) id [addOne, double]`, replace the list constructors to get `addOne . (double . id)`. Mark the rule that receives the starting score first.

Now let an Observable deliver the cards. Four readers subscribe at 0 ms. Each starts a private cold run on the same virtual clock. Nothing is shared. With two cards, the source sends the first at 1 ms and the second at 3 ms unless the reader has already unsubscribed.

| Reader | What it remembers | When it publishes |
| --- | --- | --- |
| A · `scan` | Current score, initially 3 | After each rule |
| A · `reduce` | Current score, initially 3 | On successful completion |
| B · `scan` | Combined rule, initially `id` | After each rule |
| B · `reduce` | Combined rule, initially `id` | On successful completion |

The B readers emit **functions**. The display applies each one to the original 3 so that you can compare all four results as numbers. A seeded `scan` waits for the first card before emitting.

## Worksheet

[Download the worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-composition/Fold-Composition-Lab.html) and open it in a browser, or work on paper. Leave the input at 3. Predict the last number seen by each reader. Choose **No value** when no number reaches that reader. Select **Reveal results** and use the trace to explain each difference.

| Cards | Ending | A last scan | A reduce | B last scan | B reduce |
| --- | --- | --- | --- | --- | --- |
| +1, ×2 | Complete at 5 ms | ? | ? | ? | ? |
| ×2, +1 | Complete at 5 ms | ? | ? | ? | ? |
| No cards | Complete at 5 ms | ? | ? | ? | ? |
| +1, ×2 | Error at 4 ms | ? | ? | ? | ? |
| +1, ×2 | Unsubscribe at 2 ms | ? | ? | ? | ? |

<details>
<summary>Check the predictions and explain the timing</summary>

| Run | A last scan | A reduce | B last scan | B reduce |
| --- | --- | --- | --- | --- |
| Original | 8 at 3 ms | 8 at 5 ms | 7 at 3 ms | 7 at 5 ms |
| Reversed | 7 at 3 ms | 7 at 5 ms | 8 at 3 ms | 8 at 5 ms |
| Empty | No value | 3 at 5 ms | No value | 3 at 5 ms |
| Error | 8 at 3 ms | No value | 7 at 3 ms | No value |
| Unsubscribe | 4 at 1 ms | No value | 4 at 1 ms | No value |

The first card gives both scans 4 in the original run. A then doubles 4. B builds `addOne . double` and applies it to 3. Its rule also works on 10, giving 21.

The empty run exposes the seeds. A’s reduction publishes 3 and B’s publishes `id`, which the display evaluates at 3. All four readers receive the error in the failed run. Their earlier previews have already arrived. Unsubscription at 2 ms prevents the second card from reaching any reader and produces no terminal notification.

</details>

## Verification · Change one decision

[Run the RxJS 7.8.2 tests](../labs/fold-composition/README.md). Look at [the two updates](../labs/fold-composition/fold-composition.mts). In `apply`, the incoming rule receives the previous score. In `compose`, it receives the original input first.

**Challenge** · Keep a reusable function and make it follow arrival order. Can you do that without buffering the cards or changing the subscription? Test it at both 3 and 10.

<details>
<summary>One solution and a check</summary>

Place the incoming rule after the work already recorded. Add this test to [fold-composition.test.mjs](../labs/fold-composition/fold-composition.test.mjs). It uses the existing test helpers and three additional named imports.

```js
import { reduce } from 'rxjs'
import { compose, id } from './dist/fold-composition.mjs'

test('A reusable function can apply rules in arrival order', async () => {
  const append = (soFar, next) => compose(next, soFar)
  const f = await lastValueFrom(of(addOne, double).pipe(reduce(append, id)))
  assert.deepEqual([f(3), f(10)], [8, 22])
})
```

Run `npm test` again. In [Haskell](../labs/fold-composition/FoldComposition.hs), the corresponding definition is `composeForward = foldl (flip (.)) id`. For a fixed pair of rules, RxJS `pipe(addOne, double)` also gives this order. The experiment lets the rules themselves arrive over time.

</details>

**Exit question** · If the source never completes, which reader can show the current score after each card? Would you keep a growing chain of functions if you only needed the running score for one player?

[Read the derivation and practical limits](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-composition.md) · [Try the earlier lesson on decisive events](fp101.md)

[Next lesson · Curried RxJS OperatorFunctions](curried-operator-functions.md) asks which decisions we can reuse before the source arrives.

## Essential Statements

> **Fold is structural recursion abstracted into a reusable higher-order function.**

> **The recursive structure determines how a computation progresses. The supplied operations determine what it computes.**

> **Function composition combines two functions into a new function. Folding over composition combines an entire sequence of functions into a new function.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#fold-as-abstracted-recursion-and-function-composition)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
