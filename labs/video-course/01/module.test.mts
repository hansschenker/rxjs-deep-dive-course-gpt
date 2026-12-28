import assert from 'node:assert/strict'
import test from 'node:test'
import { share } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { moves, type Input } from './01-1-snake.mjs'
import { replies, requests, type Query } from './01-2-stations.mjs'
import { inspect } from './01-3-freshness.mjs'

test('01.1 · only a tick moves the snake, using the first legal turn', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable }) => {
    const inputs: Record<string, Input> = { u: 'up', l: 'left', t: 'tick', r: 'right' }
    expectObservable(moves(cold<Input>('ultlt|', inputs))).toBe('--u-l|', inputs)
    expectObservable(moves(cold<Input>('lrutt|', inputs))).toBe('---uu|', inputs)
    expectObservable(moves(cold<Input>('lt|', inputs))).toBe('-r|', inputs)
    expectObservable(moves(cold<Input>('ul|', inputs))).toBe('--|')
  })
})

test('01.2 · an edit during the quiet period prevents the earlier start', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({ hot, expectObservable }) => {
    const queries = { a: 'Ber', b: 'Bern' } as const
    const input = hot<Query>('10ms a 39ms b 149ms |', queries)
    expectObservable(requests(input, clock)).toBe('150ms b 49ms |', queries)
  })
})

for (const [delay, expected] of [
  [240, [[380, 'Bern', 'Bern', true], [430, 'Bern', 'Berlin', false]]],
  [110, [[300, 'Bern', 'Berlin', false], [380, 'Bern', 'Bern', true]]]
] as const) {
  test('01.2 and 01.3 · starts, replies and freshness with Ber taking ' + delay + ' ms', () => {
    const clock = new TestScheduler(assert.deepEqual)
    const starts: unknown[] = []
    const observations: unknown[] = []
    clock.run(({ hot, expectSubscriptions }) => {
      const input = hot<Query>('90ms a 139ms b 269ms |', { a: 'Ber', b: 'Bern' })
      const edits$ = input.pipe(share())
      const starts$ = requests(edits$, clock).pipe(share())
      starts$.subscribe(query => starts.push([clock.now(), query]))
      const replies$ = replies(starts$, clock, delay)
      inspect(replies$, edits$).subscribe(({ text, station, current }) => {
        observations.push([clock.now(), text, station, current])
      })
      expectSubscriptions(input.subscriptions).toBe('^ 499ms !')
    })
    assert.deepEqual(starts, [[190, 'Ber'], [330, 'Bern']])
    assert.deepEqual(observations, expected)
  })
}
