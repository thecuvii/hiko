import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { TagIcon } from '@/components/icons/tag-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { UrlQueryChip } from '@/components/ui/url-display/url-query-chip'
import { utmRows } from '@/modules/utm-templates/utm-rows'
import { content } from '@/styles/tokens.stylex'

// A destination's UTM parameters as one chip: the saved template their values match, or else the values
// themselves. It takes button props, so a consumer makes it a popover trigger or a panel toggle.
export function DestinationUtmChip({
  entries,
  templates,
  ...props
}: Omit<ComponentProps<typeof UrlQueryChip>, 'icon' | 'children'> & {
  entries: readonly { name: string; value: string }[]
  // The names of the saved templates the values match.
  templates: readonly string[]
}) {
  const matched = templates.length > 0
  const values = matched ? [] : utmValues(entries)
  const names = matched ? templates : values
  const more = templates.length > 1 ? ` +${templates.length - 1}` : ''
  const label = matched ? `${templates[0]}${more}` : values.join(' · ') || 'utm'
  const Icon = matched ? UtmTemplateIcon : TagIcon

  return (
    <UrlQueryChip
      icon={<Icon xstyle={styles.icon} />}
      aria-label={names.length > 0 ? `UTM parameters: ${names.join(', ')}` : 'UTM parameters'}
      title={matched ? templates.join(', ') : label}
      {...props}
    >
      {label}
    </UrlQueryChip>
  )
}

// The distinct non-empty values, ordered as the parameters are listed.
function utmValues(entries: readonly { name: string; value: string }[]) {
  return [
    ...new Set(
      utmRows(entries)
        .map(({ value }) => value.trim())
        .filter(Boolean),
    ),
  ]
}

const styles = stylex.create({
  icon: { width: 14, height: 14, color: content.tertiary },
})
