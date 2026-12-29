import assert from 'node:assert/strict'
import test from 'node:test'
import { from, Subject, take } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { cards, pullFrom, record, runStation, type Step } from './protocol.mjs'

const value = (text: string) => ({ kind: 'next', value: text })
const end = { kind: 'complete' }

test('1 · Opening two cursors starts each at B', () => {
  const open = pullFrom(cards)
  const read = open()
  assert.deepEqual(read(), value('B'))
  assert.deepEqual(read(), value('Be'))
  assert.deepEqual(open()(), value('B'))
  assert.deepEqual(read(), value('Ber'))
})

test('2 · The fifth pull reports normal end. Synchronous push has the same trace', () => {
  const read = pullFrom(cards)()
  const expected = [...cards.map(value), end]
  const pulled = Array.from({ length: 5 }, () => read())
  assert.deepEqual(pulled, expected)
  const pushed: Step<string>[] = []
  const connection = from(cards).subscribe(record(pushed))
  assert.deepEqual(pushed, expected)
  assert.equal(connection.closed, true)
})

test('3 · Empty is normal completion without any value', () => {
  assert.deepEqual(pullFrom([])()(), end)
  const seen: Step<string>[] = []
  from([]).subscribe(record(seen))
  assert.deepEqual(seen, [end])
})

test('4 · A failing read and the push error carry the same exception after Bern', () => {
  const error = new Error('Bad card')
  const broken: Iterable<string> = {
    *[Symbol.iterator]() {
      yield 'Bern'
      throw error
    }
  }
  const read = pullFrom(broken)()
  const seen: Step<string>[] = []
  from(broken).subscribe(record(seen))
  assert.deepEqual([read(), read()], seen)
  assert.deepEqual(seen, [value('Bern'), { kind: 'error', error }])
  assert.ok(seen[1].kind === 'error' && seen[1].error === error)
})

test('5 · The board leaves silently. The phone sees Basel and completion', () => {
  const run = runStation('complete')
  assert.deepEqual(run.board, [value('Bern')])
  assert.deepEqual(run.phone, [value('Bern'), value('Basel'), end])
  assert.deepEqual(run.afterExit, { board: true, phone: false })
  assert.deepEqual(run.afterEnd, { board: true, phone: true })
})

test('6 · Failure reaches the phone alone and never adds completion', () => {
  const run = runStation('error')
  assert.deepEqual(run.board, [value('Bern')])
  assert.deepEqual(run.phone, [value('Bern'), value('Basel'),
    { kind: 'error', error: new Error('Link lost') }])
  assert.deepEqual(run.afterEnd, { board: true, phone: true })
})

test('7 · A live feed can be silent, and a late reader misses earlier values', () => {
  const feed = new Subject<string>()
  const seen: Step<string>[] = []
  feed.next('Bern')
  const connection = feed.subscribe(record(seen))
  assert.equal(connection.closed, false)
  assert.deepEqual(seen, [])
  feed.next('Basel')
  feed.complete()
  feed.next('Zürich')
  assert.deepEqual(seen, [value('Basel'), end])
})

test('8 · Taking one completes. Manual exit closes at the selected time without completing', () => {
  const clock = new TestScheduler((a, b) => assert.deepEqual(a, b))
  clock.run(({ hot, expectObservable, expectSubscriptions }) => {
    const cities = { a: 'Bern', b: 'Basel' }
    const feed = hot('-a---b--|', cities)
    expectObservable(feed.pipe(take(1))).toBe('-(a|)', cities)
    expectObservable(feed, '^--!').toBe('-a', cities)
    expectObservable(feed).toBe('-a---b--|', cities)
    expectSubscriptions(feed.subscriptions).toBe(['^!', '^--!', '^-------!'])
  })
})
