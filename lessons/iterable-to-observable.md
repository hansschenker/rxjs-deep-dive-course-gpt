# From Iterable to Observable

[Course](../README.md) · [Lesson 3](03-rx-net.md#run-the-card-exercise-twice) · [Part 5](../course-outline.md#5-compose-a-sequence-of-events) · [RxJS experiment](#rxjs-experiment) · [Run the code](../labs/iterable-to-observable/README.md)

*Companion lesson · RxJS 7.8.2 · Hans Schenker, author and teaching direction · ChatGPT (OpenAI), AI co-author*

Take the four cards from [Lesson 2](02-linq.md#put-four-cards-on-the-desk) and trim the spaces around `Be`. Each card records one edit as a traveller types a station name. Lay them face down and read them in order.

| Move | The reader asks for a card | The holder delivers to a registered reader |
| --- | --- | --- |
| 1 | Ask and get **B** | Receive **B** |
| 2 | Ask and get **Be** | Receive **Be** |
| 3 | Ask and get **Ber** | Receive **Ber** |
| 4 | Ask and get **Bern** | Receive **Bern** |
| 5 | Ask and discover that the stack is empty | Receive the announcement that the sequence is complete |

**Stop after Bern. How do you know it was the last card?** A pause could mean the traveller is still typing. In the first round the reader has to ask again. In the second, the holder can announce the end without another request.

Erik Meijer’s derivation starts with this question of initiative. We will keep the three possible outcomes of a read, change who initiates each delivery, then give the reader control over the connection. The six step names below organize our reconstruction of the argument. The [Scala companion](../labs/iterable-to-observable/Derivation.scala) makes each change in type executable.

## 1. Simplify

Ask two different questions. **Where do I start reading?** An Iterable opens a cursor. **What comes next?** Calling the cursor advances that particular reading.

```scala
import scala.util.{Try, Success, Failure}

type Step[T]     = Try[Option[T]]
type Iterator[T] = () => Step[T]
type Iterable[T] = () => Iterator[T]
```

Substitute the definitions to see both calls in one line.

```scala
type Iterable[T] = () => (() => Try[Option[T]])
```

These are small teaching types. We have combined the end check, reading a value and reporting an exception into a single step. The outer function creates a cursor. The inner function remembers its position.

```scala
val edits: Iterable[String] = () => {
  val cursor = List("B", "Be", "Ber", "Bern").iterator
  () => Try(cursor.nextOption())
}

val pull = edits()
pull()      // Success(Some("B"))
pull()      // Success(Some("Be"))

edits()()   // Success(Some("B"))
edits()()   // Success(Some("B"))
```

Why did **Be** disappear in the second pair? Each call to `edits()` opens a fresh cursor over this list. Reuse `pull` and its fifth call returns `Success(None)`. A broken read would give `Failure(e)`.

## 2. Dualize

Keep `Step[T]` exactly as it is. What would change if the holder could deliver a step to the reader?

| Question | Pull | Push |
| --- | --- | --- |
| What crosses the boundary at setup? | The source returns a way to ask for a step. | The reader supplies a way to receive a step. |
| Who makes each subsequent call? | The reader calls the cursor. | The producer calls the receiver. |
| Where is the step? | In the return value. | In the argument. |

```scala
type Pull[T] = () => (() => Step[T])
type Push[T] = (Step[T] => Unit) => Unit
```

Read the change from the inside out. The operation `() => Step[T]` becomes `Step[T] => Unit`. Then the outer operation that returned the cursor becomes one that accepts the receiver. In full, the new shape is `(Try[Option[T]] => Unit) => Unit`.

This is the “flip the arrows” insight. In the small Scala sketch, `Unit` means the receiver has no useful result to send back. The sketch leaves resource cleanup aside for now. It says nothing about a delay. A producer may deliver all four cards before the setup call returns.

## 3. Complexify

One receiver of `Try[Option[T]]` has to inspect every result. Give the producer a separate operation for each possible outcome instead.

| One result | Scala operation | RxJS notification | May another value follow? |
| --- | --- | --- | --- |
| `Success(Some(x))` | `onNext(x)` | `next(x)` | Yes |
| `Success(None)` | `onCompleted()` | `complete()` | No |
| `Failure(e)` | `onError(e)` | `error(e)` | No |

```scala
type Expanded[T] = (Throwable => Unit, () => Unit, T => Unit) => Unit

def expand[T](source: Push[T]): Expanded[T] =
  (onError, onCompleted, onNext) => source {
    case Failure(e)       => onError(e)
    case Success(None)    => onCompleted()
    case Success(Some(x)) => onNext(x)
  }
```

The pattern match happens once in the adapter. Each reader can now implement the three operations directly. A producer that already knows which outcome occurred can call the corresponding operation directly, too. The type lists the operations. The protocol adds the rule that a terminal notification ends delivery.

## 4. Encapsulate

The three operations belong to one reader. Group them and pass that reader as one argument.

```scala
type Handlers[T] = (Throwable => Unit, () => Unit, T => Unit)
type Grouped[T]  = Handlers[T] => Unit

val expanded: Expanded[String] = expand(push(edits))
val grouped: Grouped[String] = expanded.tupled
```

Here `push` is the [finite adapter in the Scala companion](../labs/iterable-to-observable/Derivation.scala). It opens the cursor and reads until the first end or failure. Scala’s `tupled` lets the same function accept one tuple in place of three arguments. Step 6 gives the group a name, `Observer[T]`, and gives each operation a method name.

## 5. Manage lifetime

The board and a traveller’s phone both receive Bern. The board is switched off. The phone still needs Basel. **Whose decision is it to stop?**

```scala
type Grouped[T]   = Handlers[T] => Unit
type Connected[T] = Handlers[T] => Subscription
```

The result of connecting now gives the caller a handle for that particular connection. The board can call `unsubscribe()` without asking the producer to finish the station feed. The phone retains its own connection.

A terminal notification travels **to** the reader. Unsubscription starts **with** the reader and releases its connection. The act of unsubscribing sends no fourth notification. The effect on the underlying work depends on how the source is shared and what cleanup it provides.

## 6. Reconstruct

Give each responsibility a name. The first trait offers the connection. The second describes what the reader can receive. The third lets the caller release the connection.

```scala
trait Observable[T] {
  def subscribe(observer: Observer[T]): Subscription
}

trait Observer[T] {
  def onNext(value: T): Unit
  def onError(error: Throwable): Unit
  def onCompleted(): Unit
}

trait Subscription {
  def unsubscribe(): Unit
  def isUnsubscribed: Boolean
}
```

Read the first method as a function again. Its shape is **`Observer[T] => Subscription`**. The reader supplies the Observer when it subscribes. The Observable can be passed around and composed before anyone connects. Each call to `subscribe` establishes a connection and returns its handle, which may already be closed.

| In the Scala sketch | In RxJS 7.8.2 | What to inspect |
| --- | --- | --- |
| `source.subscribe(observer)` | `source$.subscribe(observer)` | When does this reader connect? |
| `onNext`, `onError`, `onCompleted` | `next`, `error`, `complete` | Which notifications reach this reader? |
| `subscription.unsubscribe()` | `subscription.unsubscribe()` | Who leaves early? |
| `subscription.isUnsubscribed` | `subscription.closed` | Is the connection still open? |

## RxJS experiment

[Download the offline lab](https://github.com/hansschenker/rxjs-deep-dive-course-gpt/raw/refs/heads/main/labs/iterable-to-observable/Pull-Push-Lab.html) · [TypeScript source](../labs/iterable-to-observable/protocol.mts) · [Eight executable checks](../labs/iterable-to-observable/protocol.test.mts)

### Round A · Who asks for the fifth card?

Press **Pull a card** four times. Leave the display on Bern as long as you like. Predict the fifth result, then press once more.

Compare that with one subscription to the same four edits. In this example `from` reads the array synchronously and each subscription starts its own traversal. The receiver makes no request for card five.

```ts
import { from } from 'rxjs'

const edits$ = from(['B', 'Be', 'Ber', 'Bern'])
const connection = edits$.subscribe({
  next: value => console.log(value),
  error: error => console.log(error),
  complete: () => console.log('done')
})
console.log(connection.closed) // true
```

**Could we stop at B by calling `connection.unsubscribe()` on the next line?** All four values and completion have already been delivered. To let the first value end the sequence for this reader, apply `take(1)` before subscribing. The reader then receives **B** and **completion**.

### Round B · Who gets Basel?

Choose **Complete** and press **Next** once per row. Pause before each step and predict what will appear in each history. Press **Reset**, choose **Error** and repeat.

| Step | Action | Board history gains | Phone history gains |
| --- | --- | --- | --- |
| 1 | Connect both readers | Nothing | Nothing |
| 2 | Send Bern | `next("Bern")` | `next("Bern")` |
| 3 | Disconnect the board | Nothing | Nothing |
| 4 | Send Basel | Nothing | `next("Basel")` |
| 5 | Finish or fail | Nothing | `complete()` or `error(Link lost)` |

Here a single `Subject` shares a live feed. Each button press supplies the timing. The Subject delivers synchronously to the readers connected at that instant and keeps no history for late arrivals. The lists on screen belong to the readers.

```ts
import { Subject, type Observer } from 'rxjs'

const reader = (name: string): Observer<string> => ({
  next: city => console.log(name, city),
  error: error => console.log(name, error.message),
  complete: () => console.log(name, 'done')
})

const stations = new Subject<string>()
const board = stations.subscribe(reader('Board'))
const phone = stations.subscribe(reader('Phone'))

stations.next('Bern')
board.unsubscribe()
console.log(board.closed, phone.closed) // true, false
stations.next('Basel')
stations.complete() // For the second run use stations.error(new Error('Link lost'))
console.log(board.closed, phone.closed) // true, true
```

### Worksheet · What can the evidence tell you?

1. A reader reports only Bern. Can you tell whether the reader left or the source is simply quiet?
2. Both connections are closed. Did both readers receive a terminal notification?
3. Replace the manual exit with `stations.pipe(take(1))` for the board. Which two things change even though it still displays Bern?
4. Connect a third reader after Bern and before Basel. What is its first station?

<details>
<summary>Compare your predictions with the checks</summary>

1. A value history alone cannot distinguish those cases. Inspect the connection as well.
2. Only the phone heard the ending. The board left silently. The final `closed` flags alone cannot explain why either connection closed.
3. The board now receives completion immediately after Bern and its source connection closes at that first delivery. In the manual run it remains connected until step 3 and receives no completion. Check 8 measures both the notifications and the subscription intervals in virtual time.
4. Basel. The live Subject does not replay Bern. Check 7 also verifies that a quiet connection can still be open.

</details>

## Essential Statements

> **Observable establishes the connection.**

> **Observer defines how notifications are received.**

> **Subscription provides control over the lifetime of the connection.**

[Essential Statements 250–252 in the glossary](https://github.com/hansschenker/rxjs-cse-glossary/blob/main/ESSENTIAL-STATEMENTS.md#from-iterable-to-observable) · [Series credits](../credits.md)

## Sources and scope

- Erik Meijer’s lessons in [Principles of Reactive Programming](https://www.youtube.com/playlist?list=PLMhMDErmC1TdBMxd3KnRfYiBV2ELvLyxN) and his paper [Subject/Observer is Dual to Iterator](https://csl.stanford.edu/~christos/pldi2010.fit/meijer.duality.pdf) give the argument for duality. The paper includes resource disposal. Our small types postpone lifetime management until step 5.
- [Worksheet 4.2](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.2Iterables2Observables.sc) and [worksheet 4.3](https://github.com/vasnake/Principles-of-Reactive-Programming/blob/66b432473a81342569394c331fc092b8f39505de/worksheets/src/main/scala/ws4.3Iterables2Observables2.sc#L45-L86) are companion study notes. Our Scala types model the reasoning. The station experiment and Essential Statements are course material.
- RxJS 7.8.2 source for [Observable](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts), [Observer](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/types.ts), [Subscription](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) and [Subject](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subject.ts).
- [Book companion · Why does Iterable have two pairs of parentheses?](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c43b91350b4f9b0bbf8824f3804facf20a05c1d2/chapters/03-rx-net.md#why-does-iterable-have-two-pairs-of-parentheses)
