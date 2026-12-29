import test from 'node:test'
import assert from 'node:assert/strict'
import { bufferCount, bufferTime, throttleTime } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { traceSearch } from './composable-behaviors.mjs'

test('merge allows two active Branches and the faster reply wins the first position', () => {
  assert.deepEqual(traceSearch('mergeMapAll'), [
    [0, 'project', 'Ber'], [0, 'connect', 'Ber'],
    [100, 'project', 'Bern'], [100, 'connect', 'Bern'],
    [150, 'reply', 'Bern'], [150, 'close', 'Bern'],
    [300, 'reply', 'Ber'], [300, 'close', 'Ber'], [300, 'complete']
  ])
})

test('concat queues the query before projection and drains after the input ends', () => {
  assert.deepEqual(traceSearch('concatMapAll'), [
    [0, 'project', 'Ber'], [0, 'connect', 'Ber'],
    [300, 'reply', 'Ber'], [300, 'close', 'Ber'],
    [300, 'project', 'Bern'], [300, 'connect', 'Bern'],
    [350, 'reply', 'Bern'], [350, 'close', 'Bern'], [350, 'complete']
  ])
})

test('switch closes the old Branch before calling the projection for the new query', () => {
  assert.deepEqual(traceSearch('switchMapAll'), [
    [0, 'project', 'Ber'], [0, 'connect', 'Ber'],
    [100, 'close', 'Ber'], [100, 'project', 'Bern'], [100, 'connect', 'Bern'],
    [150, 'reply', 'Bern'], [150, 'complete'], [150, 'close', 'Bern']
  ])
})

test('exhaust ignores Bern before projection', () => {
  assert.deepEqual(traceSearch('exhaustMapAll'), [
    [0, 'project', 'Ber'], [0, 'connect', 'Ber'],
    [300, 'reply', 'Ber'], [300, 'complete'], [300, 'close', 'Ber']
  ])
})

test('a separate map projects Bern but exhaustAll never connects it', () => {
  const split = traceSearch('separateMapThenExhaustAll')
  assert.deepEqual(split.filter(([, , query]) => query === 'Bern'), [[100, 'project', 'Bern']])
  assert.deepEqual(split.filter(([, , query]) => query !== 'Bern'), traceSearch('exhaustMapAll'))
})

test('leaving at 120 ms releases the active Branch and the queued input', () => {
  assert.deepEqual(traceSearch('concatMapAll', 120), [
    [0, 'project', 'Ber'], [0, 'connect', 'Ber'], [120, 'leave'], [120, 'close', 'Ber']
  ])
})

test('the same inputs give different Batches under count and time boundaries', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({ cold, expectObservable }) => {
    const edits = cold('a 99ms b 249ms c 49ms |')
    expectObservable(edits.pipe(bufferCount(3))).toBe('350ms x 49ms |', { x: ['a', 'b', 'c'] })
    expectObservable(edits.pipe(bufferTime(300, clock))).toBe('300ms x 99ms (y|)', { x: ['a', 'b'], y: ['c'] })
  })
})

test('the trailing policy changes delivery even with the same duration', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({ cold, expectObservable }) => {
    const edits = cold('a 99ms b 99ms c 99ms |')
    expectObservable(edits.pipe(throttleTime(250, clock))).toBe('a 299ms |')
    const both = { leading: true, trailing: true }
    expectObservable(edits.pipe(throttleTime(250, clock, both))).toBe('a 249ms c 49ms |')
  })
})
