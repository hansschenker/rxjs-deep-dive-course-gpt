// 02.1 · One trimmed value for each card.
// LINQ to Objects in C# uses cards.Select(text => text.Trim()).
import { map, type Observable } from 'rxjs'

export const cards = ['B', ' Be ', 'Ber', 'Bern'] as const
export const trim = (text: string) => text.trim()

export const selectTrimmed = (cards$: Observable<string>) =>
  cards$.pipe(map(trim))
