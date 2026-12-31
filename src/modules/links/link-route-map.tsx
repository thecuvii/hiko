import type { ReactNode } from 'react'
import { AndroidIcon } from '@/components/icons/android-icon'
import { ClickIcon } from '@/components/icons/click-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { DefaultDestinationIcon } from '@/components/icons/default-destination-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/components/ui/format-date'
import { useNow } from '@/components/ui/use-now'
import { pluralize } from '@/components/ui/pluralize'
import { Text } from '@/components/ui/text'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { LinkNode } from './blocks/link-node'
import { LinkNodePanel } from './blocks/link-node-panel'
import { LinkNodePanelActions } from './blocks/link-node-panel-actions'
import { LinkRoute } from './blocks/link-route'
import { LinkRouteBranch } from './blocks/link-route-branch'
import { LinkRouteBranches } from './blocks/link-route-branches'
import { LinkRouteChecks } from './blocks/link-route-checks'
import { LinkRouteEntry } from './blocks/link-route-entry'
import { LinkRouteExplanation } from './blocks/link-route-explanation'
import { LinkRouteShare } from './blocks/link-route-share'
import { LinkRouteStep } from './blocks/link-route-step'
import { LinkRouteSummary } from './blocks/link-route-summary'
import { LinkRouteTarget } from './blocks/link-route-target'
import { LinkRouteUrl } from './blocks/link-route-url'
import { destinationHost } from './destination-host'
import { displayUrl } from './display-url'
import type { LinkDraft } from './link-draft'
import type { LinkNode as Node } from './link-node'
import { nodeOutcome } from './node-outcome'
import { routeShare } from './route-share'
import type { RouteShares } from './route-shares'
import { routeRules } from './route-rules'
import { LinkNodeDetails } from './link-node-details'
import type { useLinkNodePanels } from './use-link-node-panels'
import { utmParameters } from './utm-parameters'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

// A branch's band, and the share written beside it with the words that say what it counts.
type Share = { band: number; label?: string; detail?: string }

// Access checks are ordered expiry, password, then public social preview. Password protection makes a
// saved preview inactive. The destination overview states device, country and default priority separately.
// Nodes open the canvas when onSelect is supplied, otherwise their read-only details.
export function LinkRouteMap({
  draft,
  onSelect,
  panels,
  added,
  edited = [],
  shares,
  disabled = false,
}: {
  draft: LinkDraft
  onSelect?: (key: string) => void
  panels: ReturnType<typeof useLinkNodePanels>
  added: readonly Node[]
  // Keys of unsaved changes, such as geo:JP.
  edited?: string[]
  // The last 7 days of clicks per branch; without them the route is drawn without bands.
  shares?: RouteShares
  disabled?: boolean
}) {
  const now = useNow()
  const rules = routeRules(draft, added)
  const present = (node: Node) => rules.includes(node)
  const shareOf = (outcome: string | null): Share | null => {
    const share = outcome ? routeShare(shares, outcome) : null
    return share
      ? {
          band: share.fraction,
          label: share.label,
          detail: ` of clicks, ${pluralize(share.visits, 'click')} in the last 7 days`,
        }
      : null
  }
  const branch = ({
    key,
    node,
    rule,
    icon,
    label,
    value,
    target,
    ordered = false,
    share = shareOf(nodeOutcome(node)),
    marked = edited.includes(node),
  }: {
    key: string
    node: Node
    // The id of the country rule a geo branch stands for.
    rule?: string
    icon: ReactNode
    label: string
    value?: ReactNode
    // The destination or explanation that follows the rule.
    target?: ReactNode
    ordered?: boolean
    share?: Share | null
    marked?: boolean
  }) => {
    const children = (
      <>
        <LinkRouteStep wrap={ordered}>
          <LinkNode
            id={panels.nodeId(key)}
            icon={icon}
            label={label}
            edited={marked}
            aria-haspopup={onSelect ? 'dialog' : undefined}
            aria-expanded={onSelect ? undefined : panels.open === key}
            aria-controls={!onSelect && panels.open === key ? panels.panelId(key) : undefined}
            onClick={() => (onSelect ? onSelect(key) : panels.toggle(key))}
            disabled={disabled}
          >
            {value}
          </LinkNode>
          {share?.label && (
            <LinkRouteShare>
              {share.label}
              <VisuallyHidden>{share.detail}</VisuallyHidden>
            </LinkRouteShare>
          )}
          {target !== undefined && <LinkRouteTarget band={share?.band}>{target}</LinkRouteTarget>}
        </LinkRouteStep>
        {!onSelect && panels.open === key && (
          <LinkNodePanel id={panels.panelId(key)} ref={panels.panelRef(key)} aria-label={label}>
            <LinkNodeDetails node={node} rule={rule} draft={draft} />
            <LinkNodePanelActions>
              <Button disabled={disabled} onClick={panels.close}>
                Close
              </Button>
            </LinkNodePanelActions>
          </LinkNodePanel>
        )}
      </>
    )
    return ordered ? (
      <li key={key}>{children}</li>
    ) : (
      <LinkRouteBranch key={key} band={share?.band}>
        {children}
      </LinkRouteBranch>
    )
  }
  const url = (value: string) => (
    <LinkRouteUrl title={value.trim() || undefined}>{displayUrl(value) || 'not set yet'}</LinkRouteUrl>
  )
  const utm = utmParameters(draft.destination)
  const protectedLink = Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword)
  const explanation = (value: string) => <LinkRouteExplanation>{value}</LinkRouteExplanation>
  const checks = [
    present('expiry') &&
      branch({
        key: 'expiry',
        node: 'expiry',
        icon: <ExpiryIcon />,
        label: 'Expiry',
        ordered: true,
        value:
          draft.expiresAt === null
            ? 'not set yet'
            : draft.expiresAt <= now
              ? 'expired'
              : formatDate(draft.expiresAt, true),
        target: explanation('Expired visits receive an unavailable page or the domain fallback.'),
      }),
    present('password') &&
      branch({
        key: 'password',
        node: 'password',
        icon: <PasswordIcon />,
        label: 'Password',
        ordered: true,
        value: draft.password ? 'new password' : protectedLink ? 'required' : 'not set yet',
        target: explanation('Visitors must verify before continuing.'),
      }),
    present('preview') &&
      branch({
        key: 'preview',
        node: 'preview',
        icon: <SocialPreviewIcon />,
        label: 'Social preview',
        ordered: true,
        value: protectedLink ? 'inactive' : draft.preview?.title || 'not set yet',
        share: protectedLink ? null : shareOf('preview'),
        target: explanation(
          protectedLink
            ? 'Saved preview settings are inactive while password protection is enabled.'
            : 'Social crawlers receive the preview card. Other traffic continues.',
        ),
      }),
  ].filter(Boolean)
  const destinations = [
    present('ios') &&
      branch({ key: 'ios', node: 'ios', icon: <IosIcon />, label: 'iOS', target: url(draft.ios) }),
    present('android') &&
      branch({
        key: 'android',
        node: 'android',
        icon: <AndroidIcon />,
        label: 'Android',
        target: url(draft.android),
      }),
    ...draft.geo.map((rule) =>
      branch({
        key: `geo:${rule.id}`,
        node: 'geo',
        rule: rule.id,
        icon: <CountryIcon />,
        label: rule.country,
        value: countryNames.of(rule.country),
        marked: edited.includes(`geo:${rule.country}`),
        share: shareOf(`geo:${rule.country}`),
        target: url(rule.destination),
      }),
    ),
    branch({
      key: 'destination',
      node: 'destination',
      icon: <DefaultDestinationIcon />,
      label: 'Default',
      target: (
        <>
          <LinkRouteUrl title={draft.destination}>
            {destinationHost(draft.destination) ?? (displayUrl(draft.destination) || 'not set yet')}
          </LinkRouteUrl>
          {utm.length > 0 && <Badge title={utm.join(', ')}>+ UTM</Badge>}
        </>
      ),
    }),
  ]
  return (
    <LinkRouteSummary>
      {checks.length > 0 && (
        <LinkRouteChecks aria-label="Access rules in priority order">{checks}</LinkRouteChecks>
      )}
      {(present('ios') || present('android') || draft.geo.length > 0) && (
        <Text size="sm">
          Configured device destinations take priority over country rules. Unmatched visitors use Default.
        </Text>
      )}
      <LinkRoute aria-label="Destination overview">
        <LinkRouteEntry icon={<ClickIcon />}>
          {checks.length ? 'When access checks pass' : 'Every click'}
        </LinkRouteEntry>
        <LinkRouteBranches>{destinations}</LinkRouteBranches>
      </LinkRoute>
    </LinkRouteSummary>
  )
}
