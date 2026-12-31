import test from 'node:test'
import assert from 'node:assert/strict'
import { concatMap, range, toArray } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import {
  branches$, generatePairs, orderedPairs$, pairs$, policies, tracePairs
} from './dependent-generators.mjs'

const pairs = { a: [1, 1], b: [1, 2], c: [1, 3], d: [2, 2], e: [2, 3], f: [3, 3] } as const
const { a, b, c, d, e, f } = pairs

test('Each outer value sets the lower bound for its own Branch', () => {
  new TestScheduler(assert.deepEqual).run(({ expectObservable }) => {
    const rows$ = branches$.pipe(concatMap(branch => branch.pipe(toArray())))
    expectObservable(rows$).toBe('(xyz|)', { x: [a, b, c], y: [d, e], z: [f] })
  })
})

test('Both ordered forms deliver all six pairs synchronously to each reader', () => {
  new TestScheduler(assert.deepEqual).run(({ expectObservable }) => {
    for (const stream of [pairs$, orderedPairs$]) {
      expectObservable(stream).toBe('(abcdef|)', pairs)
      expectObservable(stream, '5ms ^').toBe('5ms (abcdef|)', pairs)
    }
  })
})

test('Every policy agrees when each Branch finishes before the next input', () => {
  new TestScheduler(assert.deepEqual).run(({ expectObservable }) => {
    for (const policy of Object.values(policies)) {
      expectObservable(range(1, 3).pipe(policy(generatePairs))).toBe('(abcdef|)', pairs)
    }
  })
})

const arrivals = [[0, 1], [15, 2], [32, 3]]
const queued = [[0, 1], [30, 2], [50, 3]]

test('Both queues preserve row order and differ in when they project', () => {
  const ordered = {
    connected: queued,
    closed: [[30, 1], [50, 2], [60, 3]],
    received: [[10, a], [20, b], [30, c], [40, d], [50, e], [60, f]],
    completedAt: 60
  }
  assert.deepEqual(tracePairs('concatMap'), { ...ordered, projected: queued })
  assert.deepEqual(tracePairs('mapThenConcatAll'), { ...ordered, projected: arrivals })
})

test('mergeMap delivers (2,2) before (1,3) and keeps all six pairs', () => {
  assert.deepEqual(tracePairs('mergeMap'), {
    projected: arrivals, connected: arrivals,
    closed: [[30, 1], [35, 2], [42, 3]],
    received: [[10, a], [20, b], [25, d], [30, c], [35, e], [42, f]],
    completedAt: 42
  })
})

test('switchMap closes two unfinished rows and keeps the pairs already delivered', () => {
  assert.deepEqual(tracePairs('switchMap'), {
    projected: arrivals, connected: arrivals,
    closed: [[15, 1], [32, 2], [42, 3]],
    received: [[10, a], [25, d], [42, f]],
    completedAt: 42
  })
})

test('exhaustMap skips input 2 while busy and accepts input 3 when idle', () => {
  const admitted = [[0, 1], [32, 3]]
  assert.deepEqual(tracePairs('exhaustMap'), {
    projected: admitted, connected: admitted,
    closed: [[30, 1], [42, 3]],
    received: [[10, a], [20, b], [30, c], [42, f]],
    completedAt: 42
  })
})

test('Leaving at 18 ms closes row 1 silently and prevents row 2 from starting', () => {
  const stopped = {
    connected: [[0, 1]], closed: [[18, 1]], received: [[10, a]], completedAt: undefined
  }
  assert.deepEqual(tracePairs('concatMap', 18), { ...stopped, projected: [[0, 1]] })
  assert.deepEqual(tracePairs('mapThenConcatAll', 18), { ...stopped, projected: [[0, 1], [15, 2]] })
})
