import * as stylex from '@stylexjs/stylex'
import { EditedIcon } from '@/components/icons/edited-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import type { RouteCanvasFlowNode } from '@/modules/links/route-canvas-types'
import { background, border, content, radius, text } from '@/styles/tokens.stylex'
import { RouteNodeIcon } from './route-node-icon'

const descriptions: Partial<Record<RouteCanvasFlowNode['id'], string>> = {
  expiry: 'Stop redirecting after a specific time.',
  password: 'Require visitors to verify before continuing.',
  device: 'Choose a destination for the visitor’s device.',
  country: 'Choose a destination for the visitor’s country.',
}

export function RouteInspectorHero({ node }: { node: RouteCanvasFlowNode }) {
  const { data } = node
  const summary =
    data.kind === 'destination' && data.siteHost
      ? `${data.siteHost}${data.summary}`
      : data.summary || descriptions[node.id]
  return (
    <div {...stylex.props(styles.hero)}>
      <div {...stylex.props(styles.identity)}>
        {data.kind === 'destination' ? (
          <SiteIcon src={data.siteIconSrc} size={48} />
        ) : (
          <span {...stylex.props(styles.icon)}>
            <RouteNodeIcon node={node} />
          </span>
        )}
        <div {...stylex.props(styles.copy)}>
          <h3 {...stylex.props(styles.title)}>{data.detailTitle ?? data.title}</h3>
          {summary && <p {...stylex.props(styles.summary)}>{summary}</p>}
        </div>
      </div>
      {(data.inactive || data.edited) && (
        <div {...stylex.props(styles.statuses)}>
          {data.inactive && (
            <span {...stylex.props(styles.status)}>
              <PauseIcon xstyle={styles.statusIcon} />
              Inactive
            </span>
          )}
          {data.edited && (
            <span {...stylex.props(styles.status)}>
              <EditedIcon xstyle={styles.statusIcon} />
              Unsaved
            </span>
          )}
        </div>
      )}
    </div>
  )
}

const styles = stylex.create({
  hero: { display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 4 },
  identity: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  icon: {
    display: 'grid',
    placeItems: 'center',
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: radius.md,
    backgroundColor: background.subtle,
    color: content.secondary,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
  },
  copy: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  title: {
    margin: 0,
    color: content.primary,
    fontSize: text.lg,
    fontWeight: 600,
    lineHeight: '20px',
    overflowWrap: 'anywhere',
  },
  summary: {
    margin: 0,
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: '18px',
    overflowWrap: 'anywhere',
  },
  statuses: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  statusIcon: { width: 16, height: 16 },
  status: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    paddingBlock: 3,
    paddingInline: 8,
    borderRadius: radius.xs,
    backgroundColor: background.subtle,
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: '16px',
  },
})
