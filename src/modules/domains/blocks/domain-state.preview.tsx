import * as stylex from '@stylexjs/stylex'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { DnsFailedIcon } from '@/components/icons/dns-failed-icon'
import { ExampleDataIcon } from '@/components/icons/example-data-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { PendingIcon } from '@/components/icons/pending-icon'
import { SuccessIcon } from '@/components/icons/success-icon'
import { DomainState } from './domain-state'

// Every connection state: the icon's shape and the word carry it without color.
export default function DomainStatePreview() {
  return (
    <div {...stylex.props(styles.row)}>
      <DomainState tone="success">
        <SuccessIcon />
        Ready
      </DomainState>
      <DomainState tone="error">
        <DnsFailedIcon />
        DNS fail
      </DomainState>
      <DomainState tone="warning">
        <PendingIcon />
        Pending
      </DomainState>
      <DomainState tone="neutral">
        <PauseIcon />
        Paused
      </DomainState>
      <DomainState tone="warning">
        <DeleteIcon />
        Deleting
      </DomainState>
      <DomainState tone="primary">
        <ExampleDataIcon />
        Example
      </DomainState>
    </div>
  )
}

const styles = stylex.create({
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
})
