// Experiment 2 · Coast. After npm run build, run node dist/coast.mjs.
import { from } from 'rxjs'
import { drive, type Action } from './CF-25.mjs'

const releaseAt = 500 // Try 250, then 750. The observation stays at 1,000 ms.
const actions: readonly Action[] = [
  { at: 0, acceleration: 4 },
  { at: releaseAt, acceleration: 0 },
  { at: 1000 }
]

console.log('2 · Coast · Release at', releaseAt, 'ms')
const vehicle$ = drive(from(actions))
vehicle$.subscribe(({ at, x, v }) => console.log(at, 'ms ·', x, 'm ·', v, 'm/s'))
