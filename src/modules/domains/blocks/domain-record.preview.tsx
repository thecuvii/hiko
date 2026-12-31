import { PendingIcon } from '@/components/icons/pending-icon'
import { SuccessIcon } from '@/components/icons/success-icon'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { Step } from '@/components/ui/step'
import { StepContent } from '@/components/ui/step-content'
import { StepDescription } from '@/components/ui/step-description'
import { StepList } from '@/components/ui/step-list'
import { StepTitle } from '@/components/ui/step-title'
import { DomainRecord } from './domain-record'
import { DomainRecordHeader } from './domain-record-header'
import { DomainRecordLabel } from './domain-record-label'
import { DomainRecordField } from './domain-record-field'
import { DomainRecordStatus } from './domain-record-status'
import { DomainRecordList } from './domain-record-list'

const records = [
  { type: 'TXT', name: '_hiko.go.example.com', value: 'hiko-verify-3f9a2c', done: true },
  { type: 'CNAME', name: 'go.example.com', value: 'links.example.net', done: false },
  { type: 'Route', name: 'example.com/go/*', value: '', done: false },
]

// The records as a setup step on the domain page lists them.
export default function DomainRecordPreview() {
  return (
    <Card>
      <StepList aria-label="Setup steps">
        <Step index={1} status="current">
          <StepTitle>Point traffic to Hiko</StepTitle>
          <StepDescription>
            Add these records at your DNS provider, then wait for DNS to update.
          </StepDescription>
          <StepContent>
            <DomainRecordList>
              {records.map((record) => (
                <DomainRecord key={record.type}>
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
        </Step>
      </StepList>
    </Card>
  )
}
