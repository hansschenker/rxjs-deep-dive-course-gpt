# What Happens Next?

[Course](../README.md#what-happens-next) · [Illustrated guide (PDF)](../handouts/RxJS-What-Happens-Next.pdf) · [Download the RxJS Trace Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-26-29/RxJS-Trace-Lab.html) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt#what-happens-next)

*CF-26 through CF-29 · RxJS 7.8.2 · Hans Schenker and ChatGPT (OpenAI), AI co-author*

**Opening question** · Two printers show identical receipts. What would you have to observe to know whether both have already read ticket C?

Open the downloaded [HTML file](../labs/CF-26-29/RxJS-Trace-Lab.html) locally. It simulates the documented traces offline. The slider selects a recorded instant or step. **Replay** animates the steps at a teaching pace. Before switching a setting, ask learners to predict one observation that will change and one that will stay the same.

## 01 · Queue or pace

**Guide p. 2** · Freeze at 500 ms. Switch between **Queue** and **Pace**. Now select **Disconnect at 1,500 ms**. Which ticket can another clerk still read?

<details>
<summary>Reveal the reads</summary>

Only A produced a receipt. Both runs stop the simulated print of B. Queue read C at zero. Pace leaves C available because the read-and-print cycle for B never completed. Both printers allowed one active job.

</details>

## 02 · Who gets A?

**Guide p. 3** · Two clerks request one ticket each. Select **Hall registers first**. Predict the result for **Channel**, then switch to **RxJS share()**. What changes if the clerks are two displays?

<details>
<summary>Reveal the delivery rule</summary>

In this unbuffered js-csp example, Hall takes A and Desk learns that the channel closed. With one shared reader, both connected displays receive A at 10 ms and complete at 20 ms. Reversing registration changes the delivery order while preserving both recipients.

</details>

**Pause for the reading** · Page 4 asks who owns the running total when a second display joins late. Compare sharing before and after `scan`. Pages 5–6 give a test for claims about equivalent implementations. Agree on which values, times, connections and effects to compare.

## 03 · Reader lifetime

**Guide p. 7** · Move the slider to 15 ms. Change the order of `take(1)` and `delay(20)` at Desk. How many times has the reader started? Step forward to 20, 25 and 30 ms.

<details>
<summary>Reveal the second display</summary>

Taking first releases the reader at 10 ms. Hall starts a new reader at 15 ms and gets A at 25 ms. Delaying first keeps the original reader active. Hall joins it and gets B at 20 ms. Desk receives A at 30 ms either way. The second display exposes the lifetime difference.

</details>

## 04 · Apple Conveyor

**Guide pp. 8–9** · Choose **Composition**, **Activation** and **Execution** in turn. Which operator connects first? Which one handles the first reading? Compare **All labels** with **First label · take(1)**.

<details>
<summary>Reveal the remaining work</summary>

The description applies `filter` then `map`. The display connects through `map`, then `filter`, to the scale. During execution the inspector rejects 100 g and accepts 150 g. With `take(1)` the display completes and the scale never offers 200 g. The label and display are the remaining work for an accepted reading. This is where we can see the continuation.

</details>

**Closing question** · Choose one of the 25 Essential Statements on pages 10–11. Which observation from a replay supports it? What would you change to test its limits?

For further study, compare [CF-26 on backpressure](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-26.md), [CF-27 on communication](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-27.md), [CF-28 on equivalence](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-28.md) and [CF-29 on continuations](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-29.md).
