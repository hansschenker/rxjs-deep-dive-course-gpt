# 3 · Who makes the next move?

[Course](../README.md) · [Chapter 3, pages 10–13](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a08011a884689e44f6fd7ef0a1d34a1780767be0/chapters/03-rx-net.md) · [Next lesson](04-first-principles.md)

**Learning goal** · Explain the difference between asking for the next value and receiving a notification. Translate an old timing example by predicting its behavior.

## Run the card exercise twice

Place the four cards from Lesson 2 face down. Put the reader on one side of the table and the holder on the other. One presenter can play both parts by moving a small marker.

**Round one.** The reader says “next”. Only then does the holder turn over one card. Repeat for the next card.

**Round two.** The reader supplies a place to deliver cards. The holder decides when to turn them over. Deal the first two very quickly, then pause.

> Did the second round become a pull sequence when I dealt those cards quickly? Who actually made the next move?

Speed and initiative are separate. Show the .NET and JavaScript names on page 11. Trace the connection towards the source and the delivered values back towards the reader. Take the address away. The reader can leave without being told that the producer has run out of cards.

## Translate a timing rule

Show only the historic name `Throttle` from Microsoft’s typing example. Describe the intended pause of 100 ms for our modern experiment. Write B at 0, Be at 40, Ber at 90 and Bern at 230. Mark normal completion at 500.

Ask the viewer to predict **values and times** for two different rules. Leave the names of the modern operators hidden.

| Rule | Reveal after the prediction |
| --- | --- |
| Restart the wait on each edit | `debounceTime(100)` sends Ber at 190 and Bern at 330. |
| Pass the first immediately and close the gate for 100 ms | Default `throttleTime(100)` sends B at 0 and Bern at 230. |

Show demo section 3 and the [two operator choices](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/a08011a884689e44f6fd7ef0a1d34a1780767be0/src/station-search.ts). Both runs delivered two values. Counting them alone could never settle our translation.

## Pause on the empty desk

> At 190 milliseconds nobody typed anything. Who gave the program the opportunity to speak?

The scheduled wait expired. The scheduler in the experiment uses a virtual clock. Advance the explanation to normal completion at 100 ms in a shorter run. The quiet rule releases Ber early. A viewer leaving at that point would close the connection without requesting a last result.

**Practice** · Compare T06 and T07 in the [Toolbox](https://github.com/hansschenker/rxjs-operator-toolbox). Ask whether a busy button should open again after a fixed time or when its current operation finishes.
