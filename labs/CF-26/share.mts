// Experiment 3 · Share. Run npm run demo:share.
import { TestScheduler } from 'rxjs/testing'
import { shareReceipts, shareTickets } from './CF-26.mjs'
import { createPrinter } from './station.mjs'

const printMs = 1000 // Try 500. Which counts change?
console.log('3 · Share · One ticket, two displays. How many prints?')
for (const workflow of [shareTickets, shareReceipts]) {
  console.log(workflow.name)
  const clock = new TestScheduler(() => {})
  const { print, countStarts } = createPrinter(clock, printMs)
  clock.run(({ cold, flush }) => {
    const tickets$ = cold<string>('10ms A|')
    const receipts$ = workflow(tickets$, print)
    receipts$.subscribe(ticket => console.log(clock.now(), 'ms · desk', ticket))
    receipts$.subscribe(ticket => console.log(clock.now(), 'ms · hall', ticket))
    flush()
    console.log('Source connections', tickets$.subscriptions.length, '· Print starts', countStarts())
  })
}
