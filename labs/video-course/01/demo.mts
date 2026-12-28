import { from, share, tap } from 'rxjs'
import { TestScheduler } from 'rxjs/testing'
import { moves, type Input } from './01-1-snake.mjs'
import { replies, requests, type Query } from './01-2-stations.mjs'
import { inspect } from './01-3-freshness.mjs'

const keyboard: Input[] = ['up', 'left', 'tick', 'left', 'tick']
console.log('01.1 · From right, press Up then Left. After the first tick, press Left again.')
moves(from(keyboard)).subscribe(heading => console.log('Move', heading))

for (const delay of [240, 110]) {
  const clock = new TestScheduler(() => {})
  console.log('\n01.2 + 01.3 · Ber needs', delay, 'ms. Bern needs 50 ms.')
  clock.run(({ hot }) => {
    // Both readers observe the same two live edits at 90 and 230 ms.
    const edits$ = hot<Query>('90ms a 139ms b 269ms |', { a: 'Ber', b: 'Bern' }).pipe(share())
    const starts$ = requests(edits$, clock).pipe(
      tap(query => console.log(clock.now(), 'ms · Start', query))
    )
    const answers$ = replies(starts$, clock, delay)
    inspect(answers$, edits$).subscribe(({ text, station, current }) => {
      console.log(clock.now(), 'ms · Screen', text, '· Reply', station, current ? '✓ current' : '× stale')
    })
  })
}
