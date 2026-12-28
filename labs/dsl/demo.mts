import { toArray, type Observable } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { finishDisplay, finishInput, firstTwoMatches, matchesAmongFirstTwo } from './dsl.mjs'
import { packing, station } from './scenario.mjs'
import { receiptForExactly, receiptForUpTo, usefulStationSearches } from './ticket-desk.mjs'

const clock = new TestScheduler(() => {})
clock.run(({ hot, cold }) => {
  const edits$ = station(hot)
  const closingEdits$ = hot('a 39ms b 29ms |', { a: 'B', b: ' Be ' })
  const report$ = edits$.pipe(firstTwoMatches, toArray())
  const { crates$, finish$ } = packing(cold)

  const read = (label: string, source$: Observable<unknown>) => source$.subscribe({
    next: value => console.log(clock.now(), 'ms', label, value),
    complete: () => console.log(clock.now(), 'ms', label, 'complete')
  })

  read('First two matches', report$)
  read('Clerk at closing time', closingEdits$.pipe(usefulStationSearches, receiptForUpTo(2)))
  read('Auditor at closing time', closingEdits$.pipe(usefulStationSearches, receiptForExactly(2)))
  read('Matches among first two', edits$.pipe(matchesAmongFirstTwo, toArray()))
  read('Finish input', crates$.pipe(finishInput(finish$)))
  read('Finish display', crates$.pipe(finishDisplay(finish$)))

  const early = read('Early exit', report$)
  clock.schedule(() => read('Reader joining at 50 ms', report$), 50)
  clock.schedule(() => {
    early.unsubscribe()
    console.log(clock.now(), 'ms Early exit disconnected')
  }, 70)
})
