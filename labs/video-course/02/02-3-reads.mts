// 02.3 · Count cards inspected, including those that fail the test.
import { filter, from, take, tap } from 'rxjs'
import { atLeast } from './02-2-order.mjs'

export const trimmed = ['B', 'Be', 'Ber', 'Bern'] as const

export const pull = (cards: readonly string[], minimum = 2) => {
  const useful = atLeast(minimum)
  const iterator = cards[Symbol.iterator]()
  const reads: string[] = []
  const matches: string[] = []
  while (matches.length < 2) {
    const card = iterator.next()
    if (card.done) break
    reads.push(card.value)
    if (useful(card.value)) matches.push(card.value)
  }
  return { reads, matches }
}

export const push = (cards: readonly string[], minimum = 2) => {
  const useful = atLeast(minimum)
  const reads: string[] = []
  const matches: string[] = []
  const read = (text: string) => reads.push(text)
  // This array source emits synchronously and stops when take closes.
  from(cards).pipe(
    tap(read), filter(useful), take(2)
  ).subscribe(text => matches.push(text))
  return { reads, matches }
}
