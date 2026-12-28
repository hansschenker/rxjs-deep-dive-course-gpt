import test from 'node:test'
import assert from 'node:assert/strict'
import { from, map, range, shareReplay, take, tap } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import {
  append, fizzBuzz, keepSnapshots, labelNumbers, reuseArray, reuseArrayPerReader, type History
} from './fizz-buzz.mjs'
import { experiments, run, type Experiment } from './scenario.mjs'

const three = ['Fizz', 'Buzz', 'FizzBuzz']
const inspect = (id: Experiment, stopAfterFirst = false) => {
  const { steps } = run(id, stopAfterFirst)
  return {
    anna: steps.filter(s => s.reader === 'Anna').map(s => s.length),
    ben: steps.filter(s => s.reader === 'Ben').map(s => s.length),
    first: steps.map(s => s.first.length)
  }
}

test('One number gives the same answer alone, in an array and on a sequence', () => {
  const values = [1, 3, 5, 15]
  assert.equal(fizzBuzz(15), 'FizzBuzz')
  assert.deepEqual(values.map(fizzBuzz), [1, ...three])
  const seen: History[number][] = []
  from(values).pipe(labelNumbers).subscribe(answer => seen.push(answer))
  assert.deepEqual(seen, [1, ...three])
})

test('A description does no labelling on its own. The full game has six FizzBuzz answers', () => {
  const seen: number[] = []
  const hits: number[] = []
  const answers$ = range(1, 100).pipe(tap(n => seen.push(n)), labelNumbers)
  assert.deepEqual(seen, [])
  answers$.subscribe(answer => { if (answer === 'FizzBuzz') hits.push(seen.length) })
  assert.equal(seen.length, 100)
  assert.deepEqual(hits, [15, 30, 45, 60, 75, 90])
})

test('A frozen input survives an update', () => {
  const previous = Object.freeze(['Fizz'] as const)
  assert.deepEqual(append(previous, 'Buzz'), ['Fizz', 'Buzz'])
  assert.deepEqual(previous, ['Fizz'])
})

test('1 · Ben inherits three entries. Anna’s first array grows through all six rounds', () => {
  assert.deepEqual(inspect('both'), {
    anna: [1, 2, 3], ben: [4, 5, 6], first: [1, 2, 3, 4, 5, 6]
  })
})

test('2 · A fresh array for Ben preserves only the boundary between games', () => {
  assert.deepEqual(inspect('perReader'), {
    anna: [1, 2, 3], ben: [1, 2, 3], first: [1, 2, 3, 3, 3, 3]
  })
})

test('3 · Every result remains stable across both games', () => {
  assert.deepEqual(inspect('snapshots'), {
    anna: [1, 2, 3], ben: [1, 2, 3], first: [1, 1, 1, 1, 1, 1]
  })
  const saved: History[] = []
  const history$ = keepSnapshots(from([3, 5, 15]).pipe(labelNumbers))
  history$.subscribe(value => saved.push(value))
  history$.subscribe(value => saved.push(value))
  const expected = [['Fizz'], ['Fizz', 'Buzz'], three]
  assert.deepEqual(saved, [...expected, ...expected])
})

test('The actual array identities distinguish the three policies', () => {
  for (const [build, sameWithinGame, sameAcrossGames] of [
    [reuseArray, true, true],
    [reuseArrayPerReader, true, false],
    [keepSnapshots, false, false]
  ] as const) {
    const history$ = build(from([3, 5, 15]).pipe(labelNumbers))
    const saved: History[] = []
    history$.subscribe(value => saved.push(value))
    history$.subscribe(value => saved.push(value))
    assert.equal(saved[0] === saved[1], sameWithinGame)
    assert.equal(saved[0] === saved[3], sameAcrossGames)
  }
})

test('All six inputs, answers and saved contents agree with the worksheet', () => {
  const six = [...three, ...three]
  const copies = [[1, 2, 3, 4, 5, 6], [1, 2, 3, 3, 3, 3], [1, 1, 1, 1, 1, 1]]
  experiments().forEach(({ steps }, i) => {
    assert.deepEqual(steps.map(s => s.input), [3, 5, 15, 3, 5, 15])
    assert.deepEqual(steps.map(s => s.answer), six)
    assert.deepEqual(steps.map(s => s.first), copies[i].map(n => six.slice(0, n)))
  })
})

test('Assignment · Closing Anna after one answer can conceal the second bug', () => {
  assert.deepEqual(inspect('both', true), {
    anna: [1], ben: [2, 3, 4], first: [1, 2, 3, 4]
  })
  for (const id of ['perReader', 'snapshots'] as const) {
    assert.deepEqual(inspect(id, true), { anna: [1], ben: [1, 2, 3], first: [1, 1, 1, 1] })
  }
})

test('Two private readers start two executions. Anna leaves at 1 ms and Ben finishes at 7 ms', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('-a-b-c-|', { a: 3, b: 5, c: 15 })
    const counts$ = keepSnapshots(source$.pipe(labelNumbers)).pipe(map(xs => xs.length))
    expectObservable(counts$.pipe(take(1))).toBe('-(a|)', { a: 1 })
    expectObservable(counts$).toBe('-a-b-c-|', { a: 1, b: 2, c: 3 })
    expectSubscriptions(source$.subscriptions).toBe(['^!', '^------!'])
  })
})

test('A deliberately shared game serves a late reader and stops when both leave', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('-a-b-c-|', { a: 3, b: 5, c: 15 })
    const history$ = keepSnapshots(source$.pipe(labelNumbers)).pipe(
      shareReplay({ bufferSize: 1, refCount: true })
    )
    const values = { x: ['Fizz'], y: ['Fizz', 'Buzz'] }
    expectObservable(history$, '^---!').toBe('-x-y', values)
    expectObservable(history$, '--^--!').toBe('--xy', values)
    expectSubscriptions(source$.subscriptions).toBe('^----!')
  })
})
