// The same virtual printer records Branch subscriptions and early cancellation.
import { map, of, tap, timer, type Observable } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'

export function createPrinter(clock: TestScheduler, durationMs = 1000) {
  let starts = 0
  const print = (ticket: string) => timer(durationMs).pipe(
    map(() => ticket),
    tap({
      subscribe: () => {
        starts++
        console.log(clock.now(), 'ms · start', ticket)
      },
      unsubscribe: () => console.log(clock.now(), 'ms · cancel', ticket)
    })
  )
  return { print, countStarts: () => starts }
}

type Workflow = (
  readOne: () => Observable<string>,
  print: (ticket: string) => Observable<string>
) => Observable<string>

// Each run has its own clock, tickets, connection and printer.
export function runStation(workflow: Workflow, closeAt?: number) {
  const clock = new TestScheduler(() => {})
  const { print, countStarts } = createPrinter(clock)
  const unread = ['A', 'B', 'C']
  const readOne = () => {
    const ticket = unread.shift()
    if (ticket === undefined) throw new Error('No more tickets')
    console.log(clock.now(), 'ms · read', ticket)
    return of(ticket)
  }

  console.log(closeAt === undefined ? 'Full run' : 'Disconnect at ' + closeAt + ' ms')
  clock.run(() => {
    const receipts$ = workflow(readOne, print)
    const connection = receipts$.subscribe(ticket => console.log(clock.now(), 'ms · done', ticket))
    if (closeAt !== undefined) clock.schedule(() => connection.unsubscribe(), closeAt)
  })
  console.log('Print starts', countStarts(), '· Unread tickets', unread.join(', ') || 'none')
}
