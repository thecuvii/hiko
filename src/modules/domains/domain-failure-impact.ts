import { pluralize } from '@/components/ui/pluralize'
import type { DomainView } from './domain-view'

// What a connection's issue costs right now, in one sentence.
export const domainFailureImpact = (domain: Pick<DomainView, 'state' | 'serving' | 'activeLinkCount'>) =>
  domain.state === 'deleting'
    ? 'Removing it from Cloudflare did not finish.'
    : domain.serving
      ? 'Links keep working meanwhile.'
      : domain.state === 'attention'
        ? `${pluralize(domain.activeLinkCount, 'link')} stopped redirecting.`
        : 'Setup cannot finish until this is fixed.'
