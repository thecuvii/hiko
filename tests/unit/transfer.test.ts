import { expect, it } from 'vitest'
import { importBatches } from '@/modules/links/transfer/import-batches'

it('batches up to 100 rows and, when writing, at most 10 with passwords, keeping row order', () => {
  const plain = Array.from({ length: 150 }, (_, index) => ({ index }))
  expect(importBatches(plain, false).map((batch) => batch.length)).toEqual([100, 50])
  const mixed = Array.from({ length: 30 }, (_, index) => ({
    index,
    password: index % 2 ? 'a password' : index % 4 ? null : '',
  }))
  const batches = importBatches(mixed, false)
  expect(batches.map((batch) => batch.length)).toEqual([21, 9])
  expect(batches.flat()).toEqual(mixed)
  // Dry runs never hash, so protected rows travel in full batches.
  expect(importBatches(mixed, true).map((batch) => batch.length)).toEqual([30])
})
