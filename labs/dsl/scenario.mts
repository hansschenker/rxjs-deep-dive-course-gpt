import type { RunHelpers } from 'rxjs/testing'

// A single live feed. An edit occupies one virtual millisecond in this notation.
export const station = (hot: RunHelpers['hot']) =>
  hot('a 39ms b 49ms c 139ms d 269ms |', { a: 'B', b: ' Be ', c: 'Ber', d: 'Bern' })

// Each reader gets a private replay of the crates and the Finish event.
export const packing = (cold: RunHelpers['cold']) => ({
  crates$: cold('10ms a 9ms b 9ms c 9ms |', { a: 2, b: 3, c: 7 }),
  finish$: cold('25ms f', { f: false })
})

// The display language is a live selection, with no replay to a late reader.
export const language = (hot: RunHelpers['hot']) =>
  hot('d 239ms f 59ms |', { d: 'de', f: 'fr' })
