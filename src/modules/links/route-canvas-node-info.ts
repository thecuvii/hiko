import { formatDate } from '@/components/ui/format-date'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { routeCountryLabel } from './route-country-label'
import type { RouteCanvasNodeData } from './route-canvas-types'

const countries = new Intl.DisplayNames(['en'], { type: 'region' })
type Info = Pick<RouteCanvasNodeData, 'category' | 'facts'>

function expiryDate(value: number | null) {
  if (value === null) return 'Not set'
  return formatDate(value, true)
}

// Facts describe the configured route, never inferred activity or password contents.
export function routeCanvasNodeInfo(id: string, draft: LinkDraft, present: Set<LinkNode>): Info {
  if (id === 'entry')
    return {
      category: 'trigger',
      facts: [],
    }
  if (id === 'expiry')
    return {
      category: 'access',
      facts: [
        { label: 'Until', value: expiryDate(draft.expiresAt) },
        { label: 'Then', value: 'Unavailable or domain fallback' },
      ],
    }
  if (id === 'password')
    return {
      category: 'access',
      facts: [
        {
          label: 'Protection',
          value:
            Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword)
              ? 'Enabled'
              : 'Not configured',
        },
        { label: 'Unverified', value: 'Show password page' },
      ],
    }
  if (id === 'device')
    return {
      category: 'condition',
      facts: [
        {
          label: 'Matches',
          value: [present.has('ios') && 'iOS', present.has('android') && 'Android']
            .filter(Boolean)
            .join(' · '),
        },
      ],
    }
  if (id === 'country') {
    const names = draft.geo.map((rule) => `${countries.of(rule.country) ?? rule.country} (${rule.country})`)
    return {
      category: 'condition',
      facts: [
        {
          label: 'Countries',
          value: draft.geo.map((rule) => routeCountryLabel(rule.country)).join('\u2002'),
          description: names.join(', '),
        },
      ],
    }
  }
  if (id === 'preview' || id === 'social-preview')
    return {
      category: id === 'preview' ? 'condition' : 'destination',
      facts: [
        { label: 'Audience', value: 'Social crawlers' },
        { label: 'Image', value: draft.preview?.image ? 'Configured' : 'Not set' },
      ],
    }
  if (id === 'expired' || id === 'locked')
    return {
      category: 'access',
      facts:
        id === 'expired'
          ? [
              {
                label: 'After',
                value: expiryDate(draft.expiresAt),
              },
              { label: 'Response', value: 'Unavailable or domain fallback' },
            ]
          : [
              { label: 'When', value: 'Password not verified' },
              { label: 'Verified', value: 'Continue through route' },
            ],
    }

  const country = id.startsWith('geo:') ? id.slice(4) : undefined
  return {
    category: id === 'destination' ? 'fallback' : 'destination',
    facts: [
      {
        label: 'For',
        value: country
          ? routeCountryLabel(country)
          : id === 'ios'
            ? 'iOS visitors'
            : id === 'android'
              ? 'Android visitors'
              : 'All unmatched visitors',
        description: country ? `${countries.of(country) ?? country} (${country})` : undefined,
      },
    ],
  }
}
