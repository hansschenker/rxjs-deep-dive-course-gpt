// Experiment 2 · Pace. Run npm run demo:pace.
import { paceReads } from './CF-26.mjs'
import { runStation } from './station.mjs'

const closeAt = 1500 // Try 500 or 2500. Keep this value the same in queue.mts.
console.log('2 · Pace · When did we read C?')
runStation(paceReads)
runStation(paceReads, closeAt)
