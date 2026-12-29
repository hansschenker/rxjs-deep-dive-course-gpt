// Scala 2.13.16 · scalac Derivation.scala && scala Derivation
import scala.collection.mutable.ListBuffer
import scala.util.{Failure, Success, Try}

object Derivation extends App {
  // 1. Simplify. Each call to edits() creates an independent cursor.
  type Step[T] = Try[Option[T]]
  type Iterator[T] = () => Step[T]
  type Iterable[T] = () => Iterator[T]

  val edits: Iterable[String] = () => {
    val cursor = List("B", "Be", "Ber", "Bern").iterator
    () => Try(cursor.nextOption())
  }
  val next = edits()
  val pulled = List.fill(5)(next())
  assert(pulled == List(Success(Some("B")), Success(Some("Be")),
    Success(Some("Ber")), Success(Some("Bern")), Success(None)))
  assert(edits()() == pulled.head)

  // 2. Dualize. The producer now decides when to deliver each step.
  type Push[T] = (Step[T] => Unit) => Unit

  def push[T](source: Iterable[T]): Push[T] = send => {
    val read = source()
    var more = true
    while (more) {
      val step = read()
      send(step)
      more = step.fold(_ => false, _.isDefined)
    }
  }
  val pushed = ListBuffer.empty[Step[String]]
  push(edits)(step => pushed += step)
  assert(pushed.toList == pulled)

  // 3. Complexify. Route the three possible outcomes to separate functions.
  type Expanded[T] = (Throwable => Unit, () => Unit, T => Unit) => Unit

  def expand[T](source: Push[T]): Expanded[T] =
    (onError, onCompleted, onNext) => source {
      case Failure(e)       => onError(e)
      case Success(None)    => onCompleted()
      case Success(Some(x)) => onNext(x)
    }
  val expanded = expand(push(edits))

  // 4. Encapsulate. Pass all three functions together.
  type Handlers[T] = (Throwable => Unit, () => Unit, T => Unit)
  type Grouped[T] = Handlers[T] => Unit
  val grouped: Grouped[String] = expanded.tupled

  // 5. Manage lifetime. This finite source finishes synchronously, so the
  // returned subscription is already closed. The live RxJS lab can stop early.
  type Connected[T] = Handlers[T] => Subscription

  def connect[T](source: Grouped[T]): Connected[T] = handlers => {
    source(handlers)
    new Subscription {
      def unsubscribe(): Unit = ()
      def isUnsubscribed: Boolean = true
    }
  }

  // 6. Reconstruct. Give each role a name and a public interface.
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

  def observable[T](start: Connected[T]): Observable[T] = new Observable[T] {
    def subscribe(o: Observer[T]): Subscription =
      start((o.onError, o.onCompleted, o.onNext))
  }

  def trace(source: Observable[String]): List[String] = {
    val seen = ListBuffer.empty[String]
    val subscription = source.subscribe(new Observer[String] {
      def onNext(value: String): Unit = seen += value
      def onError(error: Throwable): Unit = seen += s"error(${error.getMessage})"
      def onCompleted(): Unit = seen += "complete"
    })
    assert(subscription.isUnsubscribed)
    subscription.unsubscribe()
    seen.toList
  }

  val completed = trace(observable(connect(grouped)))
  val broken: Iterable[String] = () => () => Failure(new Exception("lost"))
  val failed = trace(observable(connect(expand(push(broken)).tupled)))
  assert(completed == List("B", "Be", "Ber", "Bern", "complete"))
  assert(failed == List("error(lost)"))
  println(completed.mkString(" → "))
  println(failed.mkString(" → "))
}
