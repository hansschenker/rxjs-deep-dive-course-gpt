import { TestScheduler } from 'rxjs/testing'
import { twoPairs, twoQueries } from './combinators.mjs'
import { language, station } from './scenario.mjs'

for (const display of [twoQueries, twoPairs]) {
  const clock = new TestScheduler(() => {})
  console.log('\n' + (display === twoQueries ? 'Count two queries' : 'Count two display pairs'))
  clock.run(({ hot, flush }) => {
    const edits$ = station(hot)
    const language$ = language(hot)
    display(edits$, language$).subscribe({
      next: pair => console.log(clock.now(), 'ms', JSON.stringify(pair)),
      complete: () => console.log(clock.now(), 'ms display complete')
    })
    flush()
    console.log('Keyboard disconnected at', edits$.subscriptions[0].unsubscribedFrame, 'ms')
    console.log('Language disconnected at', language$.subscriptions[0].unsubscribedFrame, 'ms')
  })
}
