// 02.2 · Both queries receive trimmed text. Only the order changes.
import { filter, take, type Observable } from 'rxjs'

export const atLeast = (minimum: number) =>
  (text: string) => text.length >= minimum

export const matchesAmongFirstTwo = (trimmed$: Observable<string>, minimum = 2) => {
  const useful = atLeast(minimum)
  return trimmed$.pipe(take(2), filter(useful))
}

export const firstTwoMatches = (trimmed$: Observable<string>, minimum = 2) => {
  const useful = atLeast(minimum)
  return trimmed$.pipe(filter(useful), take(2))
}
