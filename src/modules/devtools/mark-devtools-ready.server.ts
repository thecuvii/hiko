import { Effect } from 'effect'
import type { createAuth } from '@/modules/auth/auth.server'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { devtoolsMetadata } from './devtools-metadata'

export const markDevtoolsReady = (auth: ReturnType<typeof createAuth>) =>
  Effect.gen(function* () {
    const context = yield* attempt(() => auth.$context)
    const org = yield* attempt(() =>
      context.adapter.findOne<{ metadata: string | null }>({
        model: 'organization',
        where: [{ field: 'id', value: 'demo-northstar' }],
      }),
    )
    const metadata = devtoolsMetadata(org?.metadata)
    if (!org || !metadata) return yield* fail('DEMO_CONFLICT', 'The demo organization is unavailable.', 409)
    if (metadata.localDemoReady === true) return
    const updated = yield* attempt(() =>
      context.adapter.update({
        model: 'organization',
        where: [
          { field: 'id', value: 'demo-northstar' },
          { field: 'metadata', value: org.metadata },
        ],
        update: { metadata: JSON.stringify({ ...metadata, localDemoReady: true }) },
      }),
    )
    if (!updated)
      return yield* fail('DEMO_CONFLICT', 'The demo workspace changed during setup. Try again.', 409)
  })
