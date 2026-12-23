# 4 · When does an answer become stale?

[Course](../README.md) · [Chapter 4, pages 14–19](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a08011a884689e44f6fd7ef0a1d34a1780767be0/chapters/04-first-principles.md) · [Full-size figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/a08011a884689e44f6fd7ef0a1d34a1780767be0/figures/when-ber-closes.svg)

**Learning goal** · Choose where cancellation belongs by identifying the event that invalidates a result. Verify the answer with a subscription trace.

## Return to the viewer’s decision

> Earlier I asked whether you would accept the Ber reply at 300 milliseconds. Imagine stopping the clock at that instant. What is the last search we started? Now look at the box. What did the traveller last type?

Write the answers on separate lines. The latest started lookup is Ber. The latest edit is Bern. State our chosen requirement. Every new edit retires the previous work immediately. A new lookup must still wait for 100 ms of quiet.

## Reveal one timeline at a time

Use the following figure from the book. Cover row B at first. During the explanation, distinguish the wait from the lookup. A wait can be cancelled before a lookup exists.

![The first policy delivers Ber at 300 ms. The second cancels it at 230 ms. Both deliver Bern at 380 ms.](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/a08011a884689e44f6fd7ef0a1d34a1780767be0/figures/when-ber-closes.svg)

| Point to | Ask the audience | Reveal |
| --- | --- | --- |
| 190 ms | Why can Ber start now? | The last edit was at 90. Its 100 ms wait has expired. |
| 230 ms | Which switch has received the new edit? | In A it is still waiting upstream. In B it reaches the outer switch directly. |
| 300 ms | Can Ber update the view? | A still accepts the reply. B closed the Branch at 230. |
| 330 and 380 ms | Did we lose the delay before starting Bern? | Both start Bern at 330 and deliver it at 380. |

## Show the code last

Open [the two workflows](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a08011a884689e44f6fd7ef0a1d34a1780767be0/src/station-search.ts). In `latestAfterSilence` trace the path from an edit to the switch. In `latestOnEdit` draw a box around the timer and its lookup. That whole box belongs to one edit. The outer switch can dispose of both.

Show demo section 4. Point to `230 ms cancel Ber`. A cancellation in our timer-backed example releases scheduled work. Real network teardown depends on the adapter. A reply already displayed requires a separate action to clear it.

## Give the viewer a harder test

Use the [equal-output test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a08011a884689e44f6fd7ef0a1d34a1780767be0/test/station-search.test.mjs). Let the Ber lookup take 240 ms again. Both workflows deliver only Bern at 380. One closes Ber at 330, the other at 230. Ask learners to name the test that would catch the difference before showing the Branch assertions.

> A screen recording can show us what appeared. It cannot tell us how long the old request stayed connected. For that, we have to watch the connection.

End with the [Part I credits](../credits.md). Preview the next chapter by asking whether a bicycle dispatcher and an accountant need the very same total at the same moment.
