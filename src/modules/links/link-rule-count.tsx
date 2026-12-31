import { pluralize } from '@/components/ui/pluralize'
import { LinksTableNoValue } from './blocks/links-table-no-value'
import { linkRules } from './link-rules'
import { links } from './links'

// How many rules route a link's clicks, naming them on hover; a dash for a link without rules.
export function LinkRuleCount({ id }: { id: string }) {
  const link = links.useOne(id)
  const rules = link ? linkRules(link) : []
  if (!rules.length) return <LinksTableNoValue label="No rules" />
  return <span title={rules.join(', ')}>{pluralize(rules.length, 'rule')}</span>
}
