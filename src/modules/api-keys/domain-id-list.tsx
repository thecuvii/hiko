import { DomainsIcon } from '@/components/icons/domains-icon'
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
import { domains } from '@/modules/domains/domains'

// Links created through the API name their domain by ID.
export function DomainIdList() {
  const { items } = domains.useAll()
  if (!items.length) return null
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<DomainsIcon />}>Domain IDs</SectionTitle>
        <SectionDescription>Pass a domain ID when creating links through the API.</SectionDescription>
      </SectionHeader>
      <List aria-label="Domain IDs">
        {items.map((domain) => (
          <ListItem key={domain.id}>
            <ListItemContent>
              <ListItemTitle>{domain.address}</ListItemTitle>
              <ListItemDescription>
                <Code>{domain.id}</Code>
              </ListItemDescription>
            </ListItemContent>
            <ListItemActions>
              <CopyButton value={domain.id} label={`Copy ID for ${domain.address}`} />
            </ListItemActions>
          </ListItem>
        ))}
      </List>
    </Section>
  )
}
