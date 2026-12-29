import { from } from 'rxjs'
import { cards, pullFrom, record, runStation, type Step } from './protocol.mjs'

const show = (step: Step<string>) => {
  switch (step.kind) {
    case 'next': return 'next(' + step.value + ')'
    case 'error': return 'error(' + String(step.error) + ')'
    case 'complete': return 'complete()'
  }
}

const open = pullFrom(cards)
const pull = open()
const pulled: Step<string>[] = []
for (;;) {
  const step = pull()
  pulled.push(step)
  if (step.kind !== 'next') break
}
console.log('Reuse one cursor  ', pulled.map(show).join('  '))
console.log('Reopen each time  ', show(open()()), show(open()()))

const pushed: Step<string>[] = []
const connection = from(cards).subscribe(record(pushed))
console.log('Subscribe once    ', pushed.map(show).join('  '))
console.log('Closed on return? ', connection.closed)

for (const ending of ['complete', 'error'] as const) {
  const { board, phone, afterExit, afterEnd } = runStation(ending)
  console.log('\nStation feed ending with ' + ending)
  console.log('Board             ', board.map(show).join('  '))
  console.log('Phone             ', phone.map(show).join('  '))
  console.log('Closed after exit ', afterExit)
  console.log('Closed at the end ', afterEnd)
}
