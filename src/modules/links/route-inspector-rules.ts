import type { RouteEditorNode } from './route-canvas-types'

// Keep rule behavior and removal copy together; the default destination cannot be removed.
export const routeInspectorRules = {
  expiry: {
    responseName: 'expiry',
    behavior:
      'Expiry is checked first. After the expiry time, visitors receive an unavailable page or the domain fallback.',
    removal: { label: 'Remove expiry', description: 'Visits will no longer be blocked by this expiry.' },
  },
  password: {
    responseName: 'password protection',
    behavior:
      'Visitors must verify before continuing. Password protection runs before social preview and destination rules.',
    removal: {
      label: 'Remove password protection',
      description: 'Visitors will no longer need a password. Password changes cannot be undone.',
    },
  },
  preview: {
    responseName: 'social preview',
    behavior:
      'Social crawlers receive this card. Other visitors continue to device, country, or the default destination.',
    removal: {
      label: 'Remove social preview',
      description: 'Social crawlers will use the destination’s own preview.',
    },
  },
  ios: {
    behavior: 'iOS visitors use this destination before country routing is checked.',
    removal: {
      label: 'Remove iOS destination',
      description: 'iOS visitors will continue to country routing or the default destination.',
    },
  },
  android: {
    behavior: 'Android visitors use this destination before country routing is checked.',
    removal: {
      label: 'Remove Android destination',
      description: 'Android visitors will continue to country routing or the default destination.',
    },
  },
  geo: {
    behavior:
      'Visitors matching this country use its destination. Other countries continue to the default destination.',
    removal: {
      label: 'Remove country destination',
      description: 'Visitors from this country will continue to the default destination.',
    },
  },
  destination: {
    behavior: 'Visitors without a matching device or country destination go here.',
    removal: null,
  },
} satisfies Record<
  RouteEditorNode,
  { behavior: string; removal: { label: string; description: string } | null; responseName?: string }
>
