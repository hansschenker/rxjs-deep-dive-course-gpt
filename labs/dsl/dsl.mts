import { filter, map, pipe, reduce, take, takeUntil, type Observable } from 'rxjs'

export const trim = (text: string) => text.trim()
export const longEnough = (query: string) => query.length >= 2

// Compose a reusable operator. Where is the counter?
export const firstTwoMatches = pipe(map(trim), filter(longEnough), take(2))
export const matchesAmongFirstTwo = pipe(map(trim), take(2), filter(longEnough))

// Who receives completion when the clerk presses Finish?
const sum = (total: number, apples: number) => total + apples

export const finishInput = (finish$: Observable<unknown>) =>
  pipe(takeUntil<number>(finish$), reduce(sum, 0))

export const finishDisplay = (finish$: Observable<unknown>) =>
  pipe(reduce(sum, 0), takeUntil<number>(finish$))
