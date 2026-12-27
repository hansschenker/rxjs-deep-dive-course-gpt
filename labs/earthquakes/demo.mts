import { replay, schedules, type Entry } from './scenario.mjs'

const readings = (trace: Entry[], kind: Entry['kind']) =>
  trace.filter(e => e.kind === kind).map(e => (e.id ?? '') + '@' + e.at).join('  ') || '—'

console.log('Virtual milliseconds. Report A arrives at 0, B at 100. A takes 300, B takes 50.')
console.log('A close at 120 stops observation. Any jobs already running finish independently.')
console.table(Object.entries(schedules()).map(([run, trace]) => ({
  run, start: readings(trace, 'start'), connect: readings(trace, 'connect'),
  ready: readings(trace, 'ready'), show: readings(trace, 'show'),
  end: readings(trace, 'complete') !== '—' ? 'complete' + readings(trace, 'complete') : 'close' + readings(trace, 'close')
})))

if (process.argv.includes('--assignment')) {
  console.log('Add report C at 130 ms, duration 60 ms. Keep concatAll and change the start rule.')
  for (const start of ['arrival', 'connection'] as const) {
    console.log(start)
    console.table(replay(start, 'concat', undefined, true))
  }
}
