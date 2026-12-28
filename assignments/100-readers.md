# Final assignment · Can 100 readers still get their messages?

[Principles of Reactive Programming in RxJS](../lessons/principles.md) · [Course outline](../course-outline.md#8-follow-demand-across-100-readers) · [Offline Retry Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Retry-Lab.html)

**Your decision** · A hundred inboxes lose access to their history at the same instant. Should everyone retry together, or should some readers wait a little longer? Choose a schedule that meets both a delivery deadline and a limit on demand.

## First follow one reader

At 50 ms Ayşe receives “Take the second one.” The two train options are missing. Her inbox holds that reply, **D43**, until the earlier direct messages D41 and D42 are available. A group conversation has its own position, so its next message **G2** can still appear.

| Virtual time | What happens |
| ---: | --- |
| 49 ms | Ayşe reconnects and starts reading history. |
| 50 ms | D43 arrives on the live connection. |
| 52 ms | The history read fails. Only the history Branch will retry. |
| 72 ms | The live group message G2 arrives. |
| 77 ms | With a 25 ms wait, the retry starts. |
| 80 ms | D41 supplies the first train option. |
| 81 ms | D42 supplies the second. The inbox can now show D43. |

The [original inbox run](../lessons/CF-30.md#5--retry-history) has **100 messages**. The [reader experiment](../labs/CF-30/CF-30.readers.mts) repeats that scenario for **100 independent copies of Ayşe’s inbox**. Each copy has its own state and one history retry. Their virtual clocks start together. The simulation has fixed service times and no shared server queue.

## Choose a schedule

Use **1, 2, 5 or 10** equal groups. The first group waits 25 ms after failure. Each successive group waits one more millisecond. A successful retry releases D43 four milliseconds after it starts. Count starts in each millisecond, including the first and last.

For this exercise, agree on the following limits before running the lab.

- **Demand** · At most 20 retries may start in any one millisecond.
- **Delivery** · All 100 readers must see D43 by 85 ms, including 85 ms.
- **Continuity** · Every reader must see G2 at 72 ms, even while history is unavailable.

Record your predictions. How many starts fit in the interval from the first possible retry to the last one that can meet the deadline?

| Groups | First and last retry (ms) | Peak starts per ms | Last D43 (ms) | Readers with D43 by 85 ms | G2 (ms) |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | | | | | |
| 2 | | | | | |
| 5 | | | | | |
| 10 | | | | | |

## Explain the decision through the five chapters

1. **State** · Which message is waiting, and what makes it safe to display? Identify the state held separately for each chat.
2. **Transformation** · Turn each reader’s display time into a yes or no for the deadline. Count the readers who qualify. Explain why an average could hide a missed deadline.
3. **Concurrency** · Compare the number of retry starts with the number of active reads. Can one number stand in for the other?
4. **Communication** · Trace the live group message and the history response to the inbox. Which input supplies D42? Which event releases D43?
5. **Lifecycle** · Disconnect Ayşe at 70 ms, before her retry starts. Predict what happens to the pending timer, her copy of G2 and Cem’s independent group display. Treat this as a separate run.

## Test the four system properties

Use the [Reactive Manifesto](https://www.reactivemanifesto.org/) to separate the observations you can make here from the system experiments you would still need.

| Property | Evidence to provide |
| --- | --- |
| **Responsive** | Count delivery by 85 ms for each schedule. Which readers pay for the smaller peak? |
| **Resilient** | Compare [unhandled failure](../lessons/CF-30.md#4--unhandled-error) with [retrying only history](../lessons/CF-30.md#5--retry-history). Record what Ayşe and Cem each see at 72 ms. |
| **Elastic** | Design a follow-up test. Raise and lower demand while recording worker count, queue depth and response time. What would show that available capacity actually changed? |
| **Message Driven** | Design a second follow-up. Send two addressed history requests with distinct IDs across an asynchronous mailbox. Reverse their replies and specify how to verify that each reaches its intended reader. |

## Verify your prediction

Download the [Retry Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Retry-Lab.html), open it locally and compare the four schedules. For the failure comparison, use the [Inbox Lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-30/Inbox-Lab.html). For the exact per-reader checks, start at the repository root with Node.js 22 or later.

```bash
cd labs/CF-30
npm ci --ignore-scripts
npm run demo:readers
npm test
```

The [reader tests](../labs/CF-30/CF-30.readers.test.mts) check the retry times and G2 for every reader. The [curriculum checks](../labs/CF-30/principles.test.mts) count replies delivered by the deadline. The [lifecycle tests](../labs/CF-30/CF-30.test.mts) exercise cancellation separately. The mailbox and worker experiments are design tasks.

**Hand in** your completed table, a recommendation justified by the two limits, one trace showing how failure or disconnection changes delivery, and one observation or proposed measurement for each system property. State which claims your evidence supports.

<details>
<summary>Instructor key · Compare the four schedules after you have chosen one</summary>

| Groups | Retry starts (ms) | Peak starts per ms | Last D43 (ms) | Readers with D43 by 85 ms | G2 for everyone (ms) |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | 77 | 100 | 81 | 100 | 72 |
| 2 | 77–78 | 50 | 82 | 100 | 72 |
| **5** | **77–81** | **20** | **85** | **100** | **72** |
| 10 | 77–86 | 10 | 90 | 50 | 72 |

**Choose five groups.** Work backwards from the deadline. The last acceptable start is 85 − 4 = 81 ms. The five available start times are 77, 78, 79, 80 and 81 ms. Each can take 20 readers. All five slots must be full to accommodate 100 readers.

Ten groups cut the peak from 100 to 10 but move the last D43 from 81 to 90 ms. Only the first five groups, or 50 readers, meet the deadline. Counting starts measures demand. Counting active reads also requires knowing when each read ends.

D42 fills the gap for the direct chat. G2 can arrive while D43 waits. An unhandled history error closes Ayşe’s inbox at 52 ms. Cem still sees G2. Retrying only history keeps both group displays active. If Ayşe leaves at 70 ms, her scheduled retry is cancelled and she misses G2. Cem’s connection remains open.

The runs measure client demand and message delivery. Demonstrating elasticity requires evidence that resources adapt as load changes. Demonstrating addressed asynchronous delivery requires checking the recipient and request ID at the mailbox boundary. A local Observable can deliver synchronously.

**Change one condition** · Move the deadline to 84 ms. Only four start times remain. At 20 starts per millisecond, at most 80 readers can meet the new deadline under these assumptions.

</details>

[Return to the five chapters](../lessons/principles.md) · [Study the simulated inbox](../labs/CF-30/CF-30.scenario.mts) · [Series credits](../credits.md)

**Hans Schenker, author · ChatGPT (OpenAI), AI co-author** · RxJS 7.8.2
