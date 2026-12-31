import { CheckIcon } from '@/components/icons/check-icon'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Button } from '@/components/ui/button'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { RelativeTime } from '@/components/ui/relative-time'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { Text } from '@/components/ui/text'
import { CheckDomainButton } from './check-domain-button'
import { DomainIssueAlert } from './domain-issue-alert'
import { domainMethods } from './domain-methods'
import { DomainSetupSteps } from './domain-setup-steps'
import { domains } from './domains'

// A just-connected domain's setup, checked every 10 seconds while the dialog is open until it is ready; cron
// takes over after. Only changes are announced: steps found, a problem, or ready.
export function ConnectDomainChecklist({ id, onDone }: { id: string; onDone: () => void }) {
  const domain = domains.useOne(id)
  if (!domain) return null
  const ready = domain.state === 'active'
  const done = domain.steps.filter((step) => step.done).length
  return (
    <>
      <DialogHeader>
        <DialogTitle>Connect {domain.address}</DialogTitle>
        <DialogDescription>{domainMethods[domain.method].label}</DialogDescription>
      </DialogHeader>
      <VisuallyHidden role="status">
        {ready
          ? `${domain.address} is ready.`
          : `${done} of ${domain.steps.length} steps done.${domain.issue ? ` ${domain.issue.label}.` : ''}`}
      </VisuallyHidden>
      <Section>
        <SectionHeader>
          <SectionTitle icon={<CheckIcon />}>Live checklist</SectionTitle>
          <SectionDescription>
            {ready
              ? 'Connected. Hiko keeps checking it in the background.'
              : 'Every 10s while open, then every 5 min in the background.'}{' '}
            {domain.lastCheckedAt !== null && (
              <>
                Checked <RelativeTime value={domain.lastCheckedAt} />.
              </>
            )}
          </SectionDescription>
          <SectionActions>
            <CheckDomainButton id={id} watching />
          </SectionActions>
        </SectionHeader>
        <DomainIssueAlert id={id} />
        <DomainSetupSteps id={id} />
      </Section>
      <DialogFooter>
        <Text size="sm">
          {ready
            ? `${domain.address} is ready. New links can use it now.`
            : 'You can leave now. The result shows up under Needs attention, behind the bell beside your account.'}
        </Text>
        <Button variant="primary" onClick={onDone}>
          Done
        </Button>
      </DialogFooter>
    </>
  )
}
