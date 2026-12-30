import assert from 'node:assert/strict'
import test from 'node:test'
import { from, tap, type Observable } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { cards, selectTrimmed } from './02-1-select.mjs'
import { matchesAmongFirstTwo, firstTwoMatches } from './02-2-order.mjs'
import { trimmed, pull, push } from './02-3-reads.mjs'

// All sources passed to this helper are synchronous, finite arrays.
const collect = (source$: Observable<string>) => {
  const values: string[] = []
  source$.subscribe(text => values.push(text))
  return values
}

test('02.1 · change only the outer spaces, in order, preserving all four cards', () => {
  assert.deepEqual(collect(selectTrimmed(from(cards))), ['B', 'Be', 'Ber', 'Bern'])
  assert.deepEqual(collect(selectTrimmed(from(cards))), trimmed)
})

test('02.1 · even a blank card has one output, and an inner space remains', () => {
  assert.deepEqual(collect(selectTrimmed(from(['   ', ' B e ']))), ['', 'B e'])
})

test('02.1 · no reads before subscription, a private run for each subscriber', () => {
  const reads: string[] = []
  const texts$ = selectTrimmed(from(cards).pipe(tap(text => reads.push(text))))
  assert.deepEqual(reads, [])
  assert.deepEqual(collect(texts$), trimmed)
  assert.deepEqual(reads, cards)
  assert.deepEqual(collect(texts$), trimmed)
  assert.deepEqual(reads, [...cards, ...cards])
})

test('02.2 · take counts its own input, whether cards or matches', () => {
  const texts$ = selectTrimmed(from(cards))
  assert.deepEqual(collect(matchesAmongFirstTwo(texts$)), ['Be'])
  assert.deepEqual(collect(firstTwoMatches(texts$)), ['Be', 'Ber'])
})

test('02.2 · change just the length rule to three characters', () => {
  const texts$ = selectTrimmed(from(cards))
  assert.deepEqual(collect(matchesAmongFirstTwo(texts$, 3)), [])
  assert.deepEqual(collect(firstTwoMatches(texts$, 3)), ['Ber', 'Bern'])
})

test('02.2 · both complete on their second counted value and close upstream', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
    const values = { a: 'B', b: 'Be', c: 'Ber', d: 'Bern' }
    const source$ = cold('-a-b-c-d-|', values)
    expectObservable(matchesAmongFirstTwo(source$)).toBe('---(b|)', values)
    expectObservable(firstTwoMatches(source$)).toBe('---b-(c|)', values)
    expectSubscriptions(source$.subscriptions).toBe(['^--!', '^----!'])
  })
})

test('02.2 · silence after Be leaves only the filter-first connection open', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
    const values = { a: 'B', b: 'Be' }
    const source$ = cold('-a-b------', values)
    expectObservable(matchesAmongFirstTwo(source$)).toBe('---(b|)', values)
    expectObservable(firstTwoMatches(source$), '--------!').toBe('---b', values)
    expectSubscriptions(source$.subscriptions).toBe(['^--!', '^-------!'])
  })
})

test('02.2 · the end of a short source completes a partial result', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable }) => {
    const values = { a: 'B', b: 'Be' }
    expectObservable(firstTwoMatches(cold('-a-b--|', values))).toBe('---b--|', values)
  })
})

for (const [name, read] of [['iterator', pull], ['Observable', push]] as const) {
  test('02.3 · ' + name + ' inspects three cards and leaves Bern unread', () => {
    assert.deepEqual(read(trimmed), { reads: ['B', 'Be', 'Ber'], matches: ['Be', 'Ber'] })
  })
  test('02.3 · ' + name + ' can need all four cards, even for a single match', () => {
    assert.deepEqual(read(trimmed, 3), { reads: trimmed, matches: ['Ber', 'Bern'] })
    assert.deepEqual(read(trimmed, 4), { reads: trimmed, matches: ['Bern'] })
    assert.deepEqual(read([]), { reads: [], matches: [] })
  })
}
