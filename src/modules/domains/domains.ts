import { useChangeDomain } from './use-change-domain'
import { useConnectDomain } from './use-connect-domain'
import { useConnectMethods } from './use-connect-methods'
import { useDeleteDomain } from './use-delete-domain'
import { useDetectDomainMethod } from './use-detect-domain-method'
import { useDomain } from './use-domain'
import { useDomainGroups } from './use-domain-groups'
import { useDomainOptions } from './use-domain-options'
import { useDomainTraffic } from './use-domain-traffic'
import { useDomainTrafficPeak } from './use-domain-traffic-peak'
import { useDomainVerification } from './use-domain-verification'
import { useDomains } from './use-domains'
import { useLinkTargets } from './use-link-targets'
import { usePauseDomain } from './use-pause-domain'
import { useSetDomainFallback } from './use-set-domain-fallback'

// The only way components read or change domains.
export const domains = {
  useAll: useDomains,
  useGroups: useDomainGroups,
  useOptions: useDomainOptions,
  useLinkTargets,
  useOne: useDomain,
  useTraffic: useDomainTraffic,
  useTrafficPeak: useDomainTrafficPeak,
  useMethods: useConnectMethods,
  useDetectMethod: useDetectDomainMethod,
  useConnect: useConnectDomain,
  useChange: useChangeDomain,
  usePause: usePauseDomain,
  useDelete: useDeleteDomain,
  useSetFallback: useSetDomainFallback,
  useVerification: useDomainVerification,
}
