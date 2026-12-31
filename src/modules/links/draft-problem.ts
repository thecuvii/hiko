import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { routeNodeStatus } from './route-node-status'
import { routeCanvasConfig } from './route-canvas-config'
import { resolveLinkWorkflow } from './resolve-link-workflow'
import { workflowProblem } from './workflow-problem'

const pendingLabels = {
  preview: 'the social preview',
  password: 'the password',
  expiry: 'the expiry',
  ios: 'the iOS destination',
  android: 'the Android destination',
} as const

// The first part of a draft that cannot be saved yet, named for a sentence; null when it can be saved.
export const draftProblem = (draft: LinkDraft, added: readonly LinkNode[] = []) => {
  if (routeNodeStatus(draft, 'destination').incomplete) return 'the default destination'
  if (draft.password && routeNodeStatus(draft, 'password').incomplete) return 'the password'
  if (draft.ios.trim() && routeNodeStatus(draft, 'ios').incomplete) return 'the iOS destination'
  if (draft.android.trim() && routeNodeStatus(draft, 'android').incomplete) return 'the Android destination'
  if (draft.geo.length > 50 || draft.geo.some((rule) => routeNodeStatus(draft, 'geo', rule.id).incomplete))
    return 'the country rules'
  if (draft.preview && routeNodeStatus(draft, 'preview').incomplete) return 'the social preview'
  if (draft.expiresAt !== null && routeNodeStatus(draft, 'expiry').incomplete) return 'the expiry'
  for (const node of added) {
    switch (node) {
      case 'preview':
      case 'password':
      case 'expiry':
      case 'ios':
      case 'android':
        if (routeNodeStatus(draft, node).incomplete) return pendingLabels[node]
    }
  }
  const config = routeCanvasConfig(draft)
  if (workflowProblem(resolveLinkWorkflow(config, draft.workflow), config)) return 'the workflow connections'
  return null
}
