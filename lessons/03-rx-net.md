# 3 · Who makes the next move?

[Course](../README.md) · [Chapter 3, pages 17–24](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/chapters/03-rx-net.md) · [Next lesson](04-first-principles.md)

**Learning goal** · Explain the difference between asking for the next value and receiving a notification. Show how first-class event sources let a single rule work across APIs. Translate an old timing example by predicting its behavior.

**Module 03 · From pull to push at Microsoft** · [Videos and English captions](../videos/03/README.md) · [Run all three examples](../video-course-outline.md#run-module-03)

## Run the card exercise twice

Place the four cards from Lesson 2 face down. Put the reader on one side of the table and the holder on the other. One presenter can play both parts by moving a small marker.

**Round one.** The reader says “next”. Only then does the holder turn over one card. Repeat for the next card.

**Round two.** The reader supplies a place to deliver cards. The holder decides when to turn them over. Deal the first two very quickly, then pause.

> Did the second round become a pull sequence when I dealt those cards quickly? Who actually made the next move?

Speed and initiative are separate. Show the .NET and JavaScript names on page 18. Trace the connection towards the source and the delivered values back towards the reader. Take the address away. The reader can leave without being told that the producer has run out of cards.

**Follow the types** · [From Iterable to Observable](iterable-to-observable.md) develops these two rounds in six steps. Ask the reader to request a fifth card. Who announces the end in round two? [Try the station experiment](iterable-to-observable.md#rxjs-experiment) to see what changes when just one reader leaves.

### Three predictions to check

| Ask before running | What to watch |
| --- | --- |
| [03.1 · Does Bern arrive before the call returns?](../labs/video-course/03/03-1-initiative.mts) | The array sends all four cards during subscription. Schedule delivery for 10 ms. The call returns first, while the source still decides what to send. |
| [03.2 · Can two boards show A and tell different stories?](../labs/video-course/03/03-2-notifications.mts) | Read the source records from `materialize()`. One ends in C and the other in E. Closing an open connection creates neither record. |
| [03.3 · Can we print the ticket as soon as both jobs have replied?](../labs/video-course/03/03-3-results.mts) | With both answers in hand at 30 ms, keep B open until 50 ms. The display has shown both replies, yet the printer still waits for B to finish. |

In .NET the reader calls `MoveNext()` and reads `Current` on success. In the push version the reader registers an Observer. The source can now call `OnNext` for a value and `OnCompleted` or `OnError` for an ending. The cards and tickets translate that idea into RxJS 7.8.2. See [Erik Meijer’s account of the duality](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf) and the [six-step derivation](iterable-to-observable.md).

## One unifying interface for event sources

**Screen** · Show three cards labelled “Favourite button”, “Speech recognizer” and “Ticket reader”. Keep all code hidden. The purpose of this exercise is to combine the sources before any station has been chosen.

> I can hand you a function that displays a station. Can I also hand you the source of every future selection, so that you can decide what to do with it?

Put a fourth card beside the others. It says **Keep the first nonblank station name**. Ask where this rule should go. Would the button need to know about the ticket reader? Would the ticket reader need to know whether somebody had already spoken?

### Turn the three cards over

| What we start with | What changes at the adapter | What the rule receives |
| --- | --- | --- |
| A button with a click listener | Each click becomes the favourite station name. | A source of strings |
| A speech API that calls a function once | The recognition result becomes a value. | A source of strings |
| A ticket reader returning a Promise | Fulfilment supplies the station. Rejection signals failure. | A source of strings |

Show pages 19–21, then pause on the signatures on page 22. Point first to `IObservable<string>` in Rx.NET, then to `Observable<string>` in RxJS. On the .NET side, explain that the delegate is a callable value, the click is one occurrence and the adapted event source is something a query can consume. Give F# credit for the earlier first-class event work.

> Now I can put all three sources in a list. I can hand that list to a function. Here is the most useful part. What comes back is another source that we can pass on again.

### Predict the winner

Reveal the input order one item at a time. Speech reports three spaces. A click supplies Bern. The ticket reader resolves with Basel. A second click follows.

Ask viewers to predict both **which station appears** and **when the listener can be removed**. Run `npm run demo:sources` in the book checkout. The demonstration uses a local event target and controlled speech and ticket results, with no microphone or scanner.

Show [the adapters and the rule](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-sources.ts). Follow `firstStation` down the screen. The merged source supplies a candidate. Trimming and filtering reject the spaces. Bern passes, `take(1)` ends the choice and the click listener is removed. The ticket operation still resolves. Its late value cannot reach this consumer.

Point to the [independent-subscription test](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/test/station-sources.test.mjs). Two observers can own separate work. Disconnecting one leaves the other able to choose a station. Ask what would change if both observed the same existing Promise.

**Bridge to timing** · A common interface lets us apply one rule to these sources. It leaves us free to ask a second question. When should an edit be allowed through?

## Translate a timing rule

Show only the historic name `Throttle` from Microsoft’s typing example. Describe the intended pause of 100 ms for our modern experiment. Write B at 0, Be at 40, Ber at 90 and Bern at 230. Mark normal completion at 500.

Ask the viewer to predict **values and times** for two different rules. Leave the names of the modern operators hidden.

| Rule | Reveal after the prediction |
| --- | --- |
| Restart the wait on each edit | `debounceTime(100)` sends Ber at 190 and Bern at 330. |
| Pass the first immediately and close the gate for 100 ms | Default `throttleTime(100)` sends B at 0 and Bern at 230. |

Show demo section 3 and the [two operator choices](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/d0382e9e790d0296c0a4afe044f485b137c82a83/src/station-search.ts). Both runs delivered two values. Counting them alone could never settle our translation.

## Pause on the empty desk

> At 190 milliseconds nobody typed anything. Who gave the program the opportunity to speak?

The scheduled wait expired. The scheduler in the experiment uses a virtual clock. Advance the explanation to normal completion at 100 ms in a shorter run. The quiet rule releases Ber early. A viewer leaving at that point would close the connection without requesting a last result.

**Practice** · Compare T06 and T07 in the [Toolbox](https://github.com/hansschenker/rxjs-operator-toolbox). Ask whether a busy button should open again after a fixed time or when its current operation finishes.
