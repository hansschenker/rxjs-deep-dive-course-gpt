# Can Anna keep her first answer?

[Ten rules](../../lessons/06-functional-reactive-programming.md#our-ten-rules) · [Worksheet](../../lessons/06-functional-reactive-programming.md#worksheet--three-fizzbuzz-experiments) · [Course](../../README.md) · [Book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/28caf83560fbb9435ec9afa7d45f7639244abc75/chapters/fizz-buzz.md)

Anna and Ben play 3, 5, 15. Anna finishes first. She keeps the first array she receives. Ben connects to the same Observable and plays all three rounds. What does Anna see if she looks at her first result again?

## Replay the observations offline

[Download FizzBuzz-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/fizz-buzz/FizzBuzz-Lab.html) and open the file in a browser. Pick an experiment and predict how many answers Anna’s first array will contain after both games. Step through the six deliveries. Pay particular attention to the moment Ben joins.

The page replays measured results. It works without a server. To change the rules and run RxJS itself, use the TypeScript lab below.

## Run with RxJS 7.8.2

Use Node.js 22 or later. From the repository root run these commands.

```bash
cd labs/fizz-buzz
npm ci
npm run demo
npm run demo -- --first-only
npm test
```

The demo prints a row per delivery. The last column reports what Anna sees if she checks her **original** array at that instant. The second demo runs the assignment with Anna leaving after one answer.

| Experiment | What to watch | Implementation |
| --- | --- | --- |
| 1 · One array for both readers | Ben’s first length | `reuseArray` |
| 2 · One array per reader | Anna’s first result immediately before Ben starts | `reuseArrayPerReader` |
| 3 · One snapshot per update | All the results Anna saved | `keepSnapshots` |

- [The rules](fizz-buzz.mts) match the [book implementation](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/28caf83560fbb9435ec9afa7d45f7639244abc75/src/fizz-buzz.ts). Two deliberately unsafe versions make the differences visible.
- [The recorder](scenario.mts) holds on to Anna’s first array and copies its contents at each step. Taking only one copy at the beginning would conceal subsequent changes.
- [The demo](demo.mts) prints the observations separately from the rule that computes an answer.
- [The tests](fizz-buzz.test.mts) check values, array identity, two connection lifetimes and the early departure. The last two tests use virtual time.
- [The offline check](sync-lab.mjs) compares all three embedded traces with the executable experiments. After an intentional change to the traces, review the predictions, then run `npm run sync:lab` and `npm test`.
