import { Effect } from 'effect'
import { listAttention } from './list-attention.server'

export const readAttention = Effect.gen(function* () {
  const { broken, expiring } = yield* listAttention
  return {
    broken: { ids: broken.items.map((item) => item.id), total: broken.total },
    expiring: { ids: expiring.items.map((item) => item.id), total: expiring.total },
  }
})
