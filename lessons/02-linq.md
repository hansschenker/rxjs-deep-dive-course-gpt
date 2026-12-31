# 2 · What does “the first two” count?

[Course](../README.md) · [Chapter 2, pages 13–16](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/02-linq.md) · [Next lesson](03-rx-net.md)

**Learning goal** · Read a query as a sequence of decisions. Predict which values reach the consumer and which inputs the producer needs to deliver.

**Module 02** · [Start with the four cards](../video-course-outline.md#module-02--how-linq-made-queries-composable) · [Run the samples](../video-course-outline.md#run-module-02) · [English transcripts and production notes](../videos/02/README.md)

## Put four cards on the desk

Use four cards labelled `"B"`, `" Be "`, `"Ber"` and `"Bern"`. Leave the quotation marks visible. Explain that we are looking at a saved log. We can ignore arrival times for this exercise.

> Someone asked me for the first two useful queries. I sent back Be and Ber. My colleague sent back Be. We agreed that a useful query has at least two characters once spaces have been trimmed. How did we disagree?

Have the viewer take the first two cards, then remove short queries. Reset. This time remove short queries first and then take two. Put a counter beside the step that decides when to stop.

## Show the common vocabulary

Show the short C# query on page 14. Read `Select` as “compute the trimmed text”, `Where` as “keep a match” and `Take` as “stop at the limit”. Trace the reader’s demand back through the three steps until Be appears. No C# editor is needed.

Switch to [the two functions](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-search.ts), `firstTwoMatches` and `matchesAmongFirstTwo`. Find the same three decisions. Ask which edit causes each connection to close.

| Order after trimming | Last source item observed | Output |
| --- | --- | --- |
| Filter, then limit | Third item, `"Ber"` | Be and Ber |
| Limit, then filter | Second item, `" Be "` | Be |

Show demo section 2. Both rows occur at virtual time zero. To reveal the hidden difference, show the `seen` assertions in [the Chapter 2 test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/station-search.test.mjs).

## Change one condition

> Suppose Be is followed by silence forever. Do we know that we have read all the useful queries?

For the filter-first version the answer is no. A future entry may qualify. The limit-first version has already completed. A moment of silence and a message saying that there will be no more entries carry different information.

**Put the clock back** · [RxJS as a DSL for composing reactive computations](rxjs-as-a-dsl.md) replays the four edits over time. Give the first three decisions a name. Then ask the clerk and the auditor whether one match is enough to issue a receipt at closing time.

**A second generator** · [Dependent Generators and Higher-Order Observables](dependent-generators.md) follows a departure day into a choice of return days. Predict the six pairs before adding time to each row.

**Practice** · Open [the Operator Toolbox](https://github.com/hansschenker/rxjs-operator-toolbox), select `takeEvenNumbers` and swap its two stages. Ask what is being counted now.
