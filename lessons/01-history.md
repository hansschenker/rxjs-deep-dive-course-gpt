# 1 · How did Berlin get back on the screen?

[Course](../README.md) · [Introduction · Our RxJS Journey](00-our-rxjs-journey.md) · [Chapter 1, pages 3–12](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/01-history-and-evolution.md) · [Next lesson](02-linq.md)

**Learning goal** · Explain why coordinating successful replies can be a separate job from finding the right stations.

## Open on the wrong answer

After [Our RxJS Journey](00-our-rxjs-journey.md), go straight to the station finder. For a standalone lesson, use the [series title card](../credits.md) and [short opening](../credits.md#opening-lesson-1-on-its-own).

Keep the text **Bern** fixed at the top of the screen. Below it, show Bern and Bern Wankdorf. Replace that list with one that includes Berlin. Leave the text box alone.

> Look at the text box. It still says Bern. If I told you that both requests succeeded, where would you look next?

Pause. Let the viewer name a possibility before showing the log. Make clear that the stations are our illustration. The running example labels replies with the query they answer.

## Reconstruct the event

| Reveal | Ask | Explain after the pause |
| --- | --- | --- |
| 190 ms · Ber starts | What has the traveller typed? | The last edit was Ber at 90 ms. The finder waited for 100 ms of quiet. |
| 230 ms · Bern is entered | Has the next lookup started? | The new waiting period has just begun. |
| 330 ms · Bern starts | Which request finishes first? | Give the two durations, 240 ms for Ber and 50 ms for Bern. |
| 380 ms and 430 ms | Which answer stays on screen? | Bern arrives first. Ber is allowed to replace it. |

Reveal section 1 of [the demo](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/demo.ts). Identify the two starts and the two replies. Point out that the log prints the work done by the workflow. The edit at 230 ms appears in the input schedule above it.

## Bring in the history

> An early Microsoft exercise asked programmers to solve much the same problem with a Wikipedia search. Its authors even described a debate about what a new request should do to the old one. Now imagine that each request dispatches a different parcel. Would you still want the second request to silence the first?

Show the historical table on page 4. Introduce LINQ’s query vocabulary, the Microsoft Rx team’s move to push delivery and the early JavaScript implementation. Use page 11 to distinguish the older API, the version 5 rewrite and pipeable operators in 5.5. Page 12 links to 24 of Matthew Podwysocki’s early articles. Point out *Composing Callbacks* as a preview of Lesson 3.

## Leave one question open

What if Ber comes back at 300 ms? The last edit has happened. The next search has yet to begin. Ask learners to write down whether they would display the reply. Keep that answer for Lesson 4.
