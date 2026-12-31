import { DnsFailedIcon } from '@/components/icons/dns-failed-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { RecheckIcon } from '@/components/icons/recheck-icon'
import { SuccessIcon } from '@/components/icons/success-icon'
import { Button } from '@/components/ui/button'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { List } from '@/components/ui/list'
import { DomainChecksStrip } from './domain-checks-strip'
import { DomainChecksSummary } from './domain-checks-summary'
import { DomainFailure } from './domain-failure'
import { DomainFailureFix } from './domain-failure-fix'
import { DomainFailureSummary } from './domain-failure-summary'
import { DomainGroup } from './domain-group'
import { DomainGroupChecks } from './domain-group-checks'
import { DomainGroupHeader } from './domain-group-header'
import { DomainGroupMeta } from './domain-group-meta'
import { DomainGroupName } from './domain-group-name'
import { DomainGroupTitle } from './domain-group-title'
import { DomainPathChevron } from './domain-path-chevron'
import { DomainPathBadges } from './domain-path-badges'
import { DomainPathDetail } from './domain-path-detail'
import { DomainPathLink } from './domain-path-link'
import { DomainPathList } from './domain-path-list'
import { DomainPathRow } from './domain-path-row'
import { DomainPathTraffic } from './domain-path-traffic'
import { DomainState } from './domain-state'

const days = Array.from({ length: 30 }, (_, index) => ({
  key: String(index),
  status: 'ok' as const,
  label: `Day ${index + 1}`,
}))

// The domain list: a ready hostname with two paths, one connected two days ago whose DNS check fails, with
// the fix under its only path.
export default function DomainGroupPreview() {
  return (
    <List aria-label="Domains">
      <DomainGroup>
        <DomainGroupHeader>
          <DomainsIcon />
          <DomainGroupTitle>
            <DomainGroupName>example.com</DomainGroupName>
            <DomainState tone="success">
              <SuccessIcon />
              Ready
            </DomainState>
          </DomainGroupTitle>
          <DomainGroupMeta>Checked 4 minutes ago</DomainGroupMeta>
          <DomainGroupChecks>
            <DomainChecksStrip label="Checks for example.com, last 30 days" segments={days} />
          </DomainGroupChecks>
        </DomainGroupHeader>
        <DomainPathList aria-label="Paths on example.com">
          <DomainPathRow branch>
            <DomainPathLink href="#go">/go</DomainPathLink>
            <DomainPathDetail numeric>48 links</DomainPathDetail>
            <DomainPathTraffic share={1}>1.1K clicks/day</DomainPathTraffic>
            <DomainPathBadges>
              <DomainPathDetail>Default</DomainPathDetail>
            </DomainPathBadges>
            <DomainPathChevron />
          </DomainPathRow>
          <DomainPathRow branch>
            <DomainPathLink href="#launch">/launch</DomainPathLink>
            <DomainPathDetail numeric>6 links</DomainPathDetail>
            <DomainPathTraffic share={0.29}>320 clicks/day</DomainPathTraffic>
            <DomainPathBadges />
            <DomainPathChevron />
          </DomainPathRow>
        </DomainPathList>
      </DomainGroup>
      <DomainGroup>
        <DomainGroupHeader>
          <DomainsIcon />
          <DomainGroupTitle>
            <DomainGroupName>go.example.net</DomainGroupName>
            <DomainState tone="error">
              <DnsFailedIcon />
              DNS fail
            </DomainState>
          </DomainGroupTitle>
          <DomainGroupMeta>Retry in 3 minutes</DomainGroupMeta>
          <DomainGroupChecks>
            <DomainChecksSummary label="Checks for go.example.net, last 30 days">
              2 days, 5 checks failed
            </DomainChecksSummary>
          </DomainGroupChecks>
        </DomainGroupHeader>
        <DomainPathList aria-label="Paths on go.example.net">
          <DomainPathRow>
            <DomainPathLink href="#root">/</DomainPathLink>
            <DomainPathDetail numeric>12 links</DomainPathDetail>
            <DomainPathTraffic>0 clicks/day</DomainPathTraffic>
            <DomainPathBadges />
            <DomainPathChevron />
          </DomainPathRow>
          <DomainFailure>
            <DomainFailureSummary>
              12 links stopped redirecting. First failed 3 hours ago.
            </DomainFailureSummary>
            <span>The last HTTPS check did not reach Hiko.</span>
            <DomainFailureFix>
              <span>Fix: add CNAME</span>
              <Code>go.example.net</Code>
              <span>→</span>
              <Code>links.example.org</Code>
              <CopyButton value="links.example.org" label="Copy CNAME value" />
              <Button size="sm">
                <RecheckIcon />
                Check now
              </Button>
            </DomainFailureFix>
          </DomainFailure>
        </DomainPathList>
      </DomainGroup>
    </List>
  )
}
