// CF-30 · Run with npm run test:cf30. All times are virtual milliseconds.
import test from 'node:test'
import assert from 'node:assert/strict'
import fc from 'fast-check'
import { EMPTY, from, of, tap } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { displayInOrder, recoverHistory, type Connection, type Message } from './CF-30.mjs'
import { direct, group, replay, type Reading, type Run } from './CF-30.scenario.mjs'

// Expected displays are specified separately from the event scheduler and the reducer.
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const before = range(1, 40).map((n): Reading => [n, 'D' + n])
const after = range(44, 60).map((n): Reading => [n + 11, 'D' + n])
const groups: Reading[] = [[51, 'G1'], ...range(2, 40).map((n): Reading => [n + 70, 'G' + n])]
const ordered: Reading[] = [
  ...before, [51, 'G1'], [52, 'D41'], [53, 'D42'], [53, 'D43'], ...after, ...groups.slice(1)
]
const ids = (events: Reading[]) => events.map(([, id]) => id).sort()
const runs: Run[] = ['arrival', 'ordered', 'cache', 'unhandled', 'recovery', 'exhausted']

test('Each run sends 100 unique texts. Cem receives all 40 group texts and no direct ones', () => {
  for (const run of runs) {
    const { sent, cem } = replay(run)
    assert.equal(sent.length, 100)
    assert.deepEqual(sent.map(m => m.id).sort(), ids(ordered))
    assert.equal(new Set(sent.map(m => m.id)).size, 100)
    assert.deepEqual(sent.filter(m => m.chat === 'direct' && m.position >= 41 && m.position <= 43)
      .map(m => m.text), [
        'The 08:15 train goes via Basel.', 'The 08:30 goes straight to Zürich.', 'Take the second one.'
      ])
    assert.deepEqual(cem, { shown: groups, end: [111, 'complete'] })
  }
})

test('First arrival passes the ID check and fails the timed conversation at update 41', () => {
  const { ayse } = replay('arrival')
  assert.deepEqual(ids(ayse.shown), ids(ordered))
  assert.deepEqual(ayse.shown.slice(0, 40), before)
  assert.deepEqual(ayse.shown[40], [50, 'D43'])
  assert.notDeepEqual(ayse.shown, ordered)
})

test('Ordered inbox waits for the gap, releases D42 before D43 and ignores the replay', () => {
  const { ayse, arrivals, attempts, liveLog } = replay('ordered')
  assert.equal(arrivals.length, 101)
  assert.deepEqual(arrivals.slice(40, 45), [
    [50, 'D43'], [51, 'G1'], [52, 'D41'], [53, 'D42'], [54, 'D43']
  ])
  assert.deepEqual(ayse, { shown: ordered, end: [111, 'complete'] })
  assert.deepEqual(attempts, [49])
  assert.deepEqual(liveLog, [[0, 'open'], [45, 'close'], [49, 'open'], [111, 'close']])
})

test('Cache supplies D42 at reconnect. The same rule releases D41–43 together at 52 ms', () => {
  const { ayse, arrivals } = replay('cache')
  assert.equal(arrivals.length, 102)
  assert.deepEqual(arrivals[40], [49, 'D42'])
  assert.deepEqual(ayse.shown, ordered.map(([ms, id]) =>
    [id === 'D42' || id === 'D43' ? 52 : ms, id]))
  assert.deepEqual(ayse.end, [111, 'complete'])
})

test('An unhandled history error closes both inputs for Ayşe at 52 ms', () => {
  const { ayse, arrivals, liveLog, attempts } = replay('unhandled')
  assert.equal(arrivals.length, 42)
  assert.deepEqual(ayse, { shown: [...before, [51, 'G1']], end: [52, 'error'] })
  assert.deepEqual(liveLog.at(-1), [52, 'close'])
  assert.deepEqual(attempts, [49])
})

test('Retry only history. G2 arrives during the wait and the direct backlog clears at 81 ms', () => {
  const { ayse, arrivals, attempts, issues, liveLog } = replay('recovery')
  assert.deepEqual(attempts, [49, 77])
  assert.deepEqual(issues, [[52, 'retrying']])
  assert.deepEqual(liveLog, [[0, 'open'], [45, 'close'], [49, 'open'], [111, 'close']])
  assert.equal(arrivals.length, 101)
  assert.deepEqual(ayse.shown.filter(([, id]) => id.startsWith('G')), groups)
  assert.deepEqual(ayse.shown.filter(([, id]) => id.startsWith('D')), [
    ...before, [80, 'D41'], ...range(42, 60).map(n => [81, 'D' + n])
  ])
  assert.deepEqual(ayse.end, [111, 'complete'])
})

test('A shorter delay changes when the gap closes and preserves the order and group times', () => {
  const { ayse, attempts } = replay('recovery', 5)
  assert.deepEqual(attempts, [49, 57])
  const directTimes = ayse.shown.filter(([, id]) => id.startsWith('D'))
  assert.deepEqual(directTimes, [
    ...before, [60, 'D41'], ...range(42, 60).map(n => [Math.max(61, n + 11), 'D' + n])
  ])
  assert.deepEqual(ayse.shown.filter(([, id]) => id.startsWith('G')), groups)
})

test('After two failures the group continues. Completion cannot certify complete history', () => {
  const { ayse, attempts, arrivals, issues } = replay('exhausted')
  assert.deepEqual(attempts, [49, 77])
  assert.deepEqual(issues, [[52, 'retrying'], [80, 'unavailable']])
  assert.equal(arrivals.length, 98)
  assert.deepEqual(ayse, { shown: [...before, ...groups], end: [111, 'complete'] })
})

test('Replacing both inputs keeps the pending message and remembers previously seen IDs', () => {
  new TestScheduler(assert.deepEqual).run(({ hot, cold, expectObservable, expectSubscriptions }) => {
    const a = direct(1), b = direct(2), c = direct(3)
    const first = cold('-a-c---b', { a, b, c })
    const old = cold('--------b', { b })
    const next = cold('-a-(b|)', { a, b })
    const links = hot<Connection>('x----y|', {
      x: { live$: first, history$: old }, y: { live$: next, history$: EMPTY }
    })
    expectObservable(displayInOrder(links)).toBe('-a------(bc|)', { a, b, c })
    expectSubscriptions(first.subscriptions).toBe('^----!')
    expectSubscriptions(old.subscriptions).toBe('^----!')
  })
})

for (const action of ['replace', 'disconnect', 'unsubscribe'] as const) {
  test('Cancel the scheduled retry on ' + action, () => {
    const clock = new TestScheduler(assert.deepEqual)
    clock.run(({ hot, cold, expectObservable, expectSubscriptions }) => {
      const live$ = cold<Message>('----------')
      const read$ = cold<Message>('--#')
      const history$ = recoverHistory(read$, 25, clock, () => {})
      const a = direct(1)
      const links = hot<Connection | null>('x----y 30ms |', {
        x: { live$, history$ },
        y: action === 'replace' ? { live$: of(a), history$: EMPTY } : null
      })
      const close = action === 'unsubscribe' ? '----!' : undefined
      const expected = action === 'replace' ? '-----a 30ms |' : action === 'disconnect' ? '36ms |' : ''
      expectObservable(displayInOrder(links), close).toBe(expected, { a })
      expectSubscriptions(read$.subscriptions).toBe('^-!')
      expectSubscriptions(live$.subscriptions).toBe(action === 'unsubscribe' ? '^---!' : '^----!')
    })
  })
}

test('Closing the reader cancels a retry that has already started', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({ cold, expectObservable, expectSubscriptions }) => {
    const read$ = cold<Message>('-----#')
    const history$ = recoverHistory(read$, 25, clock, () => {})
    expectObservable(displayInOrder(of({ live$: EMPTY, history$ })), '32ms !').toBe('')
    expectSubscriptions(read$.subscriptions).toBe(['^----!', '30ms ^-!'])
  })
})

test('100 shuffled runs release each text exactly when its whole chat prefix has arrived', () => {
  const originals = [...range(1, 60).map(direct), ...range(1, 40).map(group)]
  const shuffle = fc.shuffledSubarray(originals, { minLength: 100, maxLength: 100 })
  fc.assert(fc.property(shuffle, messages => {
    // Count input steps here, independently of the virtual millisecond scenarios.
    const input = [...messages, messages[0], messages[1]]
    const expected = originals.map(message => {
      const required = originals.filter(m => m.chat === message.chat && m.position <= message.position)
      const step = Math.max(...required.map(m => input.indexOf(m)))
      return { step, message }
    }).sort((a, b) => a.step - b.step || a.message.position - b.message.position)
    const seen: typeof expected = []
    let step = -1
    const live$ = from(input).pipe(tap(() => step++))
    displayInOrder(of({ live$, history$: EMPTY })).subscribe(message => seen.push({ step, message }))
    assert.deepEqual(seen, expected)
  }), { seed: 30, numRuns: 100 })
})
