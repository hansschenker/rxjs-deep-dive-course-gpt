import { Subject, type Observer } from 'rxjs'

// A teaching model for one pull. The caller stops at complete or error.
export type Step<T> =
  | { kind: 'next', value: T }
  | { kind: 'complete' }
  | { kind: 'error', error: unknown }

export type Pull<T> = () => () => Step<T>

export const pullFrom = <T,>(source: Iterable<T>): Pull<T> => () => {
  const cursor = source[Symbol.iterator]()
  return () => {
    try {
      const step = cursor.next()
      return step.done ? { kind: 'complete' } : { kind: 'next', value: step.value }
    } catch (error) {
      return { kind: 'error', error }
    }
  }
}

// Record each pushed notification in the same format as one pull result.
export const record = <T,>(steps: Step<T>[]): Observer<T> => ({
  next: value => steps.push({ kind: 'next', value }),
  complete: () => steps.push({ kind: 'complete' }),
  error: error => steps.push({ kind: 'error', error })
})

export const cards = ['B', 'Be', 'Ber', 'Bern'] as const

// The order of the explicit calls determines the timing. All deliveries here are
// synchronous. The two subscriptions observe one live producer with no replay.
export const runStation = (ending: 'complete' | 'error') => {
  const stations = new Subject<string>()
  const board: Step<string>[] = []
  const phone: Step<string>[] = []
  const boardConnection = stations.subscribe(record(board))
  const phoneConnection = stations.subscribe(record(phone))

  stations.next('Bern')
  boardConnection.unsubscribe()
  const afterExit = { board: boardConnection.closed, phone: phoneConnection.closed }

  stations.next('Basel')
  if (ending === 'complete') stations.complete()
  else stations.error(new Error('Link lost'))

  const afterEnd = { board: boardConnection.closed, phone: phoneConnection.closed }
  return { board, phone, afterExit, afterEnd }
}
