# Pattern Matching in TypeScript

[Course](../README.md) · [Who remembers the count?](../course-outline.md#3-decide-who-remembers-the-count) · [Offline replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/pattern-matching/Pattern-Matching-Lab.html) · [TypeScript lab](../labs/pattern-matching/README.md) · [Book companion](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/pattern-matching.md)

**Learning goal** · Given a mode and an action, predict the next model. Then decide who receives it. Show one mistake the compiler catches and one that requires an RxJS test.

## Intuition · How many ticks count?

A wall display A starts at **paused 0**. A clock sends a tick. Someone presses the toggle button. The clock sends another tick. A phone B connects.

**Pause here.** What is the first thing B should see? Does the phone need another tick? Would A see the same number again when B joins?

Use two cards for the demonstration. Write the mode on one card and the count on the other. Let the person playing B join only after the second tick. Give B the current pair of cards.

## Lecture · Write the four decisions

In Haskell, the equation `update (Running, n) Tick = (Running, n + 1)` names the situation that makes a tick count. In TypeScript we can put the same two conditions in a tuple. Read a row as **while** in this mode, **when** this action arrives, **then** return this model.

| While | When | Then |
| --- | --- | --- |
| Paused at n | Tick | Keep the very same model |
| Running at n | Tick | Run at n + 1 |
| Paused at n | Toggle | Run at n |
| Running at n | Toggle | Pause at n |

The count can vary in every row. Only the mode and action decide which row applies. Here is the [complete TypeScript implementation](../labs/pattern-matching/counter.mts).

```ts
import { distinctUntilChanged, scan, shareReplay, startWith, type Observable } from 'rxjs'
import { match } from 'ts-pattern'

export type Model = Readonly<{ mode: 'paused' | 'running', count: number }>
export type Action = 'tick' | 'toggle'

export const initial: Model = { mode: 'paused', count: 0 }

export const update = (m: Model, a: Action): Model =>
  match([m.mode, a] as const)
    .returnType<Model>()
    .with(['paused', 'tick'],    () => m)
    .with(['running', 'tick'],   () => ({ ...m, count: m.count + 1 }))
    .with(['paused', 'toggle'],  () => ({ ...m, mode: 'running' }))
    .with(['running', 'toggle'], () => ({ ...m, mode: 'paused' }))
    .exhaustive()

// Call once for a pair of displays. Both must subscribe to the same result.
export const createModel = (actions$: Observable<Action>) =>
  actions$.pipe(
    scan(update, initial),
    startWith(initial),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true })
  )
```

Read the two functions separately. You can call `update` at a desk with two cards. To explain the phone, follow the stream.

| Question | Decision |
| --- | --- |
| What happens to one action? | `match` selects the first matching rule. Each handler returns a `Model`. |
| Where does the next action find the previous answer? | `scan` remembers it. |
| How does A see zero before any action? | `startWith` emits the initial model. |
| Why is a paused tick quiet? | `update` returns its input object. `distinctUntilChanged` compares it with the previous emission using `===`. |
| How can B see the count immediately? | Both readers use the same `model$`. `shareReplay` keeps one model and shares one subscription to the actions. |
| What ends the input subscription here? | The input stays open. With `refCount: true`, the last departure disconnects it. |

## Worksheet

[Download the replay](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/pattern-matching/Pattern-Matching-Lab.html) and open it locally. Choose **A only**, **B only**, **Both** or **Neither** at each step. The replay shows a fixed run. Use the [TypeScript demo](../labs/pattern-matching/demo.mts) to change the program.

### 1 · A new reader

A joins at 0 ms. The first tick arrives at 10 ms, the toggle at 20 ms and the next tick at 30 ms. B joins at 35 ms. Predict each delivery, including the mode.

<details>
<summary>Check the opening sequence</summary>

A receives paused 0 at 0 ms, running 0 at 20 ms and running 1 at 30 ms. At 10 ms the counter was paused. B receives running 1 at 35 ms from the replay buffer. No action arrives at 35 ms and A receives nothing then. Calling `createModel` again for B would create a separate history and start B at paused 0.

</details>

### 2 · Two quiet ticks

At 40 ms the button pauses the counter. A leaves at 45 ms. The clock ticks at 50 ms. B leaves at 60 ms. The clock ticks again at 70 ms.

Predict how often the **source sends a tick**, how often **a tick reaches the reducer**, and how often **a tick increments the count** across the entire run. Check your answers with Node.js 22 or later from the course root.

```bash
cd labs/pattern-matching
npm ci
npm run demo
npm test
```

<details>
<summary>Check the three counts and both readers</summary>

| What we count | Instants in virtual ms | Total |
| --- | --- | ---: |
| Ticks sent | 10, 30, 50, 70 | 4 |
| Ticks reaching the reducer | 10, 30, 50 | 3 |
| Increments | 30 | 1 |
| Models delivered to A | 0, 20, 30, 40 | 4 |
| Models delivered to B | 35, 40 | 2 |

Both readers see paused 1 at 40 ms. At 50 ms B is still listening. The reducer keeps the model and the comparison suppresses the repeat. At 70 ms the live source has lost its listener. The reducer never sees this tick. Neither departure sends a completion notification.

In the [marble test](../labs/pattern-matching/counter.test.mjs), find `expectSubscriptions`. The single interval from 0 to 60 ms checks the sharing policy directly. The output values alone cannot tell you how many times the source was subscribed.

</details>

### 3 · Same fields, different object

Change the paused tick handler to `() => ({ ...m })`. Run `npm run demo` again. Which two times acquire extra deliveries? Does the compiler object? Run `npm test` and inspect the first failure. Restore `() => m` before the assignment.

<details>
<summary>Check the counterexample</summary>

A receives an extra paused 0 at 10 ms. B receives an extra paused 1 at 50 ms. The type is correct and all pairs are covered. A fresh object changes the comparison result. Nothing changes at 70 ms because the handler never runs.

</details>

## Assignment

Add `'reset'` to the `Action` union in [counter.mts](../labs/pattern-matching/counter.mts). Run `npm run build` **before** writing any new rows. Find the two missing input pairs in the diagnostic.

The requirement is to reset the count to zero and **keep the mode**. Resetting a zero counter should cause no delivery. Write the rules and test them starting from paused 7, running 7 and running 0. What would `.otherwise(() => m)` have hidden?

<details>
<summary>Compare one solution and three assertions</summary>

The compiler identifies `["paused", "reset"]` and `["running", "reset"]`. Insert these two rows just before `.exhaustive()`.

```ts
.with(['paused', 'reset'],  () => m.count === 0 ? m : { ...m, count: 0 })
.with(['running', 'reset'], () => m.count === 0 ? m : { ...m, count: 0 })
```

Add this test to [counter.test.mjs](../labs/pattern-matching/counter.test.mjs) and run `npm test`.

```js
test('Reset keeps the mode and reuses a zero model', () => {
  const zero = { mode: 'running', count: 0 }
  assert.deepEqual(update({ mode: 'paused', count: 7 }, 'reset'), initial)
  assert.deepEqual(update({ mode: 'running', count: 7 }, 'reset'), zero)
  assert.equal(update(zero, 'reset'), zero)
})
```

A catch-all would have left both counts at seven. Now try a single pattern with `P._` in the mode position and `'reset'` in the action position. The two handlers agree. Should a future third mode inherit this rule automatically? Import `P` from `ts-pattern` if you try it.

</details>

**Recording cue** · Freeze the demo at 50 ms. Point at the line where the action reaches `scan`. Jump to 70 ms and ask which line has vanished. Then show the single source subscription in the test.

## Sources and interpretation

[Tauan Camargo’s article](https://dev.to/tauantcamargo/how-ts-pattern-can-improve-your-code-readability-37dd) introduces matching on status and nested data. The [ts-pattern reducer example](https://github.com/gvergnaud/ts-pattern#readme) matches a state and an event together. See [the book’s Haskell comparison](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/pattern-matching.md#from-haskell-equations-to-typescript) for the four equations.

The counter, reset policy and timings are teaching choices. The lab uses TypeScript 5.8.3, ts-pattern 5.9.2 and RxJS 7.8.2. Inspect [distinctUntilChanged](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) for the default comparison and [shareReplay](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) for what changes after normal completion.

## Essential Statements

> **Pattern matching makes the behavioral rules of a function visible in its definition.**

> **An exhaustive pattern match turns a state transition table into a compiler-checked executable specification.**

> **RxJS determines how values flow over time. Pattern matching determines how a computation responds to the values that arrive.**

[Read the three statements in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#pattern-matching-in-typescript)

[Series credits](../credits.md) · **Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author**
