import * as stylex from '@stylexjs/stylex'
import { useEffect } from 'react'
import { Handle, Position, useUpdateNodeInternals, type NodeProps } from '@xyflow/react'
import { ClickIcon } from '@/components/icons/click-icon'
import { DefaultDestinationIcon } from '@/components/icons/default-destination-icon'
import { DestinationArrowIcon } from '@/components/icons/destination-arrow-icon'
import { EditedIcon } from '@/components/icons/edited-icon'
import { ErrorIcon } from '@/components/icons/error-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { PathRouteIcon } from '@/components/icons/path-route-icon'
import { RouteIcon } from '@/components/icons/route-icon'
import { SettingsIcon } from '@/components/icons/settings-icon'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import {
  background,
  border,
  content,
  effect,
  primary,
  radius,
  space,
  state,
  text,
} from '@/styles/tokens.stylex'
import type { RouteCanvasFlowNode, RouteCanvasNodeData } from '@/modules/links/route-canvas-types'
import { routeCanvasMetrics } from '@/modules/links/route-canvas-metrics'
import { RouteNodeIcon } from './route-node-icon'
const categoryLabels = {
  trigger: 'Trigger',
  condition: 'Condition',
  destination: 'Destination',
  access: 'Access',
  fallback: 'Fallback',
}
const categoryIcons = {
  trigger: ClickIcon,
  condition: RouteIcon,
  destination: DestinationArrowIcon,
  access: PasswordIcon,
  fallback: DefaultDestinationIcon,
}

function NodeFooter({
  data,
  fact,
}: {
  data: RouteCanvasNodeData
  fact?: RouteCanvasNodeData['facts'][number]
}) {
  const status = data.error
    ? { label: 'Error', title: data.error, Icon: ErrorIcon }
    : data.incomplete
      ? { label: 'Needs configuration', title: 'Needs configuration', Icon: SettingsIcon }
      : data.inactive
        ? { label: 'Inactive', title: 'Inactive', Icon: PauseIcon }
        : undefined
  const StatusIcon = status?.Icon
  const metadata = status?.label ?? (fact ? `${fact.label} ${fact.value}` : undefined)
  const metadataTitle =
    status?.title ?? (fact ? `${fact.label} ${fact.description ?? fact.value}` : undefined)
  return (
    <div {...stylex.props(styles.footer)}>
      <span title={metadataTitle} {...stylex.props(styles.metadata, data.incomplete && styles.problem)}>
        {StatusIcon && <StatusIcon xstyle={styles.metadataIcon} />}
        <span {...stylex.props(styles.metadataText)}>{metadata}</span>
      </span>
      <span {...stylex.props(styles.status)}>
        {data.edited && (
          <span {...stylex.props(styles.edited)}>
            <EditedIcon />
            Unsaved
          </span>
        )}
        {data.share && (
          <span title={`Share of recorded clicks in the last ${data.shareWindow}`}>
            {data.share} · {data.shareWindow}
          </span>
        )}
      </span>
    </div>
  )
}

export function RouteCanvasNode({ id, data, selected }: NodeProps<RouteCanvasFlowNode>) {
  const updateNodeInternals = useUpdateNodeInternals()
  const portKey = data.ports?.join('|')
  useEffect(() => {
    updateNodeInternals(id)
  }, [id, portKey, updateNodeInternals])
  const CategoryIcon = data.responseSource ? PathRouteIcon : categoryIcons[data.category]
  const branchTarget = data.terminal && id !== 'destination'
  const visibleFacts = data.facts.slice(0, 2)
  const hasStatus = Boolean(data.error || data.incomplete || data.inactive || data.edited || data.share)
  const footerFact = hasStatus ? undefined : visibleFacts.at(-1)
  const bodyFacts = footerFact ? visibleFacts.slice(0, -1) : visibleFacts
  return (
    <div
      id={data.domId}
      tabIndex={-1}
      {...stylex.props(
        styles.node(routeCanvasMetrics.width),
        data.traced && styles.traced,
        data.incomplete && styles.incomplete,
        selected && styles.selected,
      )}
    >
      {id !== 'entry' && !data.inactive && (
        <Handle
          id={branchTarget ? 'side' : 'previous'}
          type="target"
          position={branchTarget ? Position.Left : Position.Top}
          isConnectable={data.connectable}
          {...stylex.props(styles.handle, data.traced && styles.tracedHandle)}
        />
      )}
      <div {...stylex.props(styles.heading)}>
        <span {...stylex.props(styles.icon)}>
          <CategoryIcon />
        </span>
        <span>{data.responseSource ? 'Response' : categoryLabels[data.category]}</span>
      </div>
      <div {...stylex.props(styles.card)}>
        <div {...stylex.props(styles.body)}>
          <div {...stylex.props(styles.identity)}>
            <span {...stylex.props(styles.identityIcon)}>
              {data.kind === 'destination' ? (
                <SiteIcon src={data.siteIconSrc} size={24} />
              ) : (
                <RouteNodeIcon node={{ id, data }} />
              )}
            </span>
            <strong {...stylex.props(styles.title)} title={data.title}>
              {data.title}
            </strong>
            {data.summary && (
              <span {...stylex.props(styles.summary)} title={data.summary}>
                {data.summary}
              </span>
            )}
          </div>
          {bodyFacts.length > 0 && (
            <dl {...stylex.props(styles.facts)}>
              {bodyFacts.map((fact) => (
                <div key={fact.label} {...stylex.props(styles.fact)}>
                  <dt {...stylex.props(styles.factLabel)} title={fact.label}>
                    {fact.label}
                  </dt>
                  <dd
                    {...stylex.props(styles.factValue)}
                    title={fact.description ?? fact.value}
                    aria-label={fact.description}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <NodeFooter data={data} fact={footerFact} />
      </div>
      {(data.ports ?? []).map((port, index, ports) => (
        <Handle
          key={port}
          id={port}
          type="source"
          position={port === 'next' ? Position.Bottom : Position.Right}
          isConnectable={data.connectable}
          title={port === 'next' ? 'Continue' : port}
          aria-label={`Connect ${port} branch`}
          style={port === 'next' ? undefined : { top: `${((index + 1) / (ports.length + 1)) * 100}%` }}
          {...stylex.props(styles.handle, port === data.tracedPort && styles.tracedHandle)}
        />
      ))}
    </div>
  )
}

const styles = stylex.create({
  node: (width: number) => ({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    width,
    boxSizing: 'border-box',
    paddingTop: 4,
    paddingInline: 2,
    paddingBottom: 2,
    borderRadius: radius.lg,
    backgroundColor: background.subtle,
    color: content.secondary,
    outline: { default: null, ':focus-visible': `2px solid ${primary.focus}` },
    outlineOffset: 0,
    boxShadow: {
      default: effect.raised,
      ':focus-visible': `0 0 0 4px ${primary.glow}, ${effect.raised}`,
    },
    cursor: 'grab',
  }),
  selected: {
    outline: `2px solid ${primary.focus}`,
    outlineOffset: 0,
    boxShadow: `0 0 0 4px ${primary.glow}, ${effect.raised}`,
  },
  traced: { outline: `1px solid ${primary.border}`, outlineOffset: -1 },
  incomplete: { outline: `1px solid ${state.warningForeground}`, outlineOffset: -1 },
  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    minHeight: 26,
    boxSizing: 'border-box',
    paddingInline: 6,
    fontSize: text.sm,
    fontWeight: 600,
    lineHeight: '18px',
  },
  icon: { display: 'flex', flexShrink: 0 },
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minWidth: 0,
    borderRadius: `calc(${radius.lg} - 2px)`,
    backgroundColor: background.surface,
    color: content.primary,
    overflow: 'hidden',
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: 'inherit',
      boxShadow: `inset 0 0 0 1px ${border.subtle}`,
      pointerEvents: 'none',
    },
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    minWidth: 0,
    padding: space.sm,
    borderStartStartRadius: 'inherit',
    borderStartEndRadius: 'inherit',
  },
  identity: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    columnGap: 8,
    rowGap: 4,
    alignItems: 'center',
    minWidth: 0,
  },
  identityIcon: { display: 'flex', gridRow: 1, gridColumn: 1 },
  title: {
    gridRow: 1,
    gridColumn: 2,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.md,
    fontWeight: 600,
    lineHeight: '18px',
  },
  summary: {
    gridRow: 2,
    gridColumn: 2,
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2,
    overflow: 'hidden',
    overflowWrap: 'anywhere',
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: '16px',
  },
  facts: { display: 'flex', flexDirection: 'column', gap: 4, margin: 0, marginBlockStart: 4 },
  fact: {
    display: 'grid',
    gridTemplateColumns: '72px minmax(0, 1fr)',
    gap: 8,
    fontSize: text.sm,
    lineHeight: '16px',
  },
  factLabel: { color: content.tertiary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  factValue: {
    margin: 0,
    color: content.primary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    minHeight: 28,
    boxSizing: 'border-box',
    paddingBlock: 4,
    paddingInline: space.sm,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
    borderEndStartRadius: 'inherit',
    borderEndEndRadius: 'inherit',
    backgroundColor: background.surface,
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: '16px',
    whiteSpace: 'nowrap',
  },
  metadata: { display: 'flex', alignItems: 'center', gap: 4, flex: '1', minWidth: 0 },
  metadataIcon: { width: 16, height: 16 },
  metadataText: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  status: { display: 'flex', alignItems: 'center', gap: space.sm, flexShrink: 0 },
  edited: { display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0, color: primary.text },
  problem: { color: state.warningForeground },
  handle: {
    width: 8,
    height: 8,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.subtle,
    // React Flow's stylesheet sets the fill through this variable and loads after ours.
    '--xy-handle-background-color': background.surface,
  },
  // A port on the traced route takes the trace's color, so the line runs through it unbroken.
  tracedHandle: { borderColor: primary.border, '--xy-handle-background-color': primary.border },
})
