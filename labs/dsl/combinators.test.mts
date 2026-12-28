import test from 'node:test'
import assert from 'node:assert/strict'
import { merge } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { and, firstTwo, greaterThan, startingWith, stationQueries, twoPairs, twoQueries } from './combinators.mjs'
import { language, station } from './scenario.mjs'

const clock = () => new TestScheduler(assert.deepEqual)
const pairs = { a: ['Ber', 'de'], b: ['Bern', 'de'], c: ['Bern', 'fr'] }

test('The result of and is another predicate that can be combined again', () => {
  const positiveAndEven = and(greaterThan(0), (n: number) => n % 2 === 0)
  const valid = and(positiveAndEven, greaterThan(10))
  assert.deepEqual([-2, 0, 2, 10, 11, 12].filter(valid), [12])
})

test('The predicate combinator also works on station names after trimming', () => {
  clock().run(({ hot, expectObservable }) => {
    const accept = and(startingWith('Be'), (q: string) => q.length === 2)
    expectObservable(station(hot).pipe(stationQueries(accept))).toBe('40ms b 459ms |', { b: 'Be' })
  })
})

test('Composing the display alone opens neither connection', () => {
  clock().run(({ hot, expectSubscriptions }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    twoQueries(edits$, language$)
    twoPairs(edits$, language$)
    expectSubscriptions(edits$.subscriptions).toBe([])
    expectSubscriptions(language$.subscriptions).toBe([])
  })
})

test('The operator from pipe emits strings and closes on the second prefix match', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    expectObservable(edits$.pipe(firstTwo)).toBe('90ms a 139ms (b|)', { a: 'Ber', b: 'Bern' })
    expectSubscriptions(edits$.subscriptions).toBe('^ 229ms !')
  })
})

test('Two queries give three pairs because French arrives after the query connection closes', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    expectObservable(twoQueries(edits$, language$)).toBe('90ms a 139ms b 9ms c 59ms |', pairs)
    expectSubscriptions(edits$.subscriptions).toBe('^ 229ms !')
    expectSubscriptions(language$.subscriptions).toBe('^ 299ms !')
  })
})

test('Two pairs close the whole display at 230 ms', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    expectObservable(twoPairs(edits$, language$)).toBe('90ms a 139ms (b|)', pairs)
    expectSubscriptions(edits$.subscriptions).toBe('^ 229ms !')
    expectSubscriptions(language$.subscriptions).toBe('^ 229ms !')
  })
})

test('Leaving at 235 ms closes the remaining language connection silently', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    expectObservable(twoQueries(edits$, language$), '235ms !').toBe('90ms a 139ms b', pairs)
    expectSubscriptions(edits$.subscriptions).toBe('^ 229ms !')
    expectSubscriptions(language$.subscriptions).toBe('^ 234ms !')
  })
})

test('A second reader at 50 ms misses German and gets its own latest pair at 240 ms', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    const display$ = twoQueries(edits$, language$)
    expectObservable(display$).toBe('90ms a 139ms b 9ms c 59ms |', pairs)
    expectObservable(display$, '50ms ^').toBe('240ms c 59ms |', pairs)
    expectSubscriptions(edits$.subscriptions).toBe(['^ 229ms !', '50ms ^ 179ms !'])
    expectSubscriptions(language$.subscriptions).toBe(['^ 299ms !', '50ms ^ 249ms !'])
  })
})

test('A limit on merged keyboards counts globally. A limit on each keyboard counts locally', () => {
  clock().run(({ hot, expectObservable, expectSubscriptions }) => {
    const names = { a: 'Ber', b: 'Bern', c: 'Berlin', d: 'Bern Wankdorf' }
    const left$ = hot('-a---c---|', names)
    const right$ = hot('---b---d-|', names)
    const oneCounter$ = merge(left$, right$).pipe(firstTwo)
    const twoCounters$ = merge(left$.pipe(firstTwo), right$.pipe(firstTwo))

    expectObservable(oneCounter$).toBe('-a-(b|)', names)
    expectObservable(twoCounters$).toBe('-a-b-c-(d|)', names)
    expectSubscriptions(left$.subscriptions).toBe(['^--!', '^----!'])
    expectSubscriptions(right$.subscriptions).toBe(['^--!', '^------!'])
  })
})
