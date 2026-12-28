import { from, take, type Observable } from 'rxjs'
import {
  keepSnapshots, labelNumbers, reuseArray, reuseArrayPerReader,
  type Answer, type History
} from './fizz-buzz.mjs'

export const inputs = [3, 5, 15] as const
const versions = {
  both: reuseArray,
  perReader: reuseArrayPerReader,
  snapshots: keepSnapshots
}

export type Experiment = keyof typeof versions
type Reader = 'Anna' | 'Ben'
type Step = Readonly<{
  reader: Reader
  input: number
  answer: Answer
  length: number
  first: History
}>

// Each experiment starts from scratch. Within it, both readers use one description.
export const run = (id: Experiment, stopAfterFirst = false) => {
  const answers$ = from(inputs).pipe(labelNumbers)
  const history$ = versions[id](answers$)
  const steps: Step[] = []
  let first: History | undefined

  const watch = (reader: Reader, deliveries$: Observable<History>) => {
    let turn = 0
    deliveries$.subscribe(history => {
      // Save the original reference. Copy only what we see when we inspect it.
      first ??= history
      steps.push({
        reader,
        input: inputs[turn++],
        answer: history[history.length - 1],
        length: history.length,
        first: [...first]
      })
    })
  }

  // from(inputs) is synchronous. Anna finishes before Ben connects.
  watch('Anna', stopAfterFirst ? history$.pipe(take(1)) : history$)
  watch('Ben', history$)
  return { id, steps }
}

export const experiments = () => [run('both'), run('perReader'), run('snapshots')]
