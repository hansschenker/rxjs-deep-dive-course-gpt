import type { Observable } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import {
  replayWhileObserved, replayKeepConnected, throttleTrailing, waitForSilence
} from './operators.mjs'

const clock = new TestScheduler(() => {})
const rows: string[][] = []

/**
 * Record one reader's notifications on the lab clock.
 * @param name - Label for the trace.
 * @param output$ - The reader's stream.
 * @returns The subscription so a reader can leave early.
 */
function watch(name: string, output$: Observable<string>) {
  const events = [name]
  rows.push(events)
  return output$.subscribe({
    next: value => events.push(value + ' at ' + clock.now()),
    complete: () => events.push('complete at ' + clock.now())
  })
}

clock.run(({ cold, hot, flush }) => {
  const counter = cold<string>('-a-b-c-d-|')
  const history = cold<string>('-a-b-c-d-|')

  // Hover over the public names inside pipe. Each buffer holds exactly one value.
  const count$ = counter.pipe(replayWhileObserved(1))
  const history$ = history.pipe(replayKeepConnected(1))
  for (const [name, shared$] of [['Counter', count$], ['History', history$]] as const) {
    const a = watch(name + ' A', shared$)
    clock.schedule(() => a.unsubscribe(), 2)
    clock.schedule(() => watch(name + ' B', shared$), 6)
  }

  const burst$ = hot<string>('a 99ms b 99ms c 399ms |')
  watch('Throttle', burst$.pipe(throttleTrailing(300)))
  watch('Silence', burst$.pipe(waitForSilence(300)))
  flush()

  console.log('Virtual milliseconds')
  for (const row of rows) console.log(row.join(' · '))
  for (const [name, input] of [['Counter', counter], ['History', history]] as const) {
    for (const run of input.subscriptions) {
      console.log(name, 'connect at', run.subscribedFrame, 'disconnect at', run.unsubscribedFrame)
    }
  }
})
