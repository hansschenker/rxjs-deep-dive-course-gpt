import { combineLatest, filter, map, pipe, take, type Observable } from 'rxjs'
import { trim } from './dsl.mjs'

export type Predicate<T> = (value: T) => boolean

export const greaterThan = (limit: number): Predicate<number> =>
  value => value > limit

export const and = <T,>(left: Predicate<T>, right: Predicate<T>): Predicate<T> =>
  value => left(value) && right(value)

export const startingWith = (prefix: string): Predicate<string> =>
  query => query.startsWith(prefix)

export const stationQueries = (accept: Predicate<string>) =>
  pipe(map(trim), filter(accept))

// These are operators. Neither one has a connection to the keyboard.
const matching = stationQueries(startingWith('Ber'))
export const firstTwo = pipe(matching, take(2))

// The same inputs, the same predicate and one change to what the limit counts.
export const twoQueries = (edits$: Observable<string>, language$: Observable<string>) =>
  combineLatest([edits$.pipe(firstTwo), language$])

export const twoPairs = (edits$: Observable<string>, language$: Observable<string>) =>
  combineLatest([edits$.pipe(matching), language$]).pipe(take(2))
