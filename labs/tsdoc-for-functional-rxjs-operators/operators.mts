import { asyncScheduler, debounceTime, shareReplay, throttleTime, type Observable } from 'rxjs'

/**
 * Bind the connection policy before the capacity and the source.
 * @param refCount - Whether zero readers should disconnect an active source.
 * @returns A factory that takes a buffer size and produces a replay operator.
 */
const shareReplayWith = (refCount: boolean) => (bufferSize: number) =>
  <T,>(source$: Observable<T>) => source$.pipe(shareReplay({ bufferSize, refCount }))

/**
 * Share one connection and replay recent values to late subscribers.
 * The first reader connects. When the last reader leaves an active source,
 * disconnect and clear the buffer. Completion preserves the buffer.
 * After an error the next reader starts fresh.
 *
 * @param bufferSize - Maximum number of recent values to replay. Use a positive integer.
 * @returns An operator that shares the source and preserves its value type.
 * @example
 * ```ts
 * const state$ = interval(1000).pipe(replayWhileObserved(1))
 * ```
 */
export const replayWhileObserved = shareReplayWith(true)

/**
 * Keep collecting values through gaps between readers after the first subscription.
 * For a live source, place its stop signal upstream of replay. Completion
 * preserves the buffer. After an error the next reader starts fresh.
 *
 * @param bufferSize - Maximum number of recent values to replay. Use a positive integer.
 * @returns A type-preserving operator that keeps the connection alive at zero readers.
 * @example
 * ```ts
 * const sessionClosed$ = timer(60_000)
 * const history$ = interval(1000).pipe(takeUntil(sessionClosed$), replayKeepConnected(10))
 * ```
 */
export const replayKeepConnected = shareReplayWith(false)

/**
 * Emit the latest pending value when the throttle window ends.
 * Later arrivals leave the deadline unchanged. Each emission opens another window
 * while the source is active. Completion waits for pending delivery. Unsubscribing cancels it.
 *
 * @param milliseconds - Duration of each throttle window in milliseconds.
 * @returns A type-preserving operator that emits on the trailing edge.
 * @example
 * ```ts
 * const last$ = of('a', 'b', 'c').pipe(throttleTrailing(300)) // 'c' at 300 ms
 * ```
 */
export const throttleTrailing = (milliseconds: number) => <T,>(source$: Observable<T>) =>
  source$.pipe(throttleTime(milliseconds, asyncScheduler, { leading: false, trailing: true }))

/**
 * Emit the latest value after a quiet interval. Every arrival restarts the wait.
 * Completion flushes the pending value immediately. Error or unsubscription discards it.
 *
 * @param milliseconds - Required silence in milliseconds after the latest arrival.
 * @returns A type-preserving debounce operator with a separate timer per subscription.
 * @example
 * ```ts
 * const settled$ = of('B', 'Bern').pipe(waitForSilence(300)) // 'Bern' on completion
 * ```
 */
export const waitForSilence = (milliseconds: number) => <T,>(source$: Observable<T>) =>
  source$.pipe(debounceTime(milliseconds))
