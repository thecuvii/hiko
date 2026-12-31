import { DeleteIcon } from '@/components/icons/delete-icon'
import { DnsFailedIcon } from '@/components/icons/dns-failed-icon'
import { ExampleDataIcon } from '@/components/icons/example-data-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { PendingIcon } from '@/components/icons/pending-icon'
import { SuccessIcon } from '@/components/icons/success-icon'
import type { IconProps } from '@/components/icons/icon'
import type { ComponentType } from 'react'
import type { DomainState } from './domain-view'

// How each state reads: a tone, a word and an icon whose shape tells states apart without color.
// A domain needing attention shows its issue's own label instead. Listed from most to least urgent.
export const domainStates = {
  attention: { tone: 'error', label: 'Needs attention', icon: DnsFailedIcon },
  deleting: { tone: 'warning', label: 'Deleting', icon: DeleteIcon },
  setup: { tone: 'warning', label: 'Pending', icon: PendingIcon },
  paused: { tone: 'neutral', label: 'Paused', icon: PauseIcon },
  active: { tone: 'success', label: 'Ready', icon: SuccessIcon },
  example: { tone: 'primary', label: 'Example', icon: ExampleDataIcon },
} as const satisfies Record<DomainState, { tone: string; label: string; icon: ComponentType<IconProps> }>
