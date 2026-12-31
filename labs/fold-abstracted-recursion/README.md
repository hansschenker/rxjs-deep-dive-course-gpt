# When can we print 15 km?

[Lesson](../../lessons/fold-abstracted-recursion.md) · [Predictions and answers](../../lessons/fold-abstracted-recursion.md#worksheet) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fold-abstracted-recursion.md)

## Predict the results

[Download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fold-abstracted-recursion/Fold-Recursion-Lab.html) or open [Fold-Recursion-Lab.html](Fold-Recursion-Lab.html) from a local checkout. Choose an ending, predict both sequences and reveal the trace. Then show the initial zero. This browser exercise uses a small JavaScript model. The experiment below uses RxJS 7.8.2.

## Run the experiment

From the course repository root with Node.js 22 or later, run the following commands.

```bash
cd labs/fold-abstracted-recursion
npm ci
npm run demo
npm test
```

1. [Start with five laps](demo.mts). The synchronous source delivers 1, 2, 3, 4, 5 separately to each reader. A running display shows 1, 3, 6, 10, 15. A final receipt shows 15.
2. [Keep the same update rule](fold-abstracted-recursion.mts). The virtual clock now places the reports at 1, 3, 5, 7 and 9 ms. The display reaches 15 at 9 ms. Successful completion releases the receipt at 11 ms. Compare the empty, failed, cancelled and open runs.
3. Move the stop signal across `reduce`. Look for a 6 km receipt in only one of the two traces. Both readers complete at 6 ms.
4. [Read the tests](fold-abstracted-recursion.test.mjs). Check the five subscription windows for each of three readers, the empty event and 728 combinations of inputs and update rules. The last two tests use a shared stream of distance updates. A late screen first sees 3 km. A new group after early disconnection starts again at 0 km.

The demo's “reader leaves” and “ending observation” lines describe the test harness. Unsubscription sends no notification to the reader.

[Series credits](../../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
