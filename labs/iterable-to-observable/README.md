# Who gets Basel?

[Six-step lesson](../../lessons/iterable-to-observable.md) · [Download the standalone lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/iterable-to-observable/Pull-Push-Lab.html)

*RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

## Try it offline

Save **Pull-Push-Lab.html** and open it locally. It includes RxJS and its license. No server or installation is required.

1. Press **Pull a card** four times. Predict what a fifth pull will tell you.
2. Choose **Complete** and press **Next** twice. Both readers have Bern. Will the board receive a final message when it leaves?
3. Press **Next** three more times. Compare the board’s history with the phone’s history.
4. Press **Reset**, choose **Error** and repeat. Which history changes?

The two controls are independent. Each pull advances one private cursor. The station buttons control one live Subject shared by two subscriptions. The button presses determine the timing. The Subject does not replay earlier values.

## Run the RxJS experiment

Use Node.js 22 or later. From the course root run these commands.

```bash
cd labs/iterable-to-observable
npm ci
npm run demo
npm test
```

[The demo](demo.mts) prints the outcomes of reusing a cursor, reopening it and subscribing once. [The experiment](protocol.mts) records both readers’ histories and inspects their connections twice.

| Observation | Board | Phone |
| --- | --- | --- |
| Just after the board leaves | Bern, closed | Bern, open |
| After completion | Bern, closed | Bern, Basel, completion, closed |
| After failure in a fresh run | Bern, closed | Bern, Basel, error, closed |

[The eight checks](protocol.test.mts) include an empty sequence, a failed read, a late reader and a virtual clock. The last check compares a reader using `take(1)` with a reader leaving manually. Each sees Bern. Only the first hears completion.

## Run the Scala derivation

This part is independent of Node.js. With Scala 2.13.16 installed, run the following in this lab directory.

```bash
scalac -d . Derivation.scala
scala Derivation
```

[Derivation.scala](Derivation.scala) checks the five pull results against the five pushed notifications. It then verifies the reconstructed traits with a normal sequence and a failed read. Its finite source finishes before `subscribe` returns. Use the station experiment to disconnect while a source is still active.

## Rebuild the standalone lab

After `npm ci`, edit [board.html](board.html) or [board.js](board.js) and run `node build-lab.mjs` in this directory. The [builder](build-lab.mjs) embeds the installed RxJS 7.8.2 distribution and license, together with the station controls, into `Pull-Push-Lab.html`.
