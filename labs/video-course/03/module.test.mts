import assert from 'node:assert/strict'
import test from 'node:test'
import { forkJoin, merge, VirtualTimeScheduler } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { compareDelivery } from './03-1-initiative.mjs'
import { hear } from './03-2-notifications.mjs'
import { compareResults, makeJobs } from './03-3-results.mjs'

const four = ['B', 'Be', 'Ber', 'Bern']

test('03.1 · four full reads require a fifth iterator request for done', () => {
  const { requests, loop } = compareDelivery()
  assert.deepEqual(requests, [...four, 'done'])
  assert.deepEqual(loop, ['before', ...four, 'after'])
})

test('03.1 · array delivery and completion fit inside subscribe', () => {
  assert.deepEqual(compareDelivery().observer, ['before', ...four, 'complete', 'after'])
})

test('03.1 · scheduling moves delivery past the return marker without reordering', () => {
  const result = compareDelivery(true)
  assert.deepEqual(result.loop, ['before', ...four, 'after'])
  assert.deepEqual(result.observer, ['before', 'after', ...four, 'complete'])
  assert.deepEqual(result.at, [0, 0, 10, 10, 10, 10, 10])
})

test('03.1 · the empty iterator is probed once and the array sends only completion', () => {
  const result = compareDelivery(false, [])
  assert.deepEqual(result.requests, ['done'])
  assert.deepEqual(result.observer, ['before', 'complete', 'after'])
})

test('03.2 · a successful source delivers A and then completes', () => {
  assert.deepEqual(hear('success'), { source: ['next(A)', 'complete'], ended: true, closed: true })
})

test('03.2 · materialize sends the error as data and completes its own output', () => {
  assert.deepEqual(hear('failure'), { source: ['next(A)', 'error(offline)'], ended: true, closed: true })
})

test('03.2 · EMPTY ends without a value', () => {
  assert.deepEqual(hear('empty'), { source: ['complete'], ended: true, closed: true })
})

test('03.2 · closing a silent connection sends no terminal notification', () => {
  assert.deepEqual(hear('cancel'), { source: ['next(A)'], ended: false, closed: true })
})

test('03.3 · merge reports arrival order, forkJoin preserves input order', () => {
  assert.deepEqual(compareResults('normal'), {
    merged: [[10, 'B'], [30, 'A'], [30, 'complete']],
    joined: [[30, ['A', 'B']], [30, 'complete']]
  })
})

test('03.3 · swap both delays and the pair stays in input order', () => {
  assert.deepEqual(compareResults('swap'), {
    merged: [[10, 'A'], [30, 'B'], [30, 'complete']],
    joined: [[30, ['A', 'B']], [30, 'complete']]
  })
})

test('03.3 · B reports at 10 but closes at 50', () => {
  assert.deepEqual(compareResults('late'), {
    merged: [[10, 'B'], [30, 'A'], [50, 'complete']],
    joined: [[50, ['A', 'B']], [50, 'complete']]
  })
})

test('03.3 · verify both terminal frames independently with marbles', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({ expectObservable }) => {
    const [a$, b$] = makeJobs('late', clock)
    expectObservable(merge(a$, b$)).toBe('10ms b 19ms a 19ms |', { a: 'A', b: 'B' })
    expectObservable(forkJoin([a$, b$])).toBe('50ms (x|)', { x: ['A', 'B'] })
  })
})

test('03.3 · close after B and no later delivery or completion can reach either reader', () => {
  const clock = new VirtualTimeScheduler()
  const [a$, b$] = makeJobs('normal', clock)
  const events: unknown[] = []
  const record = { next: (x: unknown) => events.push(x), complete: () => events.push('complete') }
  const one = merge(a$, b$).subscribe(record)
  const two = forkJoin([a$, b$]).subscribe(record)
  clock.schedule(() => {
    one.unsubscribe()
    two.unsubscribe()
  }, 15)
  clock.flush()
  assert.deepEqual(events, ['B'])
  assert.equal(clock.frame, 15)
})
