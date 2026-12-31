import * as stylex from '@stylexjs/stylex'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { TagIcon } from '@/components/icons/tag-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { utmRows } from '@/modules/utm-templates/utm-rows'
import { focusRing } from '@/styles/focus-ring'
import { radius } from '@/styles/tokens.stylex'

// A destination's UTM parameters, in a list read at a glance, as the one word that tells links apart: the saved
// template their values match, or else the campaign, or else the source. Plain text rather than a chip, so it
// never outweighs the address; every parameter shows on hover or keyboard focus. Only a wide card has room for it.
export function DestinationUtmNote({
  entries,
  templates,
}: {
  entries: readonly { name: string; value: string }[]
  // The names of the saved templates the values match.
  templates: readonly string[]
}) {
  const template = templates[0]
  const label = template ?? valueOf(entries, 'utm_campaign') ?? valueOf(entries, 'utm_source')
  if (!label) return null
  const Icon = template ? UtmTemplateIcon : TagIcon
  const rows = utmRows(entries)
  const details = rows.map(({ label: name, value }) => `${name}: ${value}`).join(', ')
  return (
    <DashboardShift xstyle={styles.note}>
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              tabIndex={0}
              aria-label={`${label} (${details})`}
              {...stylex.props(styles.trigger, focusRing.outside)}
            />
          }
        >
          <Icon xstyle={styles.icon} />
          <span {...stylex.props(styles.label)}>{label}</span>
        </TooltipTrigger>
        <TooltipContent side="top" xstyle={styles.tooltip}>
          {rows.map(({ name, label: paramLabel, value }) => (
            <span key={name} {...stylex.props(styles.row)}>
              {paramLabel}: {value}
            </span>
          ))}
        </TooltipContent>
      </Tooltip>
    </DashboardShift>
  )
}

function valueOf(entries: readonly { name: string; value: string }[], name: string) {
  return entries.find((entry) => entry.name === name && entry.value.trim())?.value.trim()
}

const styles = stylex.create({
  note: {
    display: { default: 'none', [dashboardTiers.wide]: 'inline-flex' },
    minWidth: 0,
  },
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    minWidth: 0,
    borderRadius: radius.xs,
    cursor: 'default',
  },
  icon: { flexShrink: 0, width: 14, height: 14 },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  tooltip: { display: 'flex', flexDirection: 'column', gap: 2 },
  row: { display: 'block' },
})
