import { PendingIcon } from '@/components/icons/pending-icon'
import { SuccessIcon } from '@/components/icons/success-icon'
import { Badge } from '@/components/ui/badge'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { Step } from '@/components/ui/step'
import { StepContent } from '@/components/ui/step-content'
import { StepDescription } from '@/components/ui/step-description'
import { StepList } from '@/components/ui/step-list'
import { StepTitle } from '@/components/ui/step-title'
import { DomainRecord } from './blocks/domain-record'
import { DomainRecordField } from './blocks/domain-record-field'
import { DomainRecordHeader } from './blocks/domain-record-header'
import { DomainRecordLabel } from './blocks/domain-record-label'
import { DomainRecordList } from './blocks/domain-record-list'
import { DomainRecordStatus } from './blocks/domain-record-status'
import { domains } from './domains'

// The steps to connect a domain, each with the records to create and whether the last check found them;
// the first unfinished step is current.
export function DomainSetupSteps({ id }: { id: string }) {
  const domain = domains.useOne(id)
  if (!domain) return null
  const current = domain.steps.findIndex((step) => !step.done)
  return (
    <StepList aria-label="Setup steps">
      {domain.steps.map((step, index) => (
        <Step
          key={step.title}
          index={index + 1}
          status={step.done ? 'done' : index === current ? 'current' : 'pending'}
        >
          <StepTitle>{step.title}</StepTitle>
          {!step.done && <StepDescription>{step.description}</StepDescription>}
          {step.records.length > 0 && (
            <StepContent>
              <DomainRecordList>
                {step.records.map((record) => (
                  <DomainRecord key={`${record.type}:${record.name}`}>
                    <DomainRecordHeader>
                      <Badge>{record.type}</Badge>
                      <DomainRecordStatus variant={record.done ? 'found' : 'waiting'}>
                        {record.done ? <SuccessIcon filled /> : <PendingIcon />}
                        {record.done ? 'Found' : 'Waiting'}
                      </DomainRecordStatus>
                    </DomainRecordHeader>
                    {(
                      [
                        ['Name', record.name],
                        ['Value', record.value],
                      ] as const
                    ).map(([label, value]) => (
                      <DomainRecordField key={label}>
                        <DomainRecordLabel>{label}</DomainRecordLabel>
                        {value ? (
                          <>
                            <Code>{value}</Code>
                            <CopyButton value={value} label={`Copy ${record.type} ${label.toLowerCase()}`} />
                          </>
                        ) : (
                          <DomainRecordLabel>Ask an instance administrator</DomainRecordLabel>
                        )}
                      </DomainRecordField>
                    ))}
                  </DomainRecord>
                ))}
              </DomainRecordList>
            </StepContent>
          )}
        </Step>
      ))}
    </StepList>
  )
}
