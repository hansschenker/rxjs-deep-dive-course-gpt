# Module 03 · From pull to push at Microsoft

Two readers write down B, Be, Ber and Bern. Both finish in the same turn. One asks the holder for a fifth card. The other never does. How could you tell which reader used an Observable?

[Course outline](../../video-course-outline.md#module-03--from-pull-to-push-at-microsoft) · [Lesson notes](../../lessons/03-rx-net.md) · [Run the examples](../../video-course-outline.md#run-module-03) · [Workplan](../../video-workplan.md#review-log)

| Video | Length | Try the TypeScript | English captions |
| --- | ---: | --- | --- |
| 03.1 · What changes when the producer takes the initiative? | 2:42 | [Trace both readers](../../labs/video-course/03/03-1-initiative.mts) | [SRT](03-1-initiative.en.srt) · [VTT](03-1-initiative.en.vtt) |
| 03.2 · What does an Observer hear? | 2:43 | [Compare the endings](../../labs/video-course/03/03-2-notifications.mts) | [SRT](03-2-notifications.en.srt) · [VTT](03-2-notifications.en.vtt) |
| 03.3 · One result or many over time? | 2:42 | [Run both jobs](../../labs/video-course/03/03-3-results.mts) | [SRT](03-3-results.en.srt) · [VTT](03-3-results.en.vtt) |

## Who takes the initiative?

In [Erik Meijer’s account](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf), the two ways of reading a sequence are duals. Follow one value through the .NET interfaces. The reader calls `MoveNext()` and reads `Current` if there is a value. With `IObservable<T>`, the reader supplies an `IObserver<T>` once. Now the source can call `OnNext` on the Observer. It can also report completion or failure.

The lab translates that question into RxJS 7.8.2. With `from(cards)`, all four values and completion arrive before `subscribe` returns. Insert `observeOn(clock, 10)` and the Observer hears the same five notifications at 10 ms. In both cases the array is read synchronously.

> **Pull and push tell us who initiates each delivery. The clock tells us when the value arrives.**

## Which stream ended?

Put the letter A on two screens. Use `materialize()` to read a log of the original notifications. An error record is itself an ordinary value in the recording stream.

| What the source did | Records | How the recording ends |
| --- | --- | --- |
| Sent A and completed | N, C | Completion |
| Sent A and failed | N, E | Completion after delivering E |
| Completed without a value | C | Completion |
| Sent A and stayed open | N | The reader unsubscribes without receiving an ending |

## When can the ticket print?

Job A supplies the fare. Job B supplies the platform. Each job emits once and completes successfully. The display and the printer each start their own copy of both jobs at virtual time zero. There is no shared execution.

| Job schedule | Display with `merge(a$, b$)` | Printer with `forkJoin([a$, b$])` |
| --- | --- | --- |
| B finishes first | B at 10 ms, A at 30 ms | [A, B] at 30 ms |
| A finishes first | A at 10 ms, B at 30 ms | [A, B] at 30 ms |
| B answers first and stays open | B at 10 ms, A at 30 ms | [A, B] at 50 ms |

B could still issue a correction at 30 ms. Only when B completes at 50 ms can the printer use its last answer. The [marble test](../../labs/video-course/03/module.test.mts) checks the two completion times. A separate test closes both subscriptions at 15 ms. Only B has reached the display and the printer issues no ticket.

## Rebuild the offline lab

The private edition is ready for local playback. The repository contains the scripts, captions, player generator, lab source and tests. It excludes the video masters. For the downloaded edition, extract the entire folder and open its index.html.

To assemble the player and lab from a checkout, choose a **new** destination outside the repository. From the course root with Node.js 22 or later, run the following in Bash.

```bash
node videos/03/assemble.mjs ../local-videos/Module-03
cd ../local-videos/Module-03/samples
npm ci
npm test
node build-browser.mjs
```

Open the generated samples/index.html to run the experiments. To watch the videos, put the private MP4s and matching poster JPGs beside the generated module index.html. Each file uses the same stem as its captions. See [editing notes](Production/README.md), [timed narration](Production/script.json), [scene source](Production/scene.py), [player generator](Production/build-player.mjs) and [chapter times](chapters.json).

## Local review

30 December 2026 · 8 min 7 s of playback. Production and offline review took about 19 minutes, including the fresh extraction. Writing the samples, recording and drawing the scenes overlapped. Public playback and physical-device checks are pending.

- All [13 new tests](../../labs/video-course/03/module.test.mts) and all 16 earlier tests passed with RxJS 7.8.2. The rebuilt player and lab matched the packaged versions.
- The [media check](Production/verify.py) decoded all three 1080p videos. Their 105 English subtitle cues matched both external formats. Each film contains seven chapters and a closing credit.
- Offline Chromium checks covered the 21 chapter jumps, transcript search and seeking, SRT and WebVTT import, caption controls, lab navigation and all eight prediction settings. Layout checks covered 11 viewport widths.

Next · [04.1 · How far did the mouse move?](../../video-course-outline.md#module-04--how-rx-reached-javascript)

Hans Schenker · Author and teaching direction  
ChatGPT (OpenAI) · AI co-author and production assistance
