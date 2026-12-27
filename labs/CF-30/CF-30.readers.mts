// Reuse the recovery run. All clocks start at zero. No server or shared queue is simulated.
import { replay } from './CF-30.scenario.mjs'

export type Reader = Readonly<{ retry: number, direct: number, group: number }>
export type DelayPolicy = (reader: number) => number

export const delayGroups = [1, 2, 5, 10] as const
export const spread = (groups: typeof delayGroups[number]): DelayPolicy =>
  reader => 25 + reader % groups

export const runReaders = (delayFor: DelayPolicy): Reader[] =>
  Array.from({ length: 100 }, (_, reader) => {
    const { attempts, ayse } = replay('recovery', delayFor(reader))
    const shownAt = (id: string) => {
      const event = ayse.shown.find(([, message]) => message === id)
      if (!event) throw new Error(`Reader ${reader} never received ${id}`)
      return event[0]
    }
    if (attempts.length !== 2) throw new Error(`Expected one retry for reader ${reader}`)
    return { retry: attempts[1], direct: shownAt('D43'), group: shownAt('G2') }
  })

export const summarize = (readers: readonly Reader[]) => {
  const starts = new Map<number, number>()
  for (const { retry } of readers) starts.set(retry, (starts.get(retry) ?? 0) + 1)
  return {
    total: readers.length,
    peak: Math.max(...starts.values()),
    firstRetry: Math.min(...starts.keys()),
    lastRetry: Math.max(...starts.keys()),
    lastD43: Math.max(...readers.map(reader => reader.direct)),
    lastG2: Math.max(...readers.map(reader => reader.group)),
    starts: Object.fromEntries(starts)
  }
}
