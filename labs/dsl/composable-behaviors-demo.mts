import { policies, traceSearch, type Policy } from './composable-behaviors.mjs'

const printRun = (policy: Policy, leaveAt?: number) => {
  console.log('\n' + policy + (leaveAt === undefined ? '' : ' · leave at ' + leaveAt + ' ms'))
  for (const [ms, event, query] of traceSearch(policy, leaveAt)) {
    console.log(String(ms).padStart(3), 'ms', event.padEnd(8), query ?? '')
  }
}

for (const policy of Object.keys(policies) as Policy[]) printRun(policy)
printRun('concatMapAll', 120)
