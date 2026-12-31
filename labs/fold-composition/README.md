# Which rule goes first?

[Lesson and answers](../../lessons/fold-composition.md#worksheet) · [Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-composition/Fold-Composition-Lab.html) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-composition.md)

A source sends two functions, `addOne` and `double`. Starting at 3, applying them as they arrive gives 8. Composing them as `addOne . double` gives a function that returns 7 for input 3 and 21 for input 10.

## Predict in a browser

Open [Fold-Composition-Lab.html](Fold-Composition-Lab.html) locally. Choose an input, a rule order and an ending. Predict four numbers or select **No value**. Reveal the traces, then change just one setting. The worksheet runs offline and uses a small teaching model. The TypeScript experiment below runs RxJS itself.

## Run with RxJS 7.8.2

Use Node.js 22 or later. From the course repository root, run the following commands.

```bash
cd labs/fold-composition
npm ci
npm run demo
npm test
```

[The four readers](fold-composition.mts) use `scan` and `reduce` to retain either a score or a function. [The demo](demo.mts) applies each function to the original input for display. It prints nine runs on a virtual clock. Each reader starts an independent cold execution at 0 ms.

| Source event | Running score | Running rule shown at 3 | Final readers |
| --- | --- | --- | --- |
| 1 ms · add one | 4 | 4 | Waiting |
| 3 ms · double | 8 | 7 | Waiting |
| 5 ms · complete | Complete | Complete | 8 and 7, then complete |

The [tests](fold-composition.test.mjs) cover both rule orders and the empty source, each with completion at 5 ms, error at 4 ms or unsubscription at 2 ms. They check notifications and all 36 subscription windows. Other checks reuse a function, compare static pipelines and verify each prefix and final answer against independent calculations for 364 lists on five inputs.

## Compare with Haskell

From the same lab directory, use GHC with its standard libraries. The [Haskell example](FoldComposition.hs) runs independently of Node.js.

```bash
runghc FoldComposition.hs
ghci FoldComposition.hs
```

At the GHCi prompt, try these expressions.

```haskell
sumR [2,3,4]                                  -- 9
productR [2,3,4]                              -- 24
applyMany 3 [addOne, double]                   -- 8
map (composeMany [addOne, double]) [3,10]      -- [7,21]
map (buildLeft [addOne, double]) [3,10]        -- [7,21]
map (composeForward [addOne, double]) [3,10]   -- [8,22]
composeMany [] (3 :: Integer)                 -- 3
```

The Haskell check uses the same 1,820 list/input pairs as the TypeScript test. It compares the two ways to group composition and the two ways to order application. The RxJS tests also verify when readers get each answer and when their subscriptions close.

[Series credits](../../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
