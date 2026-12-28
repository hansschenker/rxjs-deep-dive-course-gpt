import { filter, map, pipe, take, toArray } from 'rxjs'
import { longEnough, trim } from './dsl.mjs'

// The desk counts useful searches, including repeated searches.
export const usefulStationSearches = pipe(map(trim), filter(longEnough))

// A clerk can issue a short receipt at closing time, but never a blank one.
const hasEntries = (items: string[]) => items.length > 0
const isFull = (size: number) => (items: string[]) => items.length === size

export const receiptForUpTo = (size: number) => {
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new RangeError('Receipt size must be a positive safe integer')
  }
  return pipe(take<string>(size), toArray<string>(), filter(hasEntries))
}

// The auditor only accepts a full receipt.
export const receiptForExactly = (size: number) =>
  pipe(receiptForUpTo(size), filter(isFull(size)))
