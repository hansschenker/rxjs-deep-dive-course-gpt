# Functional RxJS Programming · Station lab

[Course lesson](../../lessons/functional-rxjs-programming.md) · [Answers](../../lessons/functional-rxjs-programming.md#worksheet) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/functional-rxjs-programming.md)

## Predict

[Download Functional-RxJS-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/functional-rxjs-programming/Functional-RxJS-Lab.html) or open [the local worksheet](Functional-RxJS-Lab.html). Match the five levels of construction, predict the three workflows, then change the time Bern takes to respond. The offline exercise uses a teaching model. Its reading links work from the checkout.

## Verify with RxJS 7.8.2

From the course root with Node.js 22 or later, run the following commands.

```bash
cd labs/functional-rxjs-programming
npm ci
npm run demo
npm test
```

The [station program](functional-rxjs-programming.mts) contains the pure rule, factories and workflows. The [replay helpers](configuration-composition.mts) bring the relevant definitions from the [previous lab](../configuration-composition/README.md) into this standalone project. The [demo](demo.mts) owns the readers, virtual clocks and logging. All durations use virtual milliseconds.

| Run | Look for |
| --- | --- |
| State | B joins at 4 ms and receives 2 immediately. The second reset causes no change. |
| History | B receives a, b and c at 6 ms. The message source disconnects at 8 ms. |
| Slow Bern | Bern closes at 800 ms. Basel is the only result at 900 ms. |
| Fast Bern | Bern returns at 600 ms before Basel is accepted at 800 ms. |
| Throttle policies | The same burst yields a, c or both, according to the selected edges. |

The [tests](functional-rxjs-programming.test.mjs) group assertions by construction level. Begin with the pure update rule. At the pipeline level compare the output assertions with the subscription intervals. The latter distinguish cancellation from a request that simply produced no value.

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
