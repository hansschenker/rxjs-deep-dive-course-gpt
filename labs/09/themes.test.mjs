import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import {
  EMPTY, NEVER, of, throwError, defer, concat, asyncScheduler,
  scan, reduce, switchMap, map, filter, count, distinctUntilChanged, every,
  defaultIfEmpty, take, startWith, bufferCount, groupBy, withLatestFrom,
  debounceTime, observeOn, shareReplay, catchError, retry, expand, finalize,
  materialize, mergeMap, toArray, tap
} from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
const require = createRequire(import.meta.url)
const version = require('rxjs/package.json').version
assert.equal(version, '7.8.2')
console.log('RxJS', version)
const html = readFileSync(new URL('Theme-Cards.html', import.meta.url), 'utf8')
const cards = JSON.parse(html.split('<script id="cards" type="application/json">')[1].split('</script>')[0])
assert.equal(cards.length, 21)
assert.equal(new Set(cards.map(card => card[0])).size, 21)
assert.ok(cards.every(card => card.length === 8 && card.every(field => field.trim().length > 0)))
const passed = []
function check(name, run) {
  const clock = new TestScheduler((actual,expected) => assert.deepEqual(actual,expected))
  clock.run(helpers => {
    function trace(source, at = 0, until = undefined) {
      const events = []
      let sub
      clock.schedule(() => {
        sub = source.subscribe({
          next: v => events.push([clock.frame, v]),
          complete: () => events.push([clock.frame, '|']),
          error: e => events.push([clock.frame, '#', e.message])
        })
      }, at)
      if (until !== undefined) clock.schedule(() => sub.unsubscribe(), until)
      return events
    }
    function expect(source, values) {
      const events = trace(source)
      helpers.flush()
      assert.deepEqual(events, [...values, '|'].map(v => [0, v]))
    }
    run({ ...helpers, trace, expect, clock })
  })
  assert.equal(cards[passed.length][0], name)
  passed.push(name)
  console.log(passed.length, name, 'OK')
}
check('State', ({cold,trace,flush}) => {
  const changes = cold('10ms a 9ms b 9ms c 9ms |', {a:3,b:-2,c:1})
  const add = (s,x) => s + x
  const display = trace(changes.pipe(scan(add,8)))
  const closing = trace(changes.pipe(reduce(add,8)))
  flush()
  assert.deepEqual(display, [[10,11],[20,9],[30,10],[40,'|']])
  assert.deepEqual(closing, [[40,10],[40,'|']])
})
check('Concurrency', ({cold,trace,flush}) => {
  const a = cold('300ms (A|)')
  const b = cold('50ms (B|)')
  const result = trace(cold('A 99ms B|').pipe(switchMap(x => x === 'A' ? a : b)))
  flush()
  assert.deepEqual(result, [[150,'B'],[150,'|']])
  assert.deepEqual([a,b].map(s=>s.subscriptions.map(t=>[t.subscribedFrame, t.unsubscribedFrame])), [[[0,100]],[[100,150]]])
})
check('Projection', ({expect}) => expect(of(' Be ').pipe(map(x=>x.trim())),['Be']))
check('Selection', ({expect}) => expect(of(2,5,3).pipe(filter(x=>x<4)),[2,3]))
check('Aggregation', ({expect}) => expect(of(4,2,7).pipe(count()),[3]))
check('Deduplication', ({expect}) => expect(of('A','A','B','A').pipe(distinctUntilChanged()),['A','B','A']))
check('Evaluation', ({cold,trace,flush}) => {
  const numbers = cold('-a-b-c-|', {a:3,b:-1,c:5})
  const result = trace(numbers.pipe(every(x=>x>0)))
  flush()
  assert.deepEqual(result,[[3,false],[3,'|']])
  assert.equal(numbers.subscriptions[0].unsubscribedFrame,3)
})
check('Cardinality', ({expect}) => expect(EMPTY.pipe(defaultIfEmpty('None')),['None']))
check('Boundaries', ({expect}) => {
  const received = []
  expect(of('A','B','C').pipe(tap(x=>received.push(x)),take(2)),['A','B'])
  assert.deepEqual(received,['A','B'])
})
check('Sequencing', ({expect}) => expect(of(11,9,10).pipe(startWith(8)),[8,11,9,10]))
check('Segmentation', ({cold,trace,flush}) => {
  const chunks = trace(cold('-A-B-C-|').pipe(bufferCount(2)))
  flush()
  assert.deepEqual(chunks,[[3,['A','B']],[7,['C']],[7,'|']])
})
check('Routing', ({expect}) => {
  const reports = of({route:'R',n:1},{route:'S',n:2},{route:'R',n:3})
  expect(reports.pipe(groupBy(x=>x.route),mergeMap(group=>group.pipe(
    map(x=>x.n),toArray(),map(values=>[group.key, values])
  ))),[['R',[1,3]],['S',[2]]])
})
check('Coordination', ({cold,trace,flush}) => {
  const presses = cold('-p-p-p-|')
  const totals = cold('--a-b-|',{a:12,b:15})
  const combined = trace(presses.pipe(withLatestFrom(totals)))
  flush()
  assert.deepEqual(combined,[[3,['p',12]],[5,['p',15]],[7,'|']])
})
check('Timing', ({cold,trace,flush}) => {
  const result = trace(cold('A 99ms B 299ms |').pipe(debounceTime(200)))
  flush()
  assert.deepEqual(result,[[300,'B'],[400,'|']])
})
check('Scheduling', ({cold,trace,flush}) => {
  const values = cold('a 4ms b|',{a:1,b:2})
  const result = trace(values.pipe(observeOn(asyncScheduler,10)))
  flush()
  assert.deepEqual(result,[[10,1],[15,2],[16,'|']])
  assert.equal(values.subscriptions[0].unsubscribedFrame,6)
})
check('Sharing', ({cold,trace,flush}) => {
  const source = cold('-A-B---C-----D|', {A: 5, B: 7, C: 8, D: 9})
  const shared = source.pipe(shareReplay({bufferSize:1,refCount:true}))
  const first = trace(shared,0,8)
  const late = trace(shared,5,10)
  flush()
  assert.deepEqual(first, [[1,5],[3,7],[7,8]])
  assert.deepEqual(late, [[5,7],[7,8]])
  assert.deepEqual(source.subscriptions.map(t=>[t.subscribedFrame,t.unsubscribedFrame]), [[0,10]])
})
check('Recovery', ({expect}) => expect(throwError(()=>new Error('offline')).pipe(catchError(()=>of('cached'))),['cached']))
check('Resubscription', ({trace,flush}) => {
  let attempts = 0
  const result = trace(defer(()=>{
    attempts++
    return throwError(()=>new Error('offline'))
  }).pipe(retry(2)))
  flush()
  assert.equal(attempts,3)
  assert.deepEqual(result, [[0,'#','offline']])
})
check('Recursion', ({expect}) => expect(of(1).pipe(expand(x=>x<3?of(x+1):EMPTY)),[1,2,3]))
check('Observation', ({trace,flush,clock}) => {
  const closed = []
  const result = trace(NEVER.pipe(finalize(()=>closed.push(clock.frame))),0,25)
  flush()
  assert.deepEqual(result,[])
  assert.deepEqual(closed,[25])
})
check('Notification Protocol', ({expect}) => {
  const failure = new Error('offline')
  const result = concat(of('A'),throwError(()=>failure)).pipe(
    materialize(),
    map(n=>[n.kind,n.kind==='E'?n.error:n.value])
  )
  expect(result,[['N','A'],['E',failure]])
})
assert.equal(passed.length,21)
console.log('Verified',passed.length,'of 21 themes.')
