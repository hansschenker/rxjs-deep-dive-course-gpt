// 03.2 · Record what the source sends and how the recording ends.
import { concat, EMPTY, materialize, NEVER, of, throwError } from 'rxjs'

type Scenario = 'success' | 'failure' | 'empty' | 'cancel'
const selectSource = (scenario: Scenario) => {
  switch (scenario) {
    case 'success': return of('A')
    case 'failure': return concat(of('A'), throwError(() => new Error('offline')))
    case 'empty': return EMPTY
    case 'cancel': return concat(of('A'), NEVER)
  }
}

export const hear = (scenario: Scenario) => {
  const source: string[] = []
  let ended = false
  const connection = selectSource(scenario).pipe(materialize()).subscribe({
    next: event => {
      if (event.kind === 'N') source.push('next(' + event.value + ')')
      if (event.kind === 'E') source.push('error(' + event.error.message + ')')
      if (event.kind === 'C') source.push('complete')
    },
    // This callback belongs to the output of materialize().
    complete: () => { ended = true }
  })
  if (scenario === 'cancel') connection.unsubscribe()
  return { source, ended, closed: connection.closed }
}
