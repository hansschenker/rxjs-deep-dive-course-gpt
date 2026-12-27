import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Subject, concatAll, concatMap, defer, filter, firstValueFrom, from, fromEvent,
  map, of, share, take, tap
} from 'rxjs'
import { countPresses } from './CF-30.counter.mjs'
import { delayGroups, runReaders, spread, summarize } from './CF-30.readers.mjs'

test('On the two finite Branches, mapping then concatenating gives the same values as concatMap', () => {
  const rule = (n: number) => of(n, n + 10)
  const source$ = of(1, 2)
  const expected = [1, 11, 2, 12]
  for (const result$ of [source$.pipe(map(rule), concatAll()), source$.pipe(concatMap(rule))]) {
    const values: number[] = []
    result$.subscribe(n => values.push(n))
    assert.deepEqual(values, expected)
  }
})

test('Two views share one counter. The last close releases the live source and its state', () => {
  const presses = new Subject<string>()
  let connections = 0
  const count$ = countPresses(presses.pipe(tap({
    subscribe: () => connections++,
    finalize: () => connections--
  })))
  const counts: number[] = []
  const milestones: number[] = []
  const secondView: number[] = []
  const first = count$.subscribe(n => counts.push(n))
  presses.next('press')
  const second = count$.pipe(tap(n => secondView.push(n)), filter(n => n === 3)).subscribe(n => milestones.push(n))
  assert.equal(connections, 1)
  presses.next('press')
  first.unsubscribe()
  assert.equal(connections, 1)
  presses.next('press')
  assert.deepEqual(counts, [0, 1, 2])
  assert.deepEqual(secondView, [1, 2, 3])
  assert.deepEqual(milestones, [3])
  second.unsubscribe()
  assert.equal(connections, 0)
  count$.subscribe(n => counts.push(n)).unsubscribe()
  assert.deepEqual(counts, [0, 1, 2, 0])
})

for (const groups of delayGroups) {
  test(`100 readers with ${groups} delay group(s) keep G2 and share the expected retry load`, () => {
    const readers = runReaders(spread(groups))
    assert.equal(readers.length, 100)
    for (const reader of readers) {
      assert.equal(reader.group, 72)
      assert.equal(reader.direct, reader.retry + 4)
    }
    const starts = Object.fromEntries(Array.from({ length: groups }, (_, i) => [77 + i, 100 / groups]))
    assert.deepEqual(summarize(readers), {
      total: 100, peak: 100 / groups, firstRetry: 77, lastRetry: 76 + groups,
      lastD43: 80 + groups, lastG2: 72, starts
    })
  })
}

test('One ticket read can finish after the listener leaves. A deferred read begins on connection', async () => {
  let started = 0
  let finished = 0
  const readTicket = async () => {
    started++
    await Promise.resolve()
    finished++
    return 'Bern'
  }

  const pending = readTicket()
  const existing$ = from(pending)
  const fresh$ = defer(readTicket)
  assert.equal(started, 1)
  const shown: string[] = []
  existing$.subscribe(station => shown.push(station)).unsubscribe()
  await pending
  assert.equal(finished, 1)
  assert.deepEqual(shown, [])
  assert.equal(await firstValueFrom(fresh$), 'Bern')
  assert.equal(started, 2)
})

test('Closing after one scan leaves the other reader connected to the ticket sequence', () => {
  const scanner = new EventTarget()
  const stations$ = fromEvent<CustomEvent<string>>(scanner, 'scan').pipe(
    map(event => event.detail),
    share()
  )
  const first: string[] = []
  const all: string[] = []
  const one = stations$.pipe(take(1)).subscribe(station => first.push(station))
  const many = stations$.subscribe(station => all.push(station))
  scanner.dispatchEvent(new CustomEvent('scan', { detail: 'Bern' }))
  assert.equal(one.closed, true)
  assert.equal(many.closed, false)
  scanner.dispatchEvent(new CustomEvent('scan', { detail: 'Basel' }))
  many.unsubscribe()
  scanner.dispatchEvent(new CustomEvent('scan', { detail: 'Zürich' }))
  assert.deepEqual(first, ['Bern'])
  assert.deepEqual(all, ['Bern', 'Basel'])
})
