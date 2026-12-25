# 4 · When does an answer become stale?

[Course](../README.md) · [Chapter 4, pages 25–32](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/chapters/04-first-principles.md) · [Full-size figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/6991f16191988ca409c34f686b61d63f1409ab2d/figures/when-ber-closes.svg)

**Learning goal** · Choose where cancellation belongs by identifying the event that invalidates a result. Verify the answer with a subscription trace. Then use [two levels of reactive computation](#a-two-level-teaching-model) to predict what a page will do next and which displays share the work.

## Return to the viewer’s decision

> Earlier I asked whether you would accept the Ber reply at 300 milliseconds. Imagine stopping the clock at that instant. What is the last search we started? Now look at the box. What did the traveller last type?

Write the answers on separate lines. The latest started lookup is Ber. The latest edit is Bern. State our chosen requirement. Every new edit retires the previous work immediately. A new lookup must still wait for 100 ms of quiet.

## Reveal one timeline at a time

Use the following figure from the reader’s lab on page 33. Cover row B at first. During the explanation, distinguish the wait from the lookup. A wait can be cancelled before a lookup exists.

![The first policy delivers Ber at 300 ms. The second cancels it at 230 ms. Both deliver Bern at 380 ms.](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/6991f16191988ca409c34f686b61d63f1409ab2d/figures/when-ber-closes.svg)

| Point to | Ask the audience | Reveal |
| --- | --- | --- |
| 190 ms | Why can Ber start now? | The last edit was at 90. Its 100 ms wait has expired. |
| 230 ms | Which switch has received the new edit? | In A it is still waiting upstream. In B it reaches the outer switch directly. |
| 300 ms | Can Ber update the view? | A still accepts the reply. B closed the Branch at 230. |
| 330 and 380 ms | Did we lose the delay before starting Bern? | Both start Bern at 330 and deliver it at 380. |

## Show the code last

Open [the two workflows](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/src/station-search.ts). In `latestAfterSilence` trace the path from an edit to the switch. In `latestOnEdit` draw a box around the timer and its lookup. That whole box belongs to one edit. The outer switch can dispose of both.

Show demo section 4. Point to `230 ms cancel Ber`. A cancellation in our timer-backed example releases scheduled work. Real network teardown depends on the adapter. A reply already displayed requires a separate action to clear it.

## Give the viewer a harder test

Return to page 29. Use the [equal-output test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/station-search.test.mjs). Let the Ber lookup take 240 ms again. Both workflows deliver only Bern at 380. One closes Ber at 330, the other at 230. Ask learners to name the test that would catch the difference before showing the Branch assertions.

> A screen recording can show us what appeared. It cannot tell us how long the old request stayed connected. For that, we have to watch the connection.

## A two-level teaching model

[Book, pages 30–32](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/chapters/04-first-principles.md#a-two-level-teaching-model) · [Pagination experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/src/pagination-demo.ts) · [Workflow](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/src/pagination.ts) · [Tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/pagination.test.mjs)

> We just watched two searches give the same answer after doing different amounts of work. Let’s see if we can spot that difference with a list of stations and a little number beside it.

**Before recording** · In the [book checkout](../README.md#prepare-the-demonstration-once), run `npm run demo:pagination`. The terminal prints all seven runs at once. Copy each block into a separate recording cue. Hide the titles, request lines and totals until the reveal. Each run starts a fresh virtual clock. Each request returns one page after 10 ms and completes unless it is cancelled. The letters A to E stand for station matches.

### Level 1 — Computational movement

**Line · Branch · Loop**

**Screen** · In run 1, cover the list and show only the badge. The list is still connected. Put `/first` on the desk at 0 ms. Turn over the first page at 10 ms. It contains A and B and points to `/middle`.

> I can do two things with this page. I can tell the traveller how many matches we have. I can also tell the station finder where to look next. Which part of the page answers each question?

Draw a **Line** from the accumulated matches to the badge and write **2**. Point to the request for `/first`. That **Branch** has delivered its page and closed. Follow the link back to the request step to draw the **Loop**. Open a new Branch for `/middle`. Its reply is due at 20 ms.

![Page one supplies A and B. Page two supplies C and D and points to /last. Predict the badge and the next request at 20 ms.](../figures/pagination-movement.svg)

**Pause at 20 ms.** Show C, D and the link to `/last` on the second page.

> What does the badge show, and which page do we request next?

Give the viewer time to write both answers. Reveal **4** and **`/last`** together. Keep the request counter covered. At 30 ms, turn over the last page. It contains E and `next: null`.

> Does E count? Yes. The badge reaches five. The missing link tells us to stop asking for pages. What would we do with an empty page that *did* carry a link?

Keep the count and follow the link. Save the [empty page test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/pagination.test.mjs#L58-L66) for the code walkthrough. Ask the viewer to name one fact that travels forward and one that determines the next step before moving on.

### Level 2 — Computational topology

**Line · Branch · Loop · Split · Join**

Uncover the list. Play only the list and count lines from runs 1 and 2, side by side. Both displays connect at 0 ms in each run. Keep the names of the runs hidden.

| Time | List in both runs | Badge in both runs |
| --- | --- | --- |
| 10 ms | A, B | 2 |
| 20 ms | A, B, C, D | 4 |
| 30 ms | A, B, C, D, E | 5 |

> How many times did we ask for the first page? What would you need to see to be sure?

**Reveal the connections.** Show the two `/first` lines in run 2 beside the single `/first` line in run 1. Count the requests. Run 1 made **three** and run 2 made **six**. Show the drawing for run 1. For run 2, draw two copies. Cross out the badge on the first copy and the list on the second. Each display now has its own set of requests.

![Search and Refresh meet at a Join. The current Branch follows page links in a Loop. A Split shares the accumulated matches with the list and the Line to the badge.](../figures/pagination-topology.svg)

At the **Join**, either Search or Refresh can supply the first address. Only Search fires in these two runs. At the **Split**, the list takes the accumulated matches and the badge counts them. Point out the difference between opening a request Branch and connecting a second display to a search already in progress.

### Change one connection at a time

**Runs 3 and 4 · Move the badge to 12 ms.** The list still connects at zero. Ask when the badge will first show two. Reveal the upper row first, then the lower one.

![A badge joining the list’s workflow sees 2, 4 and 5 at 12, 20 and 30 ms. A separate badge sees the same counts at 22, 32 and 42 ms.](../figures/pagination-replay.svg)

Run 3 replays the latest list immediately. In run 4, the badge starts its own first request at 12 ms and waits 10 ms. The experiment gives each new search subscription the starting address. With a live click at 0 ms, a separate badge arriving at 12 ms could miss the search altogether.

**Runs 5 and 6 · Close the list at 15 ms.** Freeze both runs while `/middle` is loading. Ask who can keep that request alive. In run 5 the list is alone. Show `cancel /middle` and the absence of a third request. In run 6 the badge joined at 12 ms. Hide the list and let the badge reach five.

**Run 7 · Refresh at 15 ms.** Reset the clock. Both displays stay connected. Refresh supplies `/other`, which returns X.

> Page two is still on its way. Will we ever ask for page three? When the new page arrives, will the list say A, B, X or just X?

Show the cancellation of `/middle` and the start of `/other` at 15 ms. There is no request for `/last`. The new list is **[X]** at 25 ms. The previous list stays visible until that reply arrives.

### Read the pipeline after the predictions

Open [`createResults`](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/src/pagination.ts#L17-L38). Keep the operators in view. Ask the viewer to point to the decision that explains each observation.

| Observation | Where to point |
| --- | --- |
| A refresh replaces the whole search. | `merge` admits either input. `switchMap` closes the old Branch, including its pending request. |
| Each page supplies matches and may start another request. | `expand(loadNextPage, 1)` forwards each page and follows its link, one projected request at a time. `EMPTY` supplies no successor. |
| Refresh starts a fresh list. | `scan(appendItems, initialItems)` lives inside the replaceable Branch. |
| The badge can join late and keep page two alive. | `shareReplay({ bufferSize: 1, refCount: true })` shares the latest list and releases active work when the last observer leaves. |
| Counting opens no extra request in run 1. | `map(countItems)` reads the length of the same shared list. |

Now show [where the two displays connect](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/src/pagination-demo.ts#L34-L45). Both arrangements use the same operators. In run 1, `badge` refers to `list`. In run 2, the badge gets a second instance from a separate call to `createResults`. Compare the [single subscription per page](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/pagination.test.mjs#L34-L44) with [two subscriptions per page](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/pagination.test.mjs#L151-L164).

Point to `of('/first')` as the reason the separate badge can start late. Return to the empty page test and find the link that keeps the Loop going. Remind viewers that a real request adapter must support cancellation for the underlying transfer to stop.

### Leave one prediction with the viewer

> Move only the accumulation step outside the switch. Refresh at 15 milliseconds again. Which matches survive?

Pause, then show the [two placements of the accumulator](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/6991f16191988ca409c34f686b61d63f1409ab2d/test/pagination.test.mjs#L89-L127). Outside the switch, the accumulator survives the refresh and the list becomes **[A, B, X]**. Inside, it starts fresh and the list becomes **[X]**. Invite viewers to run `npm test` in the book checkout and find both assertions.

**Closing card** · [Essential Statement 172](https://github.com/hansschenker/rxjs-cse-glossary/blob/cebdefcbcf5f958bb7f411da96ac2fa55d70ab7f/ESSENTIAL-STATEMENTS.md#computational-movement-and-topology)

> **Follow one result to understand movement. Follow the connections to understand who shares the work.**

End with the [Part I credits](../credits.md). Preview the next chapter by asking whether a bicycle dispatcher and an accountant need the very same total at the same moment.
