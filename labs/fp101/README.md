# When can we answer?

[Lesson and worksheet](../../lessons/fp101.md#worksheet) · [Download the offline exercise](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fp101/Decisive-Event-Lab.html) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/fp101.md)

Open the HTML file locally and predict when each subscription closes. Then check the predictions with the executable lab. The browser uses a fixed teaching model. The commands below use RxJS 7.8.2 and its virtual clock.

From this directory with Node.js 22 or later, run the following commands.

```bash
npm ci
npm run demo
npm test
```

[Five questions](fp101.mts) share a schedule in [the demo](demo.mts). Each question starts a separate cold subscription at 0 ms. Run one completes at 11 ms. Run two fails at 6 ms. Run three cancels the remaining subscriptions at 6 ms. Compare `member 2` with `reduce for 2`. Both read the same ticket at 3 ms. Which subscriber hears about it then?

The [seven tests](fp101.test.mjs) check outputs and 28 source subscription intervals, including an empty run, an early error, a source that stays open and numeric sorting with duplicates. The [extra ticket exercise](../../lessons/fp101.md#verification--change-one-card) adds three more intervals. Keep your expected outcomes independent of the functions under test.

Hans Schenker · Author and teaching direction · ChatGPT (OpenAI) · AI co-author
