# Advanced Acceptance Test 01 — Reactive Messaging

[Course](../README.md#advanced-acceptance-test-01--reactive-messaging) · [Open the interactive WhatsApp simulation](https://netxpert.ch/rxjs-whatsapp/) · [Chapter 18](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/58f13583f318b7739cc9a705decdfbfabf16b146/chapters/message-order.md#advanced-acceptance-test-01--reactive-messaging)

*Companion to Chapter 18 · RxJS 7.8.2 · Hans Schenker and ChatGPT (OpenAI), AI co-author*

**Opening line** · “Take the second one.” Ali has sent two train options. His advice reaches Ayşe first. When should her phone show it?

## 01 · Predict what Ayşe can read

Show the [prediction card](../figures/messaging-question.svg) before opening the browser. D means direct, G means group. Ayşe saw D1 through D40 before going offline. After she reconnects, her phone receives D43, G1, D41, D42 and another copy of D43.

Ask for two predictions. In **Arrival order**, show each ID the first time it arrives. In **Chat order**, show each ID once, as soon as all earlier messages in that chat are visible. What should appear at each instant? Can the group keep moving?

## 02 · One step, how many new bubbles?

Open the [simulation](https://netxpert.ch/rxjs-whatsapp/). It pauses at **52 ms** in **Direct chat** with **Chat order** selected. Ayşe has 41 messages here and 42 in the event log. Find the extra message.

Press **Next millisecond** (→) once. Read the last three bubbles aloud. Switch to **Arrival order** at the same instant. Which train did Ali recommend?

<details>
<summary>Reveal the two conversations</summary>

Both rules show 43 direct messages. Arrival order shows D43, D41, D42. Chat order shows D41, D42, D43. At 53 ms, D42 supplies the second option, the direct train to Zürich. It also releases D43. G1 already reached both readers at 51 ms.

Return to **Chat order** and step to **54 ms**. History repeats D43. Nothing new appears. [Show the completed card](../figures/messaging-reveal.svg).

</details>

## 03 · Who read the message?

At **54 ms**, select **Group chat**, then **View Cem**. Step to **55 ms**. Check the ticks on Ali’s G1, then select **View Ayşe** without advancing time.

<details>
<summary>Compare the receipts</summary>

Cem has read G1. Ayşe’s receipt still says delivered. Step to 56 ms and watch her ticks turn blue. The exercise tracks receipts for G1 and D41 only.

Rewind to **45 ms Offline**. Ayşe’s last heartbeat was at 40 ms. Step twice. The server has stored D41 and sent a push notification. Delivery remains unconfirmed until 52 ms.

</details>

## 04 · Test the whole run

Ali sends **100 unique messages per run**, 60 direct and 40 to the group. Select **111 ms Finish** and compare the event log under both display rules. For the full replay, choose **Scenario guide → Play all 100 messages**.

<details>
<summary>Which observation proves a rule failed?</summary>

Ayşe sees 100 messages from 101 arrivals. Cem sees all 40 group messages. Both rules pass those checks. Select **50 ms D43 arrives**. Seeing D43 then is enough to reject arrival order.

</details>

## Read the workflow after the predictions

In the [RxJS workflow](https://github.com/hansschenker/rxjs-whatsapp/blob/14c42bbeabcc8d882a932bf3ca6cc2ed1a801dd6/src/messaging.ts), `switchMap` closes the old inputs when the connection changes. Within each connection, `merge` accepts live and saved messages together. Both display rules share the same simulated arrivals. Each remembers IDs with `distinct`. Chat order also uses `scan` to remember the next position and waiting messages separately for each chat. That memory survives a reconnect.

**Exit question** · If D42 were already cached at 49 ms, what would appear at 52 ms? Predict first, then check the [book’s separate cache experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/29313218238a5a8ad83c544623699c0a6068f32f/chapters/message-order.md#the-structure-of-reactive-values). Continue with [CF-30 · Cache](CF-30.md#3--cache) to test that prediction in the offline Inbox Lab.

**Construction challenge** · Write one Given–When–Then example that would catch the early reply. The browser runs a hand-written reference. Automated construction remains open. Try the [free-form request](https://github.com/hansschenker/rxjs-whatsapp/blob/14c42bbeabcc8d882a932bf3ca6cc2ed1a801dd6/scenarios/intention.txt) and [Reactive BDD](https://github.com/hansschenker/rxjs-whatsapp/blob/14c42bbeabcc8d882a932bf3ca6cc2ed1a801dd6/scenarios/AAT-01.feature) separately. Keep the [independent checks](https://github.com/hansschenker/rxjs-whatsapp/blob/14c42bbeabcc8d882a932bf3ca6cc2ed1a801dd6/test/verify-messaging.mjs) aside until verification. Compare each result with the [acceptance criteria](https://github.com/hansschenker/rxjs-cse/blob/main/acceptance/AAT-01.md).
