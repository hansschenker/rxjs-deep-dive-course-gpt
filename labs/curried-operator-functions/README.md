# Curried RxJS OperatorFunctions · Which decision can we reuse?

[Lesson](../../lessons/curried-operator-functions.md) · [Predictions and answers](../../lessons/curried-operator-functions.md#worksheet) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/curried-operator-functions.md)

## Predict

Open [Curried-Operator-Functions-Lab.html](Curried-Operator-Functions-Lab.html) from a checkout, or [download the offline worksheet](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/curried-operator-functions/Curried-Operator-Functions-Lab.html). Try 10, 0 and no seed. Watch the number of updates. Then predict B's messages for each order of `share` and `take`. The browser worksheet is a teaching model. Use the local repository for its relative reading links.

## Run with RxJS 7.8.2

From the course root with Node.js 22 or later, run these commands.

```bash
cd labs/curried-operator-functions
npm ci
npm run demo
npm test
```

- [Configuration](curried-operator-functions.mts) keeps the update and the opening balance separate. The one-call adapter chooses a path according to the number of supplied settings.
- [Demo](demo.mts) prints the five balance sequences. Its virtual clock then records the messages, completions and upstream connection interval for both call styles and both operator orders.
- [Tests](curried-operator-functions.test.mjs) compare seeded and unseeded forms to native `scan`, count update calls and check cancellation, errors and connection lifetimes. Try a 4 ms cancellation. Look for the missing completion as well as the missing value.

In the two-reader run, A sees `a, b` both times. B sees `b, c` when each reader counts and only `b` when the connection counts. Check for a close at 5 ms and 3 ms respectively.

## Compare with the full project

The lab uses a small typed implementation of the relevant call forms over native RxJS. The [original code](https://github.com/hansschenker/rxjs-curried/blob/a106b7bcb11001e5edb0f7a86884633463b41539/examples/lesson.mjs) runs the same experiment using both package entry points. To run that version, follow the [project instructions](https://github.com/hansschenker/rxjs-curried/tree/a106b7bcb11001e5edb0f7a86884633463b41539#run-the-experiment). This lab needs no external checkout or unpublished npm dependency.

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
