# Our RxJS Journey

[Watch the video](https://netxpert.ch/rxjs-deep-dive-course-gpt/) · [Course](../README.md) · [Illustrated handout](../handouts/Our-RxJS-Journey.pdf) · [Download the PDF](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/handouts/Our-RxJS-Journey.pdf) · [Lesson 1](01-history.md)

**Hans Schenker** · Author and teaching direction  
**ChatGPT (OpenAI)** · AI co-author

*Opening lesson · RxJS 7.8.2*

The [animated introduction](https://netxpert.ch/rxjs-deep-dive-course-gpt/) runs for 2 minutes and 50 seconds. Choose any of the eight chapters to replay an experiment. Use **English captions** to follow the narration.

[MP4](https://netxpert.ch/rxjs-deep-dive-course-gpt/Our-RxJS-Journey.mp4) · [English subtitles (SRT)](../videos/00/Our-RxJS-Journey.en.srt) · [Browser captions (WebVTT)](../videos/00/Our-RxJS-Journey.en.vtt)

**Learning goal** · Decide which input should count when two arrive before a program can act. Explain why a game and a search box might need different rules.

**For learners** · Keep a piece of paper nearby. Write down your predictions before opening the answers. The nine-page handout and this lesson both include the same 60 links. Use them whenever you want to explore further.

**For the presenter** · Use the [series opening](../credits.md#spoken-introduction). Keep the 60 links in the learner notes. Show one event at a time and give the audience a moment to decide what comes next.

## 1 · Two keys before one move

*Handout pages 1–2 · 2020 to 2024*

**Show** a snake travelling right. Hold the picture still. Show the Up key, then the Left key. Keep the snake in place until the clock ticks.

> You’re moving right. You press Up, then Left, before the snake moves again. When the clock ticks, which way should it go?

**Pause.** Ask viewers to write down one direction. Save the answer for the return to Snake.

> Take your hands off the keyboard. The snake carries on. A key tells the game which way you want to go. The clock tells it when to move. What does the game need to remember between the two?

<details>
<summary>How this example became the starting point for the course</summary>

[Hans’s 2020 game](https://github.com/hansschenker/frp-snake-original-me/blob/08edbbc4df7bb7d9d6d9f5f839db4ef285e7b78c/src/index.ts#L53-L101) treats keys and ticks as [values arriving over time](https://github.com/hansschenker/rxjs-insights/blob/master/rxjs-insight-02.md#the-formal-model). One input supplies information and another can [signal when to act](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-19.md#one-click-two-receivers). An [Observable](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-16.md#the-communication-protocol) describes how to receive a sequence. A subscription connects a listener to it. A sequence can finish or fail. A listener can [leave early](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/03-rx-net.md#one-connection-several-possible-endings).

[Our collaboration began in late 2023](https://github.com/hansschenker/rxjs-cse/blob/main/README.md#why-this-project-exists). In 2024 we [returned to Snake](https://github.com/hansschenker/rxjs-snake-chatgpt/blob/main/src/observables.ts#L7-L37) and started saving examples in [RxJS with ChatGPT](https://github.com/hansschenker/rxjs-with-chatgpt/blob/master/readme.md). The book and course grew out of a question about how an idea from a game could help someone build an ordinary application.

</details>

## 2 · A basket with two spaces

*Handout page 3 · 2025 to mid-2026*

**Show** two empty spaces. Fill one on the first click and the other on the second. Pause with the pointer over **Add**.

> I’m about to click a third time. If the count stays at two, does that mean the program missed my click?

<details>
<summary>Reveal what the basket remembered</summary>

The basket heard all three clicks. It applied the same rule to each one. The count went from zero to one, then two, then two again. **An event can leave the state unchanged.** State is what the program remembers.

Our comparisons with lists led us to [LINQ](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/02-linq.md#a-language-for-asking-questions) and [Rx.NET](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/03-rx-net.md#one-unifying-interface-for-event-sources). We tried these ideas in applications such as [a contact form](https://github.com/hansschenker/rxjs-spa/blob/main/docs/api/forms.md#full-example). In the [basket example](https://github.com/hansschenker/rxjs-from-first-principles/blob/main/docs/guide/04-state.md#state-transition-is-not-state-change), a person supplies [the rule for the next count](https://github.com/hansschenker/rxjs-from-first-principles/blob/main/docs/guide/03-functions.md#state-transformation) and RxJS [carries the count forward](https://github.com/hansschenker/rxjs-rku/blob/main/cards/scan.md). The screen [shows the result](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-22.md#1-intuition). That is Model, Update and View.

</details>

## 3 · Four choices when a second job arrives

*Handout page 4 · Autumn 2026*

**Show** only the first column. Read each request aloud. Let the viewer say what to do before revealing the other columns.

| What the person wants | What the program does | RxJS name |
| --- | --- | --- |
| Load two independent photos | Let both run at once. | [mergeMap](https://github.com/hansschenker/rxjs-rku/blob/main/cards/mergeMap.md) |
| Show the newest search | Stop listening to the earlier search. | [switchMap](https://github.com/hansschenker/rxjs-rku/blob/main/cards/switchMap.md) |
| Save every edit in order | Wait until the current save finishes. | [concatMap](https://github.com/hansschenker/rxjs-rku/blob/main/cards/concatMap.md) |
| Avoid a double submission | Ignore extra clicks while the request is running. | [exhaustMap](https://github.com/hansschenker/rxjs-rku/blob/main/cards/exhaustMap.md) |

> The second job is quicker. If I let both jobs run, which one finishes first? What happens if I make the second job wait its turn?

**Reveal** [the four timelines](../figures/flattening-policies.svg). In the first case the second job finishes first. In the queue it finishes last. Keep the arrivals and durations fixed so the audience can see what changed.

<details>
<summary>How we learned to choose an operator</summary>

Our [timelines](https://github.com/hansschenker/rxjs-dfd/blob/main/README.md#what-rxjs-dfd-makes-visible) showed when work began and ended. We made [cards for individual steps](https://github.com/hansschenker/rxjs-operator-cards/blob/main/README.md#what-a-card-contains), which RxJS calls operators. Start with [the job to be done](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-20.md#eight-questions-for-choosing-an-operator), then [compare the four choices](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#level-2--reactive-experiments). In our [vocabulary](https://github.com/hansschenker/rxjs-vocabulary/blob/main/README.md#family--strategy--parameter), the family names the job, the strategy says how to do it and the parameter selects a setting. For a search, we might control when work starts by waiting for a pause of 100 milliseconds.

</details>

## 4 · A traveller types Bern

*Handout page 5 · December 2026*

**Show** a search for Ber in progress. Add the final n. Freeze the screen before a new lookup begins.

> The text says Bern. The last search we started still says Ber. If the old search answers now, may it change the screen?

Save the prediction for Lesson 1. The guide uses a faster reply on page 5 than the opening of Lesson 1. Keep the two runs separate.

<details>
<summary>Compare the two clocks after making a prediction</summary>

In [Chapter 1](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/01-history-and-evolution.md#how-did-berlin-get-back-on-the-screen) the old reply arrives at 430 ms, after Bern. In [the faster experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#build-a-rule-that-almost-works) it is due at 300 ms, between the edit at 230 ms and the next lookup at 330 ms. We [stop listening on the edit](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#give-each-edit-its-own-waiting-time) and use [a scheduler](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/03-rx-net.md#who-supplies-the-clock) to start the next search after the pause. [Cancelling delivery](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#what-did-we-actually-cancel) prevents an old reply from changing the screen. Whether a server stops work depends on the connection.

</details>

## 5 · Show the list, then reveal the count

*Handout page 6*

**Show** A and B on the first page, C and D on the second and E on the last. Reveal a counter beside the list. It shows 5.

> If three pages filled this list, did the program ask for three pages or six? What would you count to find out?

<details>
<summary>Reveal the requests</summary>

A [loop](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-24.md#two-level-teaching-model) follows the address on each page until there is no next address. Two independent searches make six requests. Two displays [sharing the search](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#three-requests-or-six) make three. Count the requests to tell the two versions apart.

A late counter can [receive the latest list](https://github.com/hansschenker/rxjs-rku/blob/main/cards/shareReplay.md) immediately. Close the list and the counter keeps the search alive until [the last listener leaves](https://github.com/hansschenker/rxjs-scope/blob/main/README.md#the-idea). The [five ways the parts connect](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-24.md#five-structures) explain the drawing. A line carries a result, a branch starts work, a loop follows the next address, a split feeds both displays and a join lets Search or Refresh start the process.

</details>

## 6 · Return to the two keys

*Handout page 7*

**Show** the original picture and invite the viewer to find their first prediction. The snake must never reverse direction.

> Up and then Left would be fine if the snake had already moved Up. Has it moved yet?

<details>
<summary>Reveal one event at a time</summary>

| Event | What the game remembers | Movement |
| --- | --- | --- |
| Press Up | Reserve Up. | None |
| Press Left | Keep the first legal turn. | None |
| Clock ticks | The heading is now Up. | One square up |
| Press Left again | Reserve Left. | None until the next tick |

We had [tested direct reversals](https://github.com/hansschenker/snake-game-mbt/blob/main/src/tests/model-based.test.ts#L141-L186) in 2025. [This version of the game](https://github.com/hansschenker/rxjs-operator-redesign/blob/main/research/RD-08-OPERATOR-COMPOSITION.md#uc-01--snake-game) accepts the first legal turn before a tick. An [independent test](https://github.com/hansschenker/rxjs-operator-redesign/blob/main/tests/rd-08/properties.test.ts#L15-L65) checks groups of keys against the moves.

A game that queues two turns could also avoid reversing. The player and designer decide which game they want. This is why the [Construction Engine](https://github.com/hansschenker/rxjs-cse/blob/main/README.md#the-ultimate-idea) aims to clarify a request, explain a choice and check the result against the request.

</details>

**Ask** which rule the viewer would choose for a search. Keep the first legal turn in our game. Let the newest edit take over in the station finder.

## 7 · Where the work stands

*Handout page 8 · 26 December 2026*

> We call this [learning from first principles](https://github.com/hansschenker/rxjs-from-first-principles/blob/main/README.md#teaching-philosophy). Start with something familiar, change a rule and see whether you can predict the result.

<details>
<summary>Choose a place to explore after the lesson</summary>

- **Read and try.** The [first four book chapters](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/README.md#part-i--the-origins-of-a-reactive-workflow) are drafts. The [course](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/blob/main/README.md) has lesson notes and working experiments. [Lesson 00](https://netxpert.ch/rxjs-deep-dive-course-gpt/) is available as a narrated video. Try the [gallery of 25 examples](https://github.com/hansschenker/rxjs-examples/blob/main/README.md#three-experiments-to-start-with) or tell the [Operator Toolbox](https://github.com/hansschenker/rxjs-operator-toolbox/blob/main/README.md#find-by-intention) you want to save edits in order.
- **Look up an idea.** The [Conceptual Foundations](https://github.com/hansschenker/rxjs-cf/blob/main/README.md#cf-01-to-cf-29-at-a-glance) explore questions such as who can stop a search. The first six studies have completed their original review. Some [later proposals](https://github.com/hansschenker/rxjs-cf/blob/main/README.md#proposals-awaiting-review) still await review. Use the [glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/README.md#find-your-way-through-the-research) for a term and the [Essential Statements](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#understanding-parameters-through-observation) to recall an idea after trying it.
- **See what we checked.** We matched [130 teaching cards](https://github.com/hansschenker/rxjs-rku/blob/main/cards/README.md) to [130 records software can read](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-04.md#verified-delivery). The [two-sensor experiment](https://github.com/hansschenker/rxjs-rag/blob/main/docs/SRC-04.md#two-inputs-five-results) shows why a live display needs the latest pair of readings while a final report waits for both sensors to finish. We have covered [20 of 33 planned ways to create or combine sequences](https://github.com/hansschenker/rxjs-rag/blob/main/README.md#current-coverage).
- **Follow the research.** A [prototype](https://github.com/hansschenker/rxjs-so/blob/main/docs/SO-07.md#5-doublenumbers-vertical-slice) can build a small program to double numbers and keep the first five answers. On a list of eight, it checks that the program read only five inputs. Handling open-ended requests remains a goal. The [redesign study](https://github.com/hansschenker/rxjs-operator-redesign/blob/main/README.md#why-redesign) asks whether fewer basic choices could make RxJS easier to learn.

</details>

## 8 · Try one change yourself

*Handout page 9 · Optional browser exercise*

Follow the course’s [three steps](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/README.md#to-the-reader). Open [Redirect in the Motion Lab](https://netxpert.ch/rxjs-deep-dive-course-gpt/#redirect) or [download the offline lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/CF-25/Motion-Lab.html). Leave the new target at 20.

1. **Intuition.** Both trains are at 40, on their way to 100. A new command sends them to 20. Where should each one start?
2. **Specification.** Ask for a sentence that would let us check the movement. To avoid a jump, the new movement should start at the last displayed position.
3. **Verification.** Press **Next**. One train jumps to 100 because it remembers the old goal. The other [remembers the displayed position](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-25.md#1--redirect) and stays at 40 as the new movement starts.

For another day, choose a question that interests you.

- How did early Rx work? Try [Matthew Podwysocki’s mouse example](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/01-history-and-evolution.md#mouse-drag).
- How does a chain of steps start? Follow [one apple along the conveyor](https://github.com/hansschenker/rxjs-cf/blob/main/docs/CF-29.md#three-phases-of-reactive-computation).
- Can the same result hide different work? Compare [two printers with identical receipts](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/readiness.md#two-rxjs-workflows-with-identical-receipts).

**Companion worksheet** · [Our Third Step — Discovering the Principles of Reactive Computation](our-third-step.md) returns to Snake and the station finder. When a second input arrives, what can it still change? Predict the answer in each setting before choosing an operator.

## Lead into Lesson 1

> The player pressed two keys before the snake moved. Our traveller typed one more letter before the station finder answered. Watch the text box. At what moment should the earlier search lose its say?

**[Continue to Lesson 1 · How did Berlin get back on the screen?](01-history.md)**
