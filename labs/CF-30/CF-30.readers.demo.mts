import { delayGroups, runReaders, spread, summarize } from './CF-30.readers.mjs'

console.log('100 independent readers. History fails at 52 ms. Each reader retries once.')
console.log('Times are virtual milliseconds. Peak counts retry starts in one millisecond.')
console.table(delayGroups.map(groups => {
  const { starts, ...row } = summarize(runReaders(spread(groups)))
  return { groups, ...row }
}))
