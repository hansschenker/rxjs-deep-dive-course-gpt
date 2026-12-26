// Experiment 1 · Queue. Run npm run demo:queue.
import { queueTickets } from './CF-26.mjs'
import { runStation } from './station.mjs'

const closeAt = 1500 // Try 500 or 2500. Keep this value the same in pace.mts.
console.log('1 · Queue · When did we read C?')
runStation(queueTickets)
runStation(queueTickets, closeAt)
