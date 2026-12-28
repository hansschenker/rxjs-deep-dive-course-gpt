import test from 'node:test'
import assert from 'node:assert/strict'
import { filter, map, take, toArray } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { finishDisplay, finishInput, firstTwoMatches, longEnough, matchesAmongFirstTwo, trim } from './dsl.mjs'
import { packing, station } from './scenario.mjs'
import { receiptForExactly, receiptForUpTo, usefulStationSearches } from './ticket-desk.mjs'

const clock = () => new TestScheduler(assert.deepEqual)

test('The clerk and auditor agree on a full receipt and disconnect after two matches', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const desk$ = edits$.pipe(usefulStationSearches, receiptForUpTo(2))
    const audit$ = edits$.pipe(usefulStationSearches, receiptForExactly(2))
    const receipt = { x: ['Be', 'Ber'] }
    expectObservable(desk$).toBe('90ms (x|)', receipt)
    expectObservable(audit$).toBe('90ms (x|)', receipt)
    expectSubscriptions(edits$.subscriptions).toBe(['^ 89ms !', '^ 89ms !'])
  })
})

test('Closing at 70 ms releases a short receipt only at the desk', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = hot('a 39ms b 29ms |', { a: 'B', b: ' Be ' })
    const desk$ = edits$.pipe(usefulStationSearches, receiptForUpTo(2))
    const audit$ = edits$.pipe(usefulStationSearches, receiptForExactly(2))
    expectObservable(desk$).toBe('70ms (x|)', { x: ['Be'] })
    expectObservable(audit$).toBe('70ms |')
    expectSubscriptions(edits$.subscriptions).toBe(['^ 69ms !', '^ 69ms !'])
  })
})

test('Neither reader issues blank receipts', () => {
  clock().run(({ hot, expectObservable }) => {
    const edits$ = hot('a 69ms |', { a: 'B' })
    expectObservable(edits$.pipe(usefulStationSearches, receiptForUpTo(2))).toBe('70ms |')
    expectObservable(edits$.pipe(usefulStationSearches, receiptForExactly(2))).toBe('70ms |')
  })
})

test('A non-positive or fractional receipt size is rejected before a reader connects', () => {
  for (const size of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => receiptForUpTo(size), RangeError)
    assert.throws(() => receiptForExactly(size), RangeError)
  }
})

test('Grouping the three operators preserves both match times and the connection', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const inline$ = edits$.pipe(map(trim), filter(longEnough), take(2))
    const grouped$ = edits$.pipe(firstTwoMatches)
    const matches = { b: 'Be', c: 'Ber' }
    expectObservable(inline$).toBe('40ms b 49ms (c|)', matches)
    expectObservable(grouped$).toBe('40ms b 49ms (c|)', matches)
    expectSubscriptions(edits$.subscriptions).toBe(['^ 89ms !', '^ 89ms !'])
  })
})

test('The second match arrives with the third edit', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const report$ = edits$.pipe(firstTwoMatches, toArray())
    expectObservable(report$).toBe('90ms (x|)', { x: ['Be', 'Ber'] })
    expectSubscriptions(edits$.subscriptions).toBe('^ 89ms !')
  })
})

test('Counting edits closes the connection after just one match', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const report$ = edits$.pipe(matchesAmongFirstTwo, toArray())
    expectObservable(report$).toBe('40ms (x|)', { x: ['Be'] })
    expectSubscriptions(edits$.subscriptions).toBe('^ 39ms !')
  })
})

test('Leaving at 70 ms discards the pending report without completion', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const report$ = edits$.pipe(firstTwoMatches, toArray())
    expectObservable(report$, '70ms !').toBe('')
    expectSubscriptions(edits$.subscriptions).toBe('^ 69ms !')
  })
})

test('A source error at 70 ms reaches the reader without a partial array', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const failure = new Error('Edit feed lost')
    const edits$ = hot('a 39ms b 29ms #', { a: 'B', b: ' Be ' }, failure)
    const report$ = edits$.pipe(firstTwoMatches, toArray())
    expectObservable(report$).toBe('70ms #', {}, failure)
    expectSubscriptions(edits$.subscriptions).toBe('^ 69ms !')
  })
})

test('Two readers of the same report keep separate counters and arrays', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const report$ = edits$.pipe(firstTwoMatches, toArray())
    expectObservable(report$).toBe('90ms (x|)', { x: ['Be', 'Ber'] })
    expectObservable(report$, '50ms ^').toBe('230ms (x|)', { x: ['Ber', 'Bern'] })
    expectSubscriptions(edits$.subscriptions).toBe(['^ 89ms !', '50ms ^ 179ms !'])
  })
})

test('Finish before reduce completes the input and releases 5', () => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const { crates$, finish$ } = packing(cold)
    expectObservable(crates$.pipe(finishInput(finish$))).toBe('25ms (x|)', { x: 5 })
    expectSubscriptions(crates$.subscriptions).toBe('^ 24ms !')
    expectSubscriptions(finish$.subscriptions).toBe('^ 24ms !')
  })
})

test('Finish after reduce completes the display and discards the total', () => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const { crates$, finish$ } = packing(cold)
    expectObservable(crates$.pipe(finishDisplay(finish$))).toBe('25ms |')
    expectSubscriptions(crates$.subscriptions).toBe('^ 24ms !')
    expectSubscriptions(finish$.subscriptions).toBe('^ 24ms !')
  })
})
