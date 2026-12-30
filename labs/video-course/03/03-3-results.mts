// 03.3 · One value per job. A virtual frame represents one millisecond.
import { concat, forkJoin, ignoreElements, map, merge, timer, VirtualTimeScheduler } from 'rxjs'
import type { Observable, SchedulerLike } from 'rxjs'

type Schedule = 'normal' | 'swap' | 'late'
export const makeJobs = (schedule: Schedule, clock: SchedulerLike) => {
  const a$ = timer(schedule === 'swap' ? 10 : 30, clock).pipe(map(() => 'A'))
  const reply$ = timer(schedule === 'swap' ? 30 : 10, clock).pipe(map(() => 'B'))
  // The extra timer extends B's lifetime without adding a second reply.
  const b$ = schedule === 'late'
    ? concat(reply$, timer(40, clock).pipe(ignoreElements()))
    : reply$
  return [a$, b$] as const
}

export const compareResults = (schedule: Schedule = 'normal') => {
  const clock = new VirtualTimeScheduler()
  const [a$, b$] = makeJobs(schedule, clock)
  const record = <T,>(source$: Observable<T>) => {
    const events: [number, T | 'complete'][] = []
    source$.subscribe({
      next: value => events.push([clock.now(), value]),
      complete: () => events.push([clock.now(), 'complete'])
    })
    return events
  }

  // Two independent experiments start at time zero. No source is shared.
  const merged = record(merge(a$, b$))
  const joined = record(forkJoin([a$, b$]))
  clock.flush()
  return { merged, joined }
}
