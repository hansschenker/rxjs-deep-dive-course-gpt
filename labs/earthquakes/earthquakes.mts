// Two independent decisions. The adapter chooses when to start each job.
// The flattening operator chooses when to observe each Branch.
import { map, type Observable, type OperatorFunction } from 'rxjs'

export type Report = Readonly<{
  id: string
  latitude: number
  longitude: number
}>

export type Located = Readonly<{ report: Report, country: string }>
export type Lookup = (report: Report) => Observable<string>
export type Flatten = OperatorFunction<Observable<Located>, Located>

export const withCountry = (reports$: Observable<Report>, lookup: Lookup, flatten: Flatten) =>
  reports$.pipe(
    map(report => lookup(report).pipe(
      map(country => ({ report, country }))
    )),
    flatten
  )
