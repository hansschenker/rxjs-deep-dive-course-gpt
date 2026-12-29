// Worksheet for lessons/future-promise-observable.md
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  catchError, concat, concatMap, defer, EMPTY, exhaustMap, map, mergeMap, of, switchMap,
  throwError, timeout, TimeoutError, timer,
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

// The symmetry of success and failure. Model one lookup per connection.
const subtractOne = (count: number) => count - 1
const onTimeout = (fallback: () => Observable<number>) => (error: unknown) => {
  if (!(error instanceof TimeoutError)) throw error
  return fallback()
}

test('Success to value · subtract one known reservation at 10 ms', () => {
  clock().run(({ cold, expectObservable }) => {
    const count$ = cold('10ms (a|)', { a: 3 })
    expectObservable(count$.pipe(map(subtractOne))).toBe('10ms (b|)', { b: 2 })
  })
})

test('Success to computation · ask for the actual reservations only after the count', () => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const count$ = cold('10ms (a|)', { a: 3 })
    const reserved$ = cold('20ms (r|)', { r: 1 })
    const check = (count: number) => reserved$.pipe(map(reserved => count - reserved))
    expectObservable(count$.pipe(mergeMap(check))).toBe('30ms (b|)', { b: 2 })
    expectSubscriptions(reserved$.subscriptions).toBe('10ms ^ 19ms !')
  })
})

test('Failure to value · replace a timeout with the cached two at 10 ms', () => {
  clock().run(({ cold, expectObservable }) => {
    const count$ = cold<number>('-').pipe(timeout({ first: 10 }))
    const cached$ = count$.pipe(catchError(onTimeout(() => of(2))))
    expectObservable(cached$).toBe('10ms (b|)', { b: 2 })
  })
})

test('Failure to computation · a backup starts at 10 ms and supplies its own count', () => {
  for (const stock of [2, 1]) {
    clock().run(({ cold, expectObservable, expectSubscriptions }) => {
      const primary$ = cold<number>('-')
      const count$ = primary$.pipe(timeout({ first: 10 }))
      const backup$ = cold('20ms (b|)', { b: stock })
      const display$ = count$.pipe(catchError(onTimeout(() => backup$)))
      expectObservable(display$).toBe('30ms (b|)', { b: stock })
      expectSubscriptions(primary$.subscriptions).toBe('^ 9ms !')
      expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 19ms !')
    })
  }
})

test('A successful report passes through recovery without opening the backup', () => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const count$ = cold('10ms (a|)', { a: 3 })
    const backup$ = cold('20ms (b|)', { b: 2 })
    expectObservable(count$.pipe(catchError(onTimeout(() => backup$)))).toBe('10ms (a|)', { a: 3 })
    expectSubscriptions(backup$.subscriptions).toBe([])
  })
})

test('An unmatched error passes through by identity and the backup stays closed', () => {
  const malformed = new TypeError('Invalid Bern count')
  const scheduler = clock()
  let received: unknown
  scheduler.run(({ cold, expectSubscriptions }) => {
    const count$ = cold<number>('10ms #', {}, malformed)
    const backup$ = cold('20ms (b|)', { b: 2 })
    count$.pipe(catchError(onTimeout(() => backup$))).subscribe({
      error: (error: unknown) => { received = error }
    })
    expectSubscriptions(backup$.subscriptions).toBe([])
  })
  assert.equal(scheduler.now(), 10)
  assert.equal(received, malformed)
})

test('A second timeout from the backup reaches the reader once', () => {
  const scheduler = clock()
  let received: unknown
  scheduler.run(({ cold, expectSubscriptions }) => {
    const count$ = cold<number>('-').pipe(timeout({ first: 10, meta: 'primary' }))
    const backup$ = cold<number>('-')
    const fallback = () => backup$.pipe(timeout({ first: 20, meta: 'backup' }))
    count$.pipe(catchError(onTimeout(fallback))).subscribe({
      error: (error: unknown) => { received = error }
    })
    expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 19ms !')
  })
  assert.equal(scheduler.now(), 30)
  assert.ok(received instanceof TimeoutError)
  assert.equal(received.info?.meta, 'backup')
})

test('Leaving at 15 ms closes the replacement before it can deliver', () => {
  clock().run(({ cold, expectObservable, expectSubscriptions }) => {
    const count$ = cold<number>('-').pipe(timeout({ first: 10 }))
    const backup$ = cold('20ms (b|)', { b: 2 })
    const display$ = count$.pipe(catchError(onTimeout(() => backup$)))
    expectObservable(display$, '15ms !').toBe('')
    expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 4ms !')
  })
})

// Compare error selection while holding the on-demand start rule fixed.
// Each lookup supplies one count and completes, or fails without a count.
type ErrorPolicy = 'keep primary' | 'keep backup'
const policies: ErrorPolicy[] = ['keep primary', 'keep backup']

const readCount = (
  primary$: Observable<number>,
  readBackup: () => Observable<number>,
  policy: ErrorPolicy
) => primary$.pipe(catchError(first => {
  const replacement$ = defer(readBackup)
  return policy === 'keep primary'
    ? replacement$.pipe(catchError(() => throwError(() => first)))
    : replacement$
}))

test('Primary success · neither rule constructs a backup', () => {
  for (const policy of policies) {
    let calls = 0
    clock().run(({ cold, expectObservable }) => {
      const primary$ = cold('10ms (a|)', { a: 3 })
      const readBackup = () => {
        calls += 1
        return of(2)
      }
      expectObservable(readCount(primary$, readBackup, policy)).toBe('10ms (a|)', { a: 3 })
    })
    assert.equal(calls, 0)
  }
})

test('Backup success · both rules create the backup only after primary failure', () => {
  for (const policy of policies) {
    const scheduler = clock()
    const starts: number[] = []
    scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
      const primary$ = cold<number>('10ms #', {}, failure)
      const backup$ = cold('20ms (b|)', { b: 2 })
      const readBackup = () => {
        starts.push(scheduler.now())
        return backup$
      }
      expectObservable(readCount(primary$, readBackup, policy)).toBe('30ms (b|)', { b: 2 })
      expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 19ms !')
    })
    assert.deepEqual(starts, [10])
  }
})

test('Double failure · the same message can hide two different error objects', () => {
  const first = new Error('Bern unavailable')
  const second = new Error('Bern unavailable')
  for (const policy of policies) {
    const scheduler = clock()
    let received: unknown
    scheduler.run(({ cold, expectSubscriptions }) => {
      const primary$ = cold<number>('10ms #', {}, first)
      const backup$ = cold<number>('20ms #', {}, second)
      readCount(primary$, () => backup$, policy).subscribe({
        error: (error: unknown) => { received = error }
      })
      expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 19ms !')
    })
    assert.equal(scheduler.now(), 30)
    assert.strictEqual(received, policy === 'keep primary' ? first : second)
  }
})

test('Cancellation · leaving at 15 ms prevents both error deliveries', () => {
  for (const policy of policies) {
    clock().run(({ cold, expectObservable, expectSubscriptions }) => {
      const primary$ = cold<number>('10ms #', {}, failure)
      const backup$ = cold<number>('20ms #', {}, new Error('Backup failed'))
      expectObservable(readCount(primary$, () => backup$, policy), '15ms !').toBe('')
      expectSubscriptions(backup$.subscriptions).toBe('10ms ^ 4ms !')
    })
  }
})
