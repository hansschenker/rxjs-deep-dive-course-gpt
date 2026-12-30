import { from, tap } from 'rxjs'
import { cards, selectTrimmed } from './02-1-select.mjs'
import { matchesAmongFirstTwo, firstTwoMatches } from './02-2-order.mjs'
import { trimmed, pull, push } from './02-3-reads.mjs'

console.log('02.1 · One result per card')
const texts$ = selectTrimmed(from(cards))
texts$.subscribe(text => console.log(JSON.stringify(text)))

for (const minimum of [2, 3, 4]) {
  console.log('\n02.2 · Minimum length', minimum)
  for (const query of [matchesAmongFirstTwo, firstTwoMatches]) {
    const reads: string[] = []
    const matches: string[] = []
    const observed$ = texts$.pipe(tap(text => reads.push(text)))
    query(observed$, minimum).subscribe(text => matches.push(text))
    console.log(query.name, { reads, matches })
  }

  console.log('02.3 · Same trimmed deck, two readers')
  console.log('Iterator  ', pull(trimmed, minimum))
  console.log('Observable', push(trimmed, minimum))
}
