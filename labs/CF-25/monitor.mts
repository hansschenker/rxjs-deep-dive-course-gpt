// Experiment 3 · Monitor. After npm run build, run node dist/monitor.mjs.
import { TestScheduler } from 'rxjs/testing'
import { monitor } from './CF-25.mjs'

const clock = new TestScheduler(() => {})
const gaugeMs = 100 // Try 50, then 150. Keep all five report times fixed.

console.log('3 · Monitor · Gauge interval', gaugeMs, 'ms')
clock.run(({ cold }) => {
  const samples$ = cold<string>('A 29ms B 29ms C 29ms D 29ms E|')
  const { icon$, gauge$ } = monitor(samples$, gaugeMs)
  icon$.subscribe(value => console.log(clock.now(), 'ms · icon ', value))
  gauge$.subscribe(value => console.log(clock.now(), 'ms · gauge', value))
})
