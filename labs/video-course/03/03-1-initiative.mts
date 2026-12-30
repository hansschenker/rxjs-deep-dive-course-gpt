// 03.1 · The reader asks for each card. The Observer connects once.
import { from, observeOn, VirtualTimeScheduler } from 'rxjs'

export const cards = ['B', 'Be', 'Ber', 'Bern'] as const

export const compareDelivery = (later = false, deck: readonly string[] = cards) => {
  const requests: string[] = []
  const iterator = deck[Symbol.iterator]()
  const tracked = {
    [Symbol.iterator]: () => ({
      next: () => {
        const result = iterator.next()
        requests.push(result.done ? 'done' : result.value)
        return result
      }
    })
  }

  const loop = ['before']
  for (const card of tracked) loop.push(card)
  loop.push('after')

  const clock = new VirtualTimeScheduler()
  const observer: string[] = []
  const at: number[] = []
  const show = (text: string) => {
    observer.push(text)
    at.push(clock.now())
  }

  const array$ = from(deck)
  const cards$ = later ? array$.pipe(observeOn(clock, 10)) : array$
  show('before')
  cards$.subscribe({ next: show, complete: () => show('complete') })
  show('after')
  clock.flush()
  return { requests, loop, observer, at }
}
