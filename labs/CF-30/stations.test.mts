// Worksheet for lessons/future-promise-observable.md
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  catchError, concat, concatMap, EMPTY, exhaustMap, map, mergeMap, switchMap, timer,
  type Observable
} from 'rxjs'
import { TestScheduler } from 'rxjs/testing'

const clock = () => new TestScheduler(assert.deepEqual)
const failure = new Error('Bern refresh failed')

test('A Promise settles once, even if the producer tries to change the count or reject', async () => {
  const count = new Promise<number>((resolve, reject) => {
    resolve(2)
    resolve(1)
    reject(failure)
  })
  assert.equal(await count, 2)
  assert.equal(await count, 2)
})

test('Recovery gives a new Promise a value while the original stays rejected', async () => {
  const count = Promise.reject<number>(failure)
  const recovered = count.catch(() => 2)
  await assert.rejects(count, failure)
  assert.equal(await recovered, 2)
})

test('One connection can deliver a cached count and a correction or an error', () => {
  clock().run(({ cold, expectObservable }) => {
    const bikes = { c: 2, u: 1 }
    const cache$ = timer(10).pipe(map(() => 2))
    const updated$ = concat(cache$, cold('20ms (u|)', bikes))
    const failed$ = concat(cache$, cold<number>('20ms #', {}, failure))
    expectObservable(updated$).toBe('10ms c 19ms (u|)', bikes)
    expectObservable(failed$).toBe('10ms c 19ms #', bikes, failure)
  })
})

type Station = 'Bern' | 'Basel'
type Lookup = (station: Station) => Observable<number>
type Policy = (lookup: Lookup) => (choices: Observable<Station>) => Observable<number>
type Plan = {
  policy: Policy
  ending?: 'complete' | 'error' | 'recover'
  leave?: string
  deliveries: string
  bern: string
  basel?: string
}

const check = ({ policy, ending = 'complete', leave, deliveries, bern, basel }: Plan) => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const choices$ = cold<Station>('a 14ms b|', { a: 'Bern', b: 'Basel' })
    const bikes = { c: 2, b: 3 }
    const bern$ = cold(ending === 'complete' ? '10ms c 19ms |' : '10ms c 19ms #', bikes, failure)
    const basel$ = cold('5ms (b|)', bikes)
    const lookup: Lookup = station => {
      if (station === 'Basel') return basel$
      return ending === 'recover' ? bern$.pipe(catchError(() => EMPTY)) : bern$
    }
    expectObservable(choices$.pipe(policy(lookup)), leave).toBe(deliveries, bikes, failure)
    expectSubscriptions(bern$.subscriptions).toBe(bern)
    expectSubscriptions(basel$.subscriptions).toBe(basel ?? [])
  })
}

test('Queue · Basel waits for Bern to complete, even after the cached count', () => {
  check({ policy: lookup => concatMap(lookup), deliveries: '10ms c 24ms (b|)', bern: '^ 29ms !', basel: '30ms ^ 4ms !' })
})

test('Overlap · Basel finishes before Bern closes', () => {
  check({ policy: lookup => mergeMap(lookup), deliveries: '10ms c 9ms b 9ms |', bern: '^ 29ms !', basel: '15ms ^ 4ms !' })
})

test('Only latest · switching preserves the count already delivered', () => {
  check({ policy: lookup => switchMap(lookup), deliveries: '10ms c 9ms (b|)', bern: '^ 14ms !', basel: '15ms ^ 4ms !' })
})

test('Ignore while busy · Basel never starts', () => {
  check({ policy: lookup => exhaustMap(lookup), deliveries: '10ms c 19ms |', bern: '^ 29ms !' })
})

test('Failure · an unhandled refresh error ends the queue', () => {
  check({ policy: lookup => concatMap(lookup), ending: 'error', deliveries: '10ms c 19ms #', bern: '^ 29ms !' })
})

test('Recovery · completing the failed Branch releases the queue', () => {
  check({
    policy: lookup => concatMap(lookup), ending: 'recover', deliveries: '10ms c 24ms (b|)',
    bern: '^ 29ms !', basel: '30ms ^ 4ms !'
  })
})

test('Cancellation · leaving at 25 ms closes Bern silently and discards Basel', () => {
  check({ policy: lookup => concatMap(lookup), ending: 'error', leave: '25ms !', deliveries: '10ms c', bern: '^ 24ms !' })
})
