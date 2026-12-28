// Predictions for lessons/principles.md and assignments/100-readers.md.
// The Earthquakes Lab separately records the start of each service-owned job.
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  EMPTY, concatMap, count, filter, first, from, last, map, max, merge, mergeMap, min,
  reduce, scan, share, shareReplay, startWith, take, takeLast, takeUntil, throwIfEmpty, toArray,
  type Observable
} from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { runReaders, spread, summarize } from './CF-30.readers.mjs'

const clock = () => new TestScheduler(assert.deepEqual)
const add = (a: number, b: number) => a + b

test('State · derive four reports, including an empty day', () => {
  for (const xs of [[4, 2, 7], []]) {
    const input$ = from(xs)
    const reports: [Observable<unknown>, Observable<unknown>, unknown[]][] = [
      [input$.pipe(count()), input$.pipe(reduce(n => n + 1, 0)), [xs.length]],
      [input$.pipe(min()), input$.pipe(reduce((a: number, b: number) => a < b ? a : b)), xs.length ? [2] : []],
      [input$.pipe(max()), input$.pipe(reduce((a: number, b: number) => a > b ? a : b)), xs.length ? [7] : []],
      [input$.pipe(toArray()), input$.pipe(reduce((items, x) => [...items, x], [] as number[])), [xs]]
    ]
    for (const [named, derived, expected] of reports) {
      for (const report$ of [named, derived]) {
        const actual: unknown[] = []
        report$.subscribe({ next: x => actual.push(x), complete: () => actual.push('closed') })
        assert.deepEqual(actual, [...expected, 'closed'])
      }
    }
  }
})

test('State · the opening state covers the empty prefix', () => {
  clock().run(({ cold, expectObservable }) => {
    for (const [input, total] of [['-a-b-|', 13], ['-----|', 8]] as const) {
      const xs = cold(input, { a: 2, b: 3 })
      expectObservable(xs.pipe(reduce(add, 8))).toBe('-----(s|)', { s: total })
      expectObservable(xs.pipe(scan(add, 8), startWith(8), last())).toBe('-----(s|)', { s: total })
    }
  })
})

test('Transformation · test every magnitude or count matching reports at closing', () => {
  clock().run(({ cold, expectObservable }) => {
    const reports = cold('10ms a 9ms b 9ms c 9ms |', {
      a: { magnitude: 4 }, b: { magnitude: 2 }, c: { magnitude: 7 }
    })
    const magnitude = (report: { magnitude: number }) => report.magnitude
    const qualifies = (n: number) => n >= 4
    const readings = reports.pipe(map(magnitude))
    for (const result of [readings.pipe(map(qualifies)), reports.pipe(map(r => qualifies(magnitude(r))))]) {
      expectObservable(result).toBe('10ms t 9ms f 9ms t 9ms |', { t: true, f: false })
    }
    expectObservable(readings.pipe(filter(qualifies), count())).toBe('40ms (n|)', { n: 2 })
  })
})

test('Concurrency · one slot delays the second lookup until the first Branch completes', () => {
  for (const operator of ['concatMap', 'mergeMap'] as const) {
    clock().run(({ cold, expectObservable, expectSubscriptions }) => {
      const reports = cold('a 99ms b|')
      const a = cold('300ms (x|)')
      const b = cold('50ms (y|)')
      const lookup = (id: string) => id === 'a' ? a : b
      const policy = operator === 'concatMap' ? concatMap(lookup) : mergeMap(lookup, 1)
      expectObservable(reports.pipe(policy)).toBe('300ms x 49ms (y|)')
      expectSubscriptions(a.subscriptions).toBe('^ 299ms !')
      expectSubscriptions(b.subscriptions).toBe('300ms ^ 49ms !')
    })
  }
})

test('Communication · the late display distinguishes shared input, shared total and replay', () => {
  for (const [mode, late] of [
    ['input', '20ms b 9ms |'], ['total', '20ms s 9ms |'], ['replay', '15ms a 4ms s 9ms |']
  ] as const) {
    clock().run(({ cold, expectObservable, expectSubscriptions }) => {
      const values = { a: 2, b: 3, s: 5 }
      const xs = cold('10ms a 9ms b 9ms |', values)
      const inputs = merge(xs, EMPTY)
      const display = mode === 'input' ? inputs.pipe(share(), scan(add, 0))
        : mode === 'total' ? inputs.pipe(scan(add, 0), share())
        : inputs.pipe(scan(add, 0), shareReplay({ bufferSize: 1, refCount: true }))
      expectObservable(display).toBe('10ms a 9ms s 9ms |', values)
      expectObservable(display, '15ms ^').toBe(late, values)
      expectObservable(display, '25ms ^').toBe(mode === 'replay' ? '25ms s 4ms |' : '30ms |', values)
      expectSubscriptions(xs.subscriptions).toBe('^ 29ms !')
    })
  }
})

test('Lifecycle · Finish, silent completion, error and leaving have different effects', () => {
  for (const [event, finish, discard, closes] of [
    ['f', '25ms (s|)', '25ms |', 25],
    ['|', '40ms (t|)', '40ms (t|)', 40],
    ['#', '25ms #', '25ms #', 25],
    ['-', '', '', 25]
  ] as const) {
    clock().run(({ cold, expectObservable, expectSubscriptions }) => {
      const xs = cold('10ms a 9ms b 9ms c 9ms |', { a: 2, b: 3, c: 7 })
      const stop = cold('25ms ' + event, { f: false })
      const leave = event === '-' ? '25ms !' : undefined
      const totals = { s: 5, t: 12 }
      expectObservable(xs.pipe(takeUntil(stop), reduce(add, 0)), leave).toBe(finish, totals)
      expectObservable(xs.pipe(reduce(add, 0), takeUntil(stop)), leave).toBe(discard, totals)
      expectSubscriptions(xs.subscriptions).toBe(Array(2).fill('^ ' + (closes - 1) + 'ms !'))
    })
  }
})

test('Lifecycle · combine two limits and derive the first and last values', () => {
  clock().run(({ cold, expectObservable }) => {
    const xs = cold('-a-b-c-|')
    expectObservable(xs.pipe(take(3), take(2))).toBe('-a-(b|)')
    expectObservable(xs.pipe(take(2), take(3))).toBe('-a-(b|)')
    for (const result of [xs.pipe(first()), xs.pipe(take(1), throwIfEmpty())]) {
      expectObservable(result).toBe('-(a|)')
    }
    for (const result of [xs.pipe(last()), xs.pipe(takeLast(1), throwIfEmpty())]) {
      expectObservable(result).toBe('-------(c|)')
    }
  })
  for (const output of [
    EMPTY.pipe(first()), EMPTY.pipe(last()),
    EMPTY.pipe(take(1), throwIfEmpty()), EMPTY.pipe(takeLast(1), throwIfEmpty())
  ]) {
    let result = ''
    output.subscribe({ error: e => { result = e.name } })
    assert.equal(result, 'EmptyError')
  }
})

test('100 readers · measure peak demand and count all replies delivered by 85 ms', () => {
  // Predictions from the worksheet. The workflow supplies the observed times.
  const cases = [
    [1, 100, 81, 100], [2, 50, 82, 100], [5, 20, 85, 100], [10, 10, 90, 50]
  ] as const
  const acceptable: number[] = []
  for (const [groups, peak, last, onTime] of cases) {
    const readers = runReaders(spread(groups))
    const measured = summarize(readers)
    const delivered = readers.filter(r => r.direct <= 85).length
    assert.equal(readers.length, 100)
    assert.ok(readers.every(r => r.group === 72))
    assert.deepEqual([measured.peak, measured.lastD43, delivered], [peak, last, onTime])
    if (measured.peak <= 20 && delivered === 100) acceptable.push(groups)
  }
  assert.deepEqual(acceptable, [5])
})
