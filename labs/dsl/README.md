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
