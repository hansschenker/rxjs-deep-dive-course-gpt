// 01.2 · Let both lookups answer, even if the traveller has typed again.
import { debounceTime, map, mergeMap, timer, type Observable, type SchedulerLike } from 'rxjs'

export type Query = 'Ber' | 'Bern'
export type Reply = Readonly<{ query: Query, station: string }>

export const requests = (edits$: Observable<Query>, clock: SchedulerLike) =>
  edits$.pipe(debounceTime(100, clock))

// Waiting for quiet controls when a lookup starts. A new edit still leaves
// the previous lookup connected. Module 15 changes that decision.
export const replies = (requests$: Observable<Query>, clock: SchedulerLike, berDelay = 240) =>
  requests$.pipe(
    mergeMap(query => {
      const delay = query === 'Ber' ? berDelay : 50
      const station = query === 'Ber' ? 'Berlin' : 'Bern'
      return timer(delay, clock).pipe(map((): Reply => ({ query, station })))
    })
  )
