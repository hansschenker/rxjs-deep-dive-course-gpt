import test from 'node:test'
import assert from 'node:assert/strict'
import { concatAll, of } from 'rxjs'
import { withCountry, type Located } from './earthquakes.mjs'
import { replay, type Entry } from './scenario.mjs'

const values = (trace: Entry[], kind: Entry['kind']) =>
  trace.filter(e => e.kind === kind).map(e => [e.id, e.at])
const bTimes = (trace: Entry[]) =>
  ['start','connect','ready','show'].map(kind => trace.find(e => e.id === 'B' && e.kind === kind)?.at)

test('Each country stays paired with the report that requested it', () => {
  const a = { id: 'A', latitude: 46.95, longitude: 7.45 }
  const b = { id: 'B', latitude: 37.98, longitude: 23.73 }
  const seen: Located[] = []
  withCountry(of(a, b), event => of(event === a ? 'Switzerland' : 'Greece'), concatAll())
    .subscribe(value => seen.push(value))
  assert.deepEqual(seen, [{ report: a, country: 'Switzerland' }, { report: b, country: 'Greece' }])
})

for (const start of ['arrival','connection'] as const) {
  test(start + ' with mergeAll lets B answer before A', () => {
    const trace = replay(start, 'merge')
    assert.deepEqual(bTimes(trace), [100, 100, 150, 150])
    assert.deepEqual(values(trace, 'show'), [['B', 150], ['A', 300]])
    assert.deepEqual(values(trace, 'complete'), [[null, 300]])
  })
  for (const policy of ['merge','concat'] as const) {
    test(start + ' with ' + policy + ' closes the reader at 120 ms', () => {
      const trace = replay(start, policy, 120)
      const queued = policy === 'concat'
      const bRuns = !queued || start === 'arrival'
      assert.deepEqual(values(trace, 'report'), [['A', 0], ['B', 100]])
      assert.deepEqual(values(trace, 'start'), bRuns ? [['A', 0], ['B', 100]] : [['A', 0]])
      assert.deepEqual(values(trace, 'connect'), queued ? [['A', 0]] : [['A', 0], ['B', 100]])
      assert.deepEqual(values(trace, 'ready'), bRuns ? [['B', 150], ['A', 300]] : [['A', 300]])
      assert.deepEqual(values(trace, 'close'), [[null, 120]])
      assert.deepEqual(values(trace, 'show'), [])
      assert.deepEqual(values(trace, 'complete'), [])
    })
  }
}

test('concatAll observes an already completed B immediately after A', () => {
  const trace = replay('arrival', 'concat')
  assert.deepEqual(bTimes(trace), [100, 300, 150, 300])
  assert.deepEqual(values(trace, 'show'), [['A', 300], ['B', 300]])
  assert.deepEqual(values(trace, 'complete'), [[null, 300]])
})

test('concatAll opens B before deferred work can start', () => {
  const trace = replay('connection', 'concat')
  assert.deepEqual(bTimes(trace), [300, 300, 350, 350])
  assert.deepEqual(values(trace, 'show'), [['A', 300], ['B', 350]])
  assert.deepEqual(values(trace, 'complete'), [[null, 350]])
})

test('Assignment · two finished answers wait behind A', () => {
  const trace = replay('arrival', 'concat', undefined, true)
  assert.deepEqual(values(trace, 'start'), [['A', 0], ['B', 100], ['C', 130]])
  assert.deepEqual(values(trace, 'ready'), [['B', 150], ['C', 190], ['A', 300]])
  assert.deepEqual(values(trace, 'connect'), [['A', 0], ['B', 300], ['C', 300]])
  assert.deepEqual(values(trace, 'show'), [['A', 300], ['B', 300], ['C', 300]])
})

test('Assignment · one active lookup at a time pushes C to 410 ms', () => {
  const trace = replay('connection', 'concat', undefined, true)
  assert.deepEqual(values(trace, 'start'), [['A', 0], ['B', 300], ['C', 350]])
  assert.deepEqual(values(trace, 'show'), [['A', 300], ['B', 350], ['C', 410]])
  assert.deepEqual(values(trace, 'complete'), [[null, 410]])
})

test('Assignment extension · after an early close, the third report never reaches the workflow', () => {
  for (const start of ['arrival', 'connection'] as const) {
    const trace = replay(start, 'concat', 120, true)
    assert.deepEqual(values(trace, 'report'), [['A', 0], ['B', 100]])
    assert.deepEqual(values(trace, 'start'), start === 'arrival' ? [['A', 0], ['B', 100]] : [['A', 0]])
    assert.deepEqual(values(trace, 'show'), [])
  }
})
