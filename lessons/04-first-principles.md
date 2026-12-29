# 4 · When does an answer become stale?

[Course](../README.md) · [Chapter 4, pages 25–35](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/04-first-principles.md) · [Full-size figure](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/d0382e9e790d0296c0a4afe044f485b137c82a83/figures/when-ber-closes.svg)

**Learning goal** · Choose where cancellation belongs by identifying the event that invalidates a result. Verify the answer with a subscription trace. Then use [two levels of reactive computation](#a-two-level-teaching-model) to predict what a page will do next and which displays share the work. In the [three-level model](#a-three-level-teaching-model), compare four flattening policies and decide who owns a shared station search. Use the [Practical RxJS Operator Naming Scheme](#practical-rxjs-operator-naming-scheme) to predict what changes when one word changes.

## Return to the viewer’s decision

> Earlier I asked whether you would accept the Ber reply at 300 milliseconds. Imagine stopping the clock at that instant. What is the last search we started? Now look at the box. What did the traveller last type?

Write the answers on separate lines. The latest started lookup is Ber. The latest edit is Bern. State our chosen requirement. Every new edit retires the previous work immediately. A new lookup must still wait for 100 ms of quiet.

## Reveal one timeline at a time

Use the following figure from the reader’s lab on page 36. Cover row B at first. During the explanation, distinguish the wait from the lookup. A wait can be cancelled before a lookup exists.

![The first policy delivers Ber at 300 ms. The second cancels it at 230 ms. Both deliver Bern at 380 ms.](https://raw.githubusercontent.com/hansschenker/rxjs-deep-dive-book-gpt/d0382e9e790d0296c0a4afe044f485b137c82a83/figures/when-ber-closes.svg)

| Point to | Ask the audience | Reveal |
| --- | --- | --- |
| 190 ms | Why can Ber start now? | The last edit was at 90. Its 100 ms wait has expired. |
| 230 ms | Which switch has received the new edit? | In A it is still waiting upstream. In B it reaches the outer switch directly. |
| 300 ms | Can Ber update the view? | A still accepts the reply. B closed the Branch at 230. |
| 330 and 380 ms | Did we lose the delay before starting Bern? | Both start Bern at 330 and deliver it at 380. |

## Show the code last

Open [the two workflows](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-search.ts). In `latestAfterSilence` trace the path from an edit to the switch. In `latestOnEdit` draw a box around the timer and its lookup. That whole box belongs to one edit. The outer switch can dispose of both.

Show demo section 4. Point to `230 ms cancel Ber`. A cancellation in our timer-backed example releases scheduled work. Real network teardown depends on the adapter. A reply already displayed requires a separate action to clear it.

## Give the viewer a harder test

Return to page 29. Use the [equal-output test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/station-search.test.mjs). Let the Ber lookup take 240 ms again. Both workflows deliver only Bern at 380. One closes Ber at 330, the other at 230. Ask learners to name the test that would catch the difference before showing the Branch assertions.

> A screen recording can show us what appeared. It cannot tell us how long the old request stayed connected. For that, we have to watch the connection.

## A two-level teaching model

[Book, pages 30–32](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/04-first-principles.md#a-two-level-teaching-model) · [Pagination experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination-demo.ts) · [Workflow](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination.ts) · [Tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/pagination.test.mjs)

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

Keep the count and follow the link. Save the [empty page test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/pagination.test.mjs#L58-L66) for the code walkthrough. Ask the viewer to name one fact that travels forward and one that determines the next step before moving on.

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

Open [`createResults`](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination.ts#L17-L38). Keep the operators in view. Ask the viewer to point to the decision that explains each observation.

| Observation | Where to point |
| --- | --- |
| A refresh replaces the whole search. | `merge` admits either input. `switchMap` closes the old Branch, including its pending request. |
| Each page supplies matches and may start another request. | `expand(loadNextPage, 1)` forwards each page and follows its link, one projected request at a time. `EMPTY` supplies no successor. |
| Refresh starts a fresh list. | `scan(appendItems, initialItems)` lives inside the replaceable Branch. |
| The badge can join late and keep page two alive. | `shareReplay({ bufferSize: 1, refCount: true })` shares the latest list and releases active work when the last observer leaves. |
| Counting opens no extra request in run 1. | `map(countItems)` reads the length of the same shared list. |

Now show [where the two displays connect](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/pagination-demo.ts#L34-L45). Both arrangements use the same operators. In run 1, `badge` refers to `list`. In run 2, the badge gets a second instance from a separate call to `createResults`. Compare the [single subscription per page](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/pagination.test.mjs#L34-L44) with [two subscriptions per page](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/pagination.test.mjs#L151-L164).

Point to `of('/first')` as the reason the separate badge can start late. Return to the empty page test and find the link that keeps the Loop going. Remind viewers that a real request adapter must support cancellation for the underlying transfer to stop.

### Leave one prediction with the viewer

> Move only the accumulation step outside the switch. Refresh at 15 milliseconds again. Which matches survive?

Pause, then show the [two placements of the accumulator](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/pagination.test.mjs#L89-L127). Outside the switch, the accumulator survives the refresh and the list becomes **[A, B, X]**. Inside, it starts fresh and the list becomes **[X]**. Invite viewers to run `npm test` in the book checkout and find both assertions.

**Transition card** · [Essential Statement 172](https://github.com/hansschenker/rxjs-cse-glossary/blob/cebdefcbcf5f958bb7f411da96ac2fa55d70ab7f/ESSENTIAL-STATEMENTS.md#computational-movement-and-topology)

> **Follow one result to understand movement. Follow the connections to understand who shares the work.**

## A three-level teaching model

[Book, pages 33–35](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/04-first-principles.md#a-three-level-teaching-model) · [Six runs](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening-demo.ts) · [Workflows](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening.ts) · [Tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs) · [Examples gallery](https://github.com/hansschenker/rxjs-examples/blob/7f03671b43c2fe8985481342d33f9c407060ee6d/README.md#three-levels-of-reactive-learning)

**Presenter setup** · Run `npm run demo:flattening` in the [book checkout](../README.md#prepare-the-demonstration-once). Split the output at the six titles. Keep the titles and the operator names covered until the predictions are in. Use [04.4](../figures/flattening-question.svg) for the question and [04.5](../figures/flattening-policies.svg) for the reveal.

> We used two ways to read a workflow. We followed a result and we followed its connections. Now let’s use both to learn from one search. First we’ll watch it. Then we’ll change a rule. Finally we’ll decide what should happen when a traveller closes the list.

### Level 1 — Reactive Examples

**Screen · 04.4** · Reset the clock. These are two requests that have already reached the search. Set aside the earlier wait for quiet. Each lookup needs the time on its card **from the moment it starts**.

![A arrives at zero and needs 300 ms. B arrives at 100 ms and needs 50 ms. Does B start now? May A still reply?](../figures/flattening-question.svg)

> The traveller wants suggestions for the latest request. Ber is still running. Here comes the last letter of Bern. What has to happen right now? What will we see 50 milliseconds later?

**Pause for a prediction.** Show only `150 ms  reply B · Bern` from run 2. Ask whether that line proves the earlier search was cancelled. Now uncover `0 ms  start A`, `100 ms  cancel A` and `100 ms  start B`. Advance to 300 ms. There is no second reply.

**Transition** · Play just the first reply of run 1. It is the very same line.

> Could Berlin still come back in this run? How would you find out before 300 milliseconds?

### Level 2 — Reactive Experiments

**Hold the input fixed.** Keep 04.4 on screen. The input ends at 101 ms. Read out the four rules in the first column below. For each, give the viewer time to write down when B starts and which replies they expect. Remind them they may write “never”.

**Reveal · 04.5** · Start at the dotted line. Uncover one row at a time as you play runs 1–4. Point to a connection before tracing it to a reply.

![The four timelines distinguish overlap, cancellation at 100 ms, waiting until 300 ms and a request that never starts.](../figures/flattening-policies.svg)

| Rule | Where to point | Answer to reveal |
| --- | --- | --- |
| Allow overlap · `mergeMap` | Two solid lines after 100 ms | B replies at 150 ms. A can still replace it at 300 ms. |
| Only latest · `switchMap` | The cross on A at 100 ms | B starts immediately. Its reply at 150 ms is the only one. |
| Queue · `concatMap` | The dashed line before B starts | A replies and completes at 300 ms. B then takes 50 ms and replies at 350 ms. |
| Ignore while busy · `exhaustMap` | The barred circle at B’s arrival | Only A replies at 300 ms. B never connects. |

> When we say “B was slow”, are we timing the lookup or the wait to get started?

Trace 200 ms of waiting and 50 ms of work in run 3. Compare the `input complete` line at 101 ms with `result complete` at 350 ms. The queue still has a job to do. In run 2 the cancelled timer releases its scheduled work. With a real network call, what stops beyond the connection depends on the adapter.

**Change just the timing.** Move B to 400 ms and end the input at 401 ms. Hide the operator labels.

> I get A at 300 milliseconds and B at 450. Can you name the rule?

All four fit. A has finished when B arrives. Ask the viewer to design an input that would distinguish the four again. Accept any arrival strictly between 0 and 300 ms that makes the replies distinguishable, such as 200 ms.

**Change when the work begins.** Keep B at 100 ms and its duration at 50 ms. Suppose a service starts the lookup immediately and saves the answer for a later connection. Can the display still show A first? Use [the Earthquakes worksheet](earthquakes.md#worksheet--four-observations) to separate the start of work from the start of observation. Then [add a third report](earthquakes.md#assignment-for-a-third-report).

#### Practical RxJS Operator Naming Scheme

[Open the interactive teaching tool](https://netxpert.ch/rxjs-operator-renaming/) · [Read the example in Chapter 4](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#practical-rxjs-operator-naming-scheme) · [Presenter’s reference](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/naming-lessons.md)

**Screen** · Bring back the four timelines in 04.5 with B at 100 ms. Cover `Map` in each operator name. Point to the moment when B arrives while A is active.

> Which word tells you that A may still reply alongside B? Which word tells you that A loses its connection?

Uncover `mergeMap` and `switchMap`. The **Behavioral Root** can be a strategy such as `merge` or an action such as `take`. A family helps us group operators. The root gives the reader a first prediction.

**Show the formula one part at a time.** The brackets mean optional. Keep the actual argument outside the name.

> **Operator Name = Behavioral Root + [Explicit Behavioral Modifier] + [Explicit Input Form]**

**Pause before each reveal.** Use the cards for the first three steps. In the last step, search for the proposed name and read the original RxJS spelling in the left column.

| Open in the browser | Ask before revealing | Answer to listen for |
| --- | --- | --- |
| [62 Behavioral Roots](https://netxpert.ch/rxjs-operator-renaming/#root) | Start with `map`. If we double 1, 2 and 3, how many values arrive? Select **Show the result**, then try `take`. | `map` delivers 2, 4, 6. The `take(2)` example delivers 1, 2 and finishes early. |
| [14 Modifiers](https://netxpert.ch/rxjs-operator-renaming/#modifier) | Select `Last`. If A, B and C have arrived, can we release the final two while the source stays open? | Another value might still arrive. Completion releases B and C separately. |
| [16 Input Forms](https://netxpert.ch/rxjs-operator-renaming/#form) | Compare `Signal` and `When`. Do I hand you the Save sequence or a function that supplies one? | `Signal` takes the Control Source directly. `When` takes a factory or selector. |
| [114-name Naming Test](https://netxpert.ch/rxjs-operator-renaming/#test) | Search for `takeLastCount`. Which part tells us what the 2 measures? | `Count` means two values. The original RxJS call is `takeLast(2)`. |

**Try it away from the screen.** Lay out three edit cards. This time we are watching the edits themselves. Play **Be** at 0 ms, **Ber** at 100 ms and **Bern** at 200 ms. Hold back a fourth card marked **complete**.

> One observer asks for `takeCount(2)`. Another asks for `takeLastCount(2)`. At 250 milliseconds, what has each observer received? What would change if the second observer left now?

**Reveal** · The first received **Be** and **Ber** and finished at 100 ms. The second is still waiting. If that observer leaves now, neither retained edit reaches them. Replay the ending with the observer still connected. Turn over **complete** at 300 ms. Hand over **Ber** and **Bern** one at a time, then announce completion.

**Show the RxJS spelling last.** The right column of the Naming Test contains teaching proposals. Use the left column for code. Replay the recording separately for each subscription.

```typescript
import { take, takeLast } from 'rxjs'

const firstTwo$ = edits$.pipe(take(2))
const lastTwo$ = edits$.pipe(takeLast(2))
```

**One more prediction** · Search for `bufferSignal` in the Naming Test. Its RxJS spelling is `buffer`. Both `buffer(save$)` and `bufferWhen(() => save$)` release a Batch on each Save. After two Save clicks, while the source stays open, how many times has each connected to the same live Save sequence? Reveal **one** and **three**. The factory runs at the start and after each click. [Check the control connections](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/scripts/predictions.test.mjs#L82-L96).

**Try the next naming exercise.** In [Composable Behaviors](composable-behaviors.md), keep `All` visible whenever the reader receives replies from Branches. Cover one cell and reconstruct the name. Compare [value-based](composable-behaviors.md#value-based-operators) and [time-based](composable-behaviors.md#time-based-operators) operators, then [check the projection log](composable-behaviors.md#verification).

**Return to the four timelines.** The test keeps `mergeMap` and `mergeAll`. In the first, a projection describes a Branch for each admitted query. The source supplies Branches in the second. Both flatten. Now ask who keeps the selected Branch alive when a display closes.

[Essential Statement 210](https://github.com/hansschenker/rxjs-cse-glossary/blob/15e36b32c2ae84525101689b85827c84b50e07bd/ESSENTIAL-STATEMENTS.md#practical-rxjs-operator-naming-scheme) · [The complete Naming Test](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/practical-naming.md#naming-test)

### Level 3 — Reactive Applications

**Screen · Runs 5 and 6** · Restore B to 100 ms. Ask the audience to choose the rule for station suggestions. Use **only latest**. Put the list and the count badge side by side. Each reads one shared model. Explain the two zeros at the beginning by showing the idle model followed by the model for loading Ber. Loading Bern clears the list again.

> At 120 milliseconds I close the list. The badge is still on screen. The search needs 30 more milliseconds. Who gets to decide whether it finishes?

Freeze both runs just before the list closes. Invite the viewer to write the last line for each run.

| Run | At 120 ms | What to show next |
| --- | --- | --- |
| 5 · Close the list | Keep the badge connected. | At 150 ms the badge shows **2** and completes. The matches are Bern and Bern Wankdorf. |
| 6 · Close both | Disconnect the badge too. | Reveal `120 ms  cancel B · Bern`. There is no reply or completion for either view. |

**Show the code last.** Open the [four policies](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening.ts#L7-L15). Ask which single choice changed. Then open [the station finder](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/flattening.ts#L32-L64). Follow the actions from `load` through the pure `update` function. Point to `scan` for memory and `shareReplay` before the Split for ownership. The first view activates the search. The last view to leave releases active work.

**Verify** · Run `npm test`. Show the [Branch lifetimes](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs#L12-L46) and the [two view arrangements](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs#L75-L90). Ask what would happen if Bern failed and the traveller tried Zürich. In the [recovery test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs#L104-L126), recovery belongs to the individual lookup. The next request still finds Zürich HB. Finish with the [four identical answers when the requests no longer overlap](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs#L128-L141).

### A question to take away

> Return to the queue. The input has finished. B is waiting. At 120 milliseconds the only viewer leaves. Will B ever start?

Let the audience choose. Reveal the [early departure test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/flattening.test.mjs#L48-L58). Closing the result cancels A and releases the queue. B never starts. Ask the viewer to name one case in their own application in which a job must survive the closing of a view. Where would they put the connection that keeps that job alive?

**Closing card** · [Essential Statement 175](https://github.com/hansschenker/rxjs-cse-glossary/blob/143b1bcc39c8812b521f00579f1ac867d3ee1599/ESSENTIAL-STATEMENTS.md#what-the-rxjs-examples-teach)

> **The domain changes. The reactive computation model remains the same.**

End with the [Part I credits](../credits.md). Preview the next chapter by asking whether a bicycle dispatcher and an accountant need the very same total at the same moment.
