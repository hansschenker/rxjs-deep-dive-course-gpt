import { run, type Experiment } from './scenario.mjs'

const titles: Record<Experiment, string> = {
  both: '1 · One array for both readers',
  perReader: '2 · One array per reader',
  snapshots: '3 · One snapshot per update'
}

const stopAfterFirst = process.argv.includes('--first-only')
console.log(stopAfterFirst ? 'Anna leaves after Fizz.' : 'Anna and Ben each play three rounds.')
for (const id of ['both', 'perReader', 'snapshots'] as const) {
  const { steps } = run(id, stopAfterFirst)
  console.log('\n' + titles[id])
  console.table(steps.map(({ reader, input, answer, length, first }) => ({
    reader, input, answer, length, 'Anna’s first result now': first.join(' · ')
  })))
}
