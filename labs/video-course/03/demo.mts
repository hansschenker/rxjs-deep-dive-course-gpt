import { compareDelivery } from './03-1-initiative.mjs'
import { hear } from './03-2-notifications.mjs'
import { compareResults } from './03-3-results.mjs'

console.log('03.1 · Pull and push')
for (const later of [false, true]) {
  console.log(later ? 'Scheduled' : 'Immediate', compareDelivery(later))
}

console.log('\n03.2 · Source notifications and the end of the recording')
for (const scenario of ['success', 'failure', 'empty', 'cancel'] as const) {
  console.log(scenario, hear(scenario))
}

console.log('\n03.3 · One result or many over time?')
for (const schedule of ['normal', 'swap', 'late'] as const) {
  console.log(schedule, JSON.stringify(compareResults(schedule)))
}
