// Experiment 1 · Redirect. After npm run build, run node dist/redirect.mjs.
import { TestScheduler } from 'rxjs/testing'
import { follow } from './CF-25.mjs'

const clock = new TestScheduler(() => {})
const newTarget = 20 // Try 60, then 90. Keep the arrival times fixed.

console.log('1 · Redirect · Aim for 100, then change the target to', newTarget)
clock.run(({ cold }) => {
  const targets$ = cold('a 449ms b|', { a: 100, b: newTarget })
  // Each move starts a new elapsed clock with frames at 400 and 1,030 ms.
  const elapsedMs$ = cold('400ms a 629ms b', { a: 400, b: 1030 })
  const previous$ = follow(targets$, elapsedMs$, 1000, 'target')
  const display$ = follow(targets$, elapsedMs$, 1000, 'display')

  previous$.subscribe(x => console.log(clock.now(), 'ms · previous target', x))
  display$.subscribe(x => console.log(clock.now(), 'ms · last display   ', x))
})
