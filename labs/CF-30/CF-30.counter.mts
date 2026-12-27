// A press can carry any payload. The counting rule needs only its occurrence.
import { scan, shareReplay, startWith, type Observable } from 'rxjs'

const increment = (count: number) => count + 1

export const countPresses = (presses$: Observable<unknown>) =>
  presses$.pipe(
    scan(increment, 0),
    startWith(0),
    shareReplay({ bufferSize: 1, refCount: true })
  )
