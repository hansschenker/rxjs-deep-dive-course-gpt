# Two levels of composition at the ticket desk

[Read the lesson](../../lessons/rxjs-as-a-dsl.md) · [Business scenarios](../../lessons/rxjs-as-a-dsl.md#from-rxjs-to-the-language-of-a-business) · [Back to the course](../../README.md)

The clerk asks for **up to two** useful searches. The auditor asks for **exactly two**. Both agree when two matches arrive. How could a single change to the input reveal which program we are running?

## Run the experiment

Use Node.js 22 or later and npm. From the root of the course repository run these commands.

```sh
cd labs/dsl
npm ci
npm run demo
npm test
```

The demo and tests compile the TypeScript first. RxJS 7.8.2’s `TestScheduler` supplies virtual milliseconds. The lab needs no network or physical clock after installation.

## Read the files in this order

1. [Inputs](scenario.mts) · The live keyboard sends B, “ Be ”, Ber and Bern at 0, 40, 90 and 230 ms. The full feed completes at 500 ms. The crates and Finish button are private to each connection.
2. [Two uses of pipe](dsl.mts) · Standalone `pipe` groups decisions into `firstTwoMatches`. In [the demo](demo.mts), `edits$.pipe(firstTwoMatches, toArray())` describes one report.
3. [Ticket desk vocabulary](ticket-desk.mts) · Find the one extra condition in `receiptForExactly`. Both policies skip blank receipts. The shorter feed in the demo completes at 70 ms.
4. [Twelve tests](dsl.test.mts) · Check the receipt, its time, the terminal notification and when each connection ends. Each test has its own clock.

## Compare the traces

| Question | Observation |
| --- | --- |
| Can we name a group of operators? | Inline and grouped versions both send Be at 40 ms and Ber at 90 ms, then complete at 90 ms. |
| What if we count edits before checking them? | The receipt contains only Be at 40 ms. Counting matches gives Be and Ber at 90 ms. |
| What if the desk closes normally at 70 ms? | The clerk receives Be. The auditor receives no receipt. Both see completion. |
| What if a reader leaves at 70 ms? | That reader receives no receipt and no completion. A failure would send an error. |
| What if another reader joins at 50 ms? | It starts with a fresh counter and receives Ber and Bern at 230 ms. The live keyboard does not replay earlier edits. |
| What happens when Finish sends `false` at 25 ms? | Closing the input releases 5 apples. Closing the display discards the total. |

**One change to try** · Keep the full keyboard feed. Replace `receiptForExactly(2)` with `receiptForExactly(3)` in the first test. Predict the receipt and the auditor’s disconnection time before running it. The clerk’s prediction stays the same.

<details>
<summary>Check the amended expectation</summary>

The auditor receives `["Be", "Ber", "Bern"]` and completes at **230 ms**. Change the auditor’s expectation to `'230ms (x|)'` with that array as `x`, and the second connection to `'^ 229ms !'`. The clerk still disconnects at 90 ms.

</details>

## Two queries, three pairs

[Higher-Order Functions and Combinators](../../lessons/higher-order-functions-and-combinators.md) · [Download the offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/dsl/Combinators-Lab.html)

From this directory, run `npm ci` once. Then compare the two versions on separate virtual clocks.

```sh
npm run demo:combinators
npm test
```

1. Read [the predicates and both workflows](combinators.mts). The prefix is Ber. In which expression does the limit see a pair?
2. Run [the demo](combinators-demo.mts). Both displays receive Ber in German at 90 ms and Bern in German at 230 ms. Only the first sees Bern in French at 240 ms.
3. Read [nine tests](combinators.test.mts). The suite checks the results and connection times, including two keyboards, a second reader at 50 ms and cancellation at 235 ms. The same command runs the original twelve tests above.

| Limit | Keyboard disconnects | Language disconnects | Display completes |
| --- | ---: | ---: | ---: |
| Two matching queries | 230 ms | 300 ms | 300 ms |
| Two display pairs | 230 ms | 230 ms | 230 ms |

The [offline page](Combinators-Lab.html) replays the two reference runs. If you change the TypeScript, run the demo and tests to see the new results.

## Composable Behaviors

[Predict the missing name](../../lessons/composable-behaviors.md) · [Worksheet](../../lessons/composable-behaviors.md#worksheet) · [Read the trace code](composable-behaviors.mts) · [Eight checks](composable-behaviors.test.mts)

From this directory run `npm ci` once. Use `npm run demo:behaviors` for the six recorded runs and `npm test` for the full suite. Each run uses a fresh virtual clock and private lookups.

Follow **Bern** at 100 ms. When is the query projected? Does a connection start? Compare the two runs with only Ber on screen. Finally, let the only reader leave a queue at 120 ms. Look for the projected query that never starts in one run and the queued query that is never projected in another.

## Dependent generators

[Lesson](../../lessons/dependent-generators.md) · [Worksheet](../../lessons/dependent-generators.md#worksheet) · [TypeScript](dependent-generators.mts) · [Demo](dependent-generators-demo.mts) · [Eight checks](dependent-generators.test.mts)

From this directory use Node.js 22 or later. Run `npm ci` once, then `npm run demo:generators` and `npm test`.

1. Follow `x = 2`. The return range offers 2 and 3. Find both pairs in the ordered six-pair result.
2. Compare the synchronous and timed runs. Under which two policies does `(2,2)` arrive at 25 ms? Look at 30 ms to distinguish them.
3. Leave at 18 ms. Read `projected` and `connected` separately. Which queue holds a description for day 2 when the reader leaves?

The clock is virtual. Each row takes one pair per 10 ms tick. Each run starts fresh and shares no connections.
