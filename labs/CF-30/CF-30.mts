// CF-30 · One subscription owns one reader's memory across connection changes.
import {
  EMPTY, catchError, concatMap, distinct, merge, retry, scan, switchMap, timer,
  type Observable, type SchedulerLike
} from 'rxjs'

type Chat = 'direct' | 'group'
export type Message = Readonly<{ id: string, chat: Chat, position: number, text: string }>
export type Connection = Readonly<{
  live$: Observable<Message>
  history$: Observable<Message>
}>
export type Connections = Observable<Connection | null>

// A useful counterexample. Even a perfect duplicate check can display 43 first.
export const receiveOnce = (connections$: Connections) =>
  connections$.pipe(
    switchMap(link => link ? merge(link.live$, link.history$) : EMPTY),
    distinct(message => message.id)
  )

type Cursor = Readonly<{ next: number, waiting: ReadonlyMap<number, Message> }>
type Inbox = Readonly<{
  chats: Record<Chat, Cursor>
  ready: readonly Message[]
}>

const start = (): Cursor => ({ next: 1, waiting: new Map() })
const initial: Inbox = { chats: { direct: start(), group: start() }, ready: [] }

// IDs are stable across sources. Each chat has one message at each position from 1.
const accept = ({ chats }: Inbox, message: Message): Inbox => {
  const { chat, position } = message
  let { next } = chats[chat]
  const waiting = new Map(chats[chat].waiting)
  waiting.set(position, message)

  const ready: Message[] = []
  while (waiting.has(next)) {
    ready.push(waiting.get(next)!)
    waiting.delete(next)
    next++
  }
  return { chats: { ...chats, [chat]: { next, waiting } }, ready }
}

export const displayInOrder = (connections$: Connections) =>
  receiveOnce(connections$).pipe(
    scan(accept, initial),
    concatMap(inbox => inbox.ready)
  )

export type HistoryIssue = Readonly<{ status: 'retrying' | 'unavailable', cause: unknown }>

// Only a fresh subscription to the history source repeats the read.
// The owner can cancel the wait or the in-flight read by replacing the connection.
export const recoverHistory = (
  history$: Observable<Message>,
  waitMs: number,
  clock: SchedulerLike,
  report: (issue: HistoryIssue) => void
) => history$.pipe(
  retry({
    count: 1,
    delay: cause => {
      report({ status: 'retrying', cause })
      return timer(waitMs, clock)
    }
  }),
  catchError(cause => {
    report({ status: 'unavailable', cause })
    return EMPTY
  })
)
