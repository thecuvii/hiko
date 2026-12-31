import { CommandIcon } from '@/components/icons/command-icon'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { List } from '@/components/ui/list'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'

// How to call the links API with a key.
export function ApiUsage() {
  const endpoint = `/api/organizations/${useOrganizationId()}/links`
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<CommandIcon />}>Usage</SectionTitle>
        <SectionDescription>Send the key as a bearer token.</SectionDescription>
      </SectionHeader>
      <List aria-label="Usage">
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Endpoint</ListItemTitle>
            <ListItemDescription>
              <Code>{endpoint}</Code>
            </ListItemDescription>
          </ListItemContent>
          <ListItemActions>
            <CopyButton value={endpoint} label="Copy endpoint" />
          </ListItemActions>
        </ListItem>
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Header</ListItemTitle>
            <ListItemDescription>
              <Code>Authorization: Bearer &lt;API_KEY&gt;</Code>
            </ListItemDescription>
          </ListItemContent>
        </ListItem>
      </List>
    </Section>
  )
}
