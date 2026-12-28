# Pict and RxJS as functional DSLs

[Course](../README.md) · [Functional programming](../course-outline.md#level-1--functional-programming) · [CF-25](CF-25.md) · [Illustrated book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/chapters/pict-and-rxjs.md) · [Animation Lab](https://netxpert.ch/rxjs-animations/)

**[Follow the lesson in your browser](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/)** · [Predict and play all five experiments](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#worksheet) · [Follow a live cue](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#rxjs) · [Test the playback speed](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#assignment) · [Offline copy](../labs/pict-and-rxjs/Pict-and-RxJS.html)

**Learning goal** · Given a change on screen, explain which part belongs to the picture, which part belongs to playback and which observation would distinguish the two.

**Recording plan** · Start with the two fish. Let the audience predict each change before showing code. Use the five experiments as a worksheet, then give learners the speed change as an independent assignment. The examples use RxJS 7.8.2.

## Lecture · Two fish facing left

**Opening shot** · Open [Reversal](https://netxpert.ch/rxjs-animations/#reversal) and drag the slider to **1.00 / 4.00 s**, one quarter of the way across. Show just the fish. Keep the duration labels and the explanation out of view until the audience has voted.

> Both fish started facing right. One second later, both face left. Are they turning at the same speed? What other moment would you ask to see?

**Pause.** Accept “we need another frame.” Ask the learner to choose an earlier or later instant. Move to **0.50 s**, then **1.50 s**. Reveal the [five snapshots from the book](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/figures/pict-reversal.svg).

> At half a second, the orange fish points down and the green fish still faces right. Half a second later, the orange fish has turned another quarter turn. The green fish has turned halfway around. Which fish is faster while both are moving?

The orange fish turns 90° in that interval. The green fish turns 180°. The green fish moves **twice as fast** during the middle second and rests for half a second on either side.

### How can the same operation arrange still and moving fish?

A domain-specific language gives us words for the work we want to do. In [Rhombus Pict](https://docs.racket-lang.org/rhombus-pict/index.html), putting two pictures beside each other produces another picture. A tank can surround the pair as easily as it surrounds one fish. In RxJS, projecting an Observable sequence produces another Observable sequence. We can give that result to a filter, even if it started as a button or a clock.

**Ask the viewer to draw two boxes.** Put the rules for shapes, motion and layout in the first. Put the Play, Step and Reset commands in the second. Draw one arrow from the second box to the first and label it *which moment to show*. At that moment, the layout gets two snapshots and can measure them just as it measures still pictures.

The picture carries its **time box**. In this example each step, or *epoch*, lasts two seconds of animation time. The player supplies the clock and chooses when to advance. Press **Reset**, then **Step**. Wait five seconds before the second press. The timer on the screen stays at **2.00 / 4.00 s** until you advance again.

## Worksheet · Five experiments

In the [interactive worksheet](https://netxpert.ch/rxjs-deep-dive-course-gpt/pict-and-rxjs/#worksheet), each experiment starts at zero. Choose an answer to receive a hint or an explanation. Your answers stay in this tab when browser storage is available. The links below open the original standalone lab for recording. Use a fresh link for each experiment. Write the prediction down first. **Step** runs one epoch. **Play** runs the remaining epochs. At the end the button reads **Replay**. The slider lets you revisit an instant without waiting for the animation.

| Open the experiment | Set up the observation | Ask before revealing |
| --- | --- | --- |
| [01 · Replacement](https://netxpert.ch/rxjs-animations/#replacement) | The link opens on the result. Press **Reset** before showing the audience. Allow 20 units of water on each side of a 196 × 196 urchin. | The old tank is 184 × 112. If we change the occupant, what new dimensions would keep the margin? |
| [02 · Reversal](https://netxpert.ch/rxjs-animations/#reversal) | Press **Step** once. Pause. Press it again. | Does the second press start another forward turn or retrace the first one? |
| [03 · Magic Move](https://netxpert.ch/rxjs-animations/#magic-move) | Identify leaders A and D. Step to the row, then to the two rows. | When the neighbours change, where should the ends of the dashed line go? |
| [04 · Recursion](https://netxpert.ch/rxjs-animations/#recursion) | Start with one fish. Each step replaces every occurrence of the original motif with three. | How many fish should you see after each of the four presses? |
| [05 · Evaluation](https://netxpert.ch/rxjs-animations/#evaluation) | Press **Step** three times. Keep the final expression visible. | Which parts already have a value? What operation remains? |

<details>
<summary>Reveal the five observations and the rules behind them</summary>

1. **Replacement.** Add 40 to each dimension. The adaptive tank reaches **236 × 236**. The other keeps its original size. The rule for remeasuring the occupant must survive the edit.
2. **Reversal.** The second turn goes backwards. The first and last poses look alike. Slow playback to **0.5×** to see the direction change. A pause between presses changes neither turn.
3. **Magic Move.** The line follows the orange and green leaders in every frame. The lab matches their keys across arrangements and draws the line from their current positions.
4. **Recursion.** The count goes from one to **3, 9, 27 and 81**. We reuse one motif. Replacing it reaches every occurrence.
5. **Evaluation.** We have an ellipse and a rotated triangle. The final step joins them to make the fish. The four reductions are prepared in advance.

</details>

**Ask one more question.** A programmer writes a new function that puts glass around any picture. Why might the spines poke out after replacement? An ordinary function can read the width once and keep the number. Pict also lets us name the picture it read and keep the operation to run again. This combination of ordinary functions and inspectable dependencies is what the paper calls a design between *shallow* and *deep* embedding. Across the two fish layouts, the keys tell us where the leaders went. During replacement, the dependencies tell us what must be rebuilt.

## Follow one cue through RxJS

Show the [picture description](https://github.com/hansschenker/rxjs-animations/blob/a12b86d8b08d2a7234e986f52e2e301e206b9f1f/src/experiments.ts), [player](https://github.com/hansschenker/rxjs-animations/blob/a12b86d8b08d2a7234e986f52e2e301e206b9f1f/src/player.ts) and [two subscriptions](https://github.com/hansschenker/rxjs-animations/blob/a12b86d8b08d2a7234e986f52e2e301e206b9f1f/src/lab.ts) after the predictions. The following excerpt simplifies the drawing and controls to focus on one observation.

```ts
const ticks$ = player(commands$)
const frames$ = ticks$.pipe(map(cue => scene.at(cue)))
```

- **Time.** A play command starts a Branch. The browser supplies elapsed time through `animationFrames()`. The player converts it to an epoch and a fraction. At 1.00 s in the first turn the cue is `{ epoch: 0, n: 0.5 }`.
- **Cancellation.** While Reversal plays, select Magic Move. The old clock stops. `switchMap` accepts the latest command. Pict’s `switch` orders steps in a picture, which the lab calls `sequence`.
- **Sharing.** The controls and the drawing observe one player through `shareReplay({ bufferSize: 1, refCount: true })`. When the last observer disconnects, the active clock stops. Sampling both fish in the same `map` keeps the drawing on one moment.

**Check understanding.** If both fish receive time from one shared source, can two separate projections still produce a mixed pair? Try the [book’s two-tick prediction](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/chapters/motion.md#one-picture-one-moment) and the [corresponding test](https://github.com/hansschenker/rxjs-animations/blob/a12b86d8b08d2a7234e986f52e2e301e206b9f1f/test/picture.test.mjs). A shared source can send the second tick to one observer before the other.

## Assignment · Change only the playback speed

Return to [Reversal](https://netxpert.ch/rxjs-animations/#reversal). Keep both pictures unchanged. Start at zero and compare **1×** with **0.5×**. Assume an observation exactly one second after pressing Play.

1. Write down the animation time, the orange angle and the green angle for each speed.
2. Set the slider to each predicted animation time to check the poses. The readout tracks animation time. Using the slider avoids having to pause on an exact browser frame.
3. Now seek to **1.00 s of animation time** at both speeds. Explain why the two observations agree.
4. Transfer the idea to [CF-25’s train](CF-25.md#1--redirect). Which input would you change to slow down a demonstration without moving the destination?

<details>
<summary>Check your predictions</summary>

| Speed | Elapsed wall time | Animation time | Orange angle | Green angle |
| --- | ---: | ---: | ---: | ---: |
| 1× | 1 s | 1.00 s | 180° | 180° |
| 0.5× | 1 s | 0.50 s | 90° | 0° |

At either speed, the same **animation time** selects the same picture. At half speed it takes two seconds of playback to reach that one-second picture. For a slow demonstration of the train, scale the elapsed-time input and keep its target unchanged. If the demonstration includes other timed commands, scale their timing consistently too.

</details>

**Continue the comparison** · A school of fish is itself a picture. What can we build out of operators that can itself be used as an operator? [Explore both levels of composition](rxjs-as-a-dsl.md) and give the ticket desk its own language for receipts.

## Essential Statement

> **Pict is a DSL for composing pictures.**  
> **RxJS is a DSL for composing reactive computations.**  
> **Together, they allow us to describe pictures whose composition evolves over time.**

[Statement 228](https://netxpert.ch/rxjs-cse-glossary/statements.html#statement-228) · [Series credits](../credits.md)

**Source notes** · Credit Oliver Flatt’s [ICFP talk](https://www.youtube.com/watch?v=TyJv8ewUVvM&t=301s) and [slides](https://github.com/oflatt/talks/tree/4c7441885c94abf3e7cd77895ed3637405bed786/2026-icfp-pict), and the [paper by Oliver Flatt, Robert Bruce Findler and Matthew Flatt](https://doi.org/10.1145/3828692), §§3.6, 4.2 and 4.3. The [paper examples](https://github.com/oflatt/pict-demo/tree/bb7c15631f0e71a3001b8ce44354669fb09f90d5) demonstrate Pict in Rhombus. Our [TypeScript lab and analysis](https://github.com/hansschenker/rxjs-animations/blob/a12b86d8b08d2a7234e986f52e2e301e206b9f1f/docs/pict-and-rxjs.md) adapt selected ideas. Matching explicit keys draws on the [Code Metal deck](https://github.com/oflatt/codemetaltalk2026/blob/ad9903e09cce2f588d1f9606d3688909c9afbb50/slidehelpers/magicmove.rhm).

**Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
