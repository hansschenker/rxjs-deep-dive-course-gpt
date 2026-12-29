import {
  concatMap, defer, exhaustAll, exhaustMap, finalize, map, mergeMap,
  switchMap, tap, type Observable, type OperatorFunction
} from 'rxjs'
import { TestScheduler } from 'rxjs/testing'

type Query = 'Ber' | 'Bern'
type Lookup = (query: Query) => Observable<Query>
type Step = OperatorFunction<Query, Query>
type Event = 'project' | 'connect' | 'reply' | 'close' | 'complete' | 'leave'
type Entry = readonly [ms: number, event: Event, query?: Query]

// The keys are teaching names. Only the right side uses RxJS operators.
export const policies = {
  mergeMapAll: (lookup: Lookup) => mergeMap(lookup),
  concatMapAll: (lookup: Lookup) => concatMap(lookup),
  switchMapAll: (lookup: Lookup) => switchMap(lookup),
  exhaustMapAll: (lookup: Lookup) => exhaustMap(lookup),
  separateMapThenExhaustAll: (lookup: Lookup) =>
    (queries: Observable<Query>) => queries.pipe(map(lookup), exhaustAll())
} satisfies Record<string, (lookup: Lookup) => Step>

export type Policy = keyof typeof policies

// Each reader gets a new virtual clock and its own on-demand lookups.
export const traceSearch = (policy: Policy, leaveAt?: number): readonly Entry[] => {
  const clock = new TestScheduler(() => {})
  const trace: Entry[] = []
  clock.run(({ cold }) => {
    const lookup: Lookup = query => {
      trace.push([clock.now(), 'project', query])
      return defer(() => {
        trace.push([clock.now(), 'connect', query])
        return cold<Query>(query === 'Ber' ? '300ms (r|)' : '50ms (r|)', { r: query })
      }).pipe(finalize(() => trace.push([clock.now(), 'close', query])))
    }
    const queries = cold<Query>('a 99ms b|', { a: 'Ber', b: 'Bern' })
    const result = queries.pipe(
      policies[policy](lookup),
      tap({
        next: query => trace.push([clock.now(), 'reply', query]),
        complete: () => trace.push([clock.now(), 'complete'])
      })
    )
    const reader = result.subscribe()
    if (leaveAt !== undefined) {
      clock.schedule(() => {
        if (reader.closed) return
        trace.push([clock.now(), 'leave'])
        reader.unsubscribe()
      }, leaveAt)
    }
  })
  return trace
}
