import { dimensionLabel } from '@/modules/analytics/dimension-label'
import type { LinkRecord } from './link.schema'
import { destinationFindings } from './destination-findings'
import { hasRuleDestinations } from './has-rule-destinations'

// Names the route branch a finding came from; checks stored before branches were recorded have none.
const subject = (failure: string | null) => {
  if (failure === 'default') return 'The default destination'
  if (failure === 'ios') return 'The iOS destination'
  if (failure === 'android') return 'The Android destination'
  if (failure?.startsWith('geo:')) return `The destination for ${dimensionLabel('country', failure.slice(4))}`
  return 'A destination of this link'
}

// The sentence for a failed check, naming which destination failed when the link has more than one.
export const destinationSentence = (
  link: Pick<LinkRecord, 'ios' | 'android' | 'geo' | 'destinationFailure'>,
  status: keyof typeof destinationFindings,
) =>
  hasRuleDestinations(link)
    ? `${subject(link.destinationFailure)} ${destinationFindings[status].predicate}`
    : destinationFindings[status].sentence
