# Why does the source still send d?

[Course lesson](../../lessons/configuration-composition.md) · [Worksheet and answers](../../lessons/configuration-composition.md#worksheet) · [Book chapter](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/configuration-composition.md)

## Predict the late reader’s history

[Download ShareReplay-Lab.html](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/configuration-composition/ShareReplay-Lab.html) or open [the worksheet](ShareReplay-Lab.html) from a local checkout. Choose six answers. Change the second buffer to one value and try again. The offline worksheet is a teaching model. Its relative links work in the checkout.

## Verify with RxJS 7.8.2

From the course root with Node.js 22 or later, run the following commands.

```bash
cd labs/configuration-composition
npm ci
npm run demo
npm test
```

The [three pipelines](configuration-composition.mts) receive fresh cold sources with identical schedules. The [demo](demo.mts) records the original source separately from the two readers. The observer upstream of sharing sees d even when neither display is listening, provided the source is still connected.

| Run | B at 4 ms | B at 5 ms | Source disconnects |
| --- | --- | --- | --- |
| `configured` | b | c | 6 ms |
| `chained` | a, b | c | 9 ms |
| `both bounded` | b | c | 9 ms |

The [tests](configuration-composition.test.mjs) check replay within one virtual millisecond, upstream subscription intervals, reconnection after a gap, completion and error. Try changing the first layer of `both bounded` to `shareReplay({ bufferSize: 1, refCount: true })`. Predict which lifetime assertion will change, then run the tests again.

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
