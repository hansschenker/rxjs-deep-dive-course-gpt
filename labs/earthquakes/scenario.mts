// Fictional reports, reference answers and durations. No external services.
import { AsyncSubject, concatAll, defer, mergeAll, tap } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { withCountry, type Flatten, type Lookup, type Report } from './earthquakes.mjs'

export type Start = 'arrival' | 'connection'
export type Policy = 'merge' | 'concat'
export type Entry = Readonly<{
  at: number
  kind: 'report' | 'start' | 'connect' | 'ready' | 'show' | 'complete' | 'close'
  id: string | null
}>

const a: Report = { id: 'A', latitude: 46.95, longitude: 7.45 }
const b: Report = { id: 'B', latitude: 37.98, longitude: 23.73 }
const c: Report = { id: 'C', latitude: 35.68, longitude: 139.69 }

const observations = {
  a: { report: a, country: 'Switzerland', duration: 300 },
  b: { report: b, country: 'Greece', duration: 50 },
  c: { report: c, country: 'Japan', duration: 60 }
}

export const replay = (start: Start, policy: Policy, closeAt?: number, includeC = false) => {
  const clock = new TestScheduler(() => {})
  const trace: Entry[] = []
  const record = (kind: Entry['kind'], id: string | null = null) =>
    trace.push({ at: clock.now(), kind, id })

  clock.run(({ cold }) => {
    const reports$ = cold<Report>(
      includeC ? 'a 99ms b 29ms c|' : 'a 99ms b|', { a, b, c }
    ).pipe(tap(report => record('report', report.id)))

    // A job belongs to the simulated service. A reader can leave without aborting it.
    // One subject per job retains its completed answer for a late connection.
    const launch = (report: Report) => {
      const job = Object.values(observations).find(row => row.report.id === report.id)
      if (!job) throw new Error('No simulated country for report ' + report.id)
      const answer = new AsyncSubject<string>()
      record('start', report.id)
      clock.schedule(() => {
        record('ready', report.id)
        answer.next(job.country)
        answer.complete()
      }, job.duration)
      return answer.asObservable()
    }

    const lookup: Lookup = report => {
      const reply$ = start === 'arrival' ? launch(report) : defer(() => launch(report))
      return reply$.pipe(tap({ subscribe: () => record('connect', report.id) }))
    }

    const flatten: Flatten = policy === 'merge' ? mergeAll() : concatAll()
    const reader = withCountry(reports$, lookup, flatten).subscribe({
      next: ({ report }) => record('show', report.id),
      complete: () => record('complete')
    })
    if (closeAt !== undefined) {
      clock.schedule(() => {
        if (!reader.closed) {
          reader.unsubscribe()
          record('close')
        }
      }, closeAt)
    }
  })
  return trace
}

export const schedules = () => {
  const traces: Record<string, Entry[]> = {}
  for (const start of ['arrival', 'connection'] as const) {
    for (const policy of ['merge', 'concat'] as const) {
      const key = start + '-' + policy
      traces[key] = replay(start, policy)
      traces[key + '-close'] = replay(start, policy, 120)
    }
  }
  return traces
}
