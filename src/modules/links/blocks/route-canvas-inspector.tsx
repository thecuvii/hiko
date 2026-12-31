import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { CloseIcon } from '@/components/icons/close-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { ErrorIcon } from '@/components/icons/error-icon'
import { PathRouteIcon } from '@/components/icons/path-route-icon'
import { RouteIcon } from '@/components/icons/route-icon'
import { WarningIcon } from '@/components/icons/warning-icon'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { focusRing } from '@/styles/focus-ring'
import { background, content, space, state, text } from '@/styles/tokens.stylex'
import { RouteCanvasAddMenu } from '@/modules/links/route-canvas-add-menu'
import { routeInspectorRules } from '@/modules/links/route-inspector-rules'
import type {
  RouteCanvasFlowNode,
  RouteCanvasNodeData,
  RouteCanvasProps,
  RouteRuleOption,
} from '@/modules/links/route-canvas-types'
import { LinkDrawerFrame } from './link-drawer-frame'
import { RouteInspectorHero } from './route-inspector-hero'
import { RouteInspectorNodeDetails } from './route-inspector-node-details'
import { RouteInspectorProperty } from './route-inspector-property'
import { RouteInspectorSection } from './route-inspector-section'

function HeaderStatus({ data }: { data?: RouteCanvasNodeData }) {
  if (data?.error) {
    return (
      <Tooltip>
        <TooltipTrigger
          aria-label={`Error: ${data.error}`}
          render={
            <span tabIndex={0} {...stylex.props(styles.headerLabel, styles.headerError, focusRing.outside)} />
          }
        >
          <ErrorIcon />
          <span {...stylex.props(styles.headerLabelText)}>Error</span>
        </TooltipTrigger>
        <TooltipContent>{data.error}</TooltipContent>
      </Tooltip>
    )
  }
  const Icon = data?.incomplete ? WarningIcon : PathRouteIcon
  return (
    <span {...stylex.props(styles.headerLabel, data?.incomplete && styles.headerWarning)}>
      <Icon />
      <span {...stylex.props(styles.headerLabelText)}>
        {data?.incomplete ? 'Needs configuration' : 'Details'}
      </span>
    </span>
  )
}

export function RouteCanvasInspector({
  node,
  draft,
  added,
  onChange,
  panels,
  disabled,
  actionsDisabled = disabled,
  uploading,
  onUploadingChange,
  options,
  onAddRule,
  onSelect,
  onRemove,
  connections,
}: {
  node?: RouteCanvasFlowNode
  draft: RouteCanvasProps['draft']
  added: RouteCanvasProps['added']
  onChange: RouteCanvasProps['onChange']
  panels: RouteCanvasProps['panels']
  disabled: boolean
  actionsDisabled?: boolean
  uploading: boolean
  onUploadingChange: (value: boolean) => void
  options: RouteRuleOption[]
  onAddRule: (node: RouteRuleOption['node']) => void
  onSelect: (id: string) => void
  onRemove: (node: RouteCanvasFlowNode) => void
  connections?: ReactNode
}) {
  const data = node?.data
  const rule = data?.editorNode ? routeInspectorRules[data.editorNode] : undefined
  const removal = rule?.removal
  const editable = Boolean(onChange) && !disabled
  return (
    <LinkDrawerFrame
      label="Node details"
      header={
        <div {...stylex.props(styles.header)}>
          <HeaderStatus data={data} />
          {node && (
            <Button size="icon-sm" variant="ghost" aria-label="Close node details" onClick={panels.close}>
              <CloseIcon />
            </Button>
          )}
        </div>
      }
    >
      {node && data ? (
        <div
          key={data.panelKey}
          id={panels.panelId(data.panelKey)}
          ref={panels.panelRef(data.panelKey)}
          tabIndex={-1}
          {...stylex.props(styles.body)}
        >
          <RouteInspectorHero node={node} />
          {connections}
          {data.inactive && (
            <div {...stylex.props(styles.intro)}>
              <Text size="sm">
                Preview settings are kept, but the preview does not run while the link requires a password.
              </Text>
            </div>
          )}
          <RouteInspectorNodeDetails
            node={node}
            draft={draft}
            added={added}
            onChange={onChange}
            uploading={uploading}
            onUploadingChange={onUploadingChange}
            disabled={disabled}
            onSelect={onSelect}
          />
          {rule && !data.responseSource && (
            <RouteInspectorSection title="Routing behavior">
              <Text size="sm">
                {data.inactive
                  ? 'Password protection runs first. Social preview stays inactive until password protection is removed.'
                  : rule.behavior}
              </Text>
              {data.share && (
                <RouteInspectorProperty icon={<RouteIcon />} label="Click share">
                  {data.share} in the last {data.shareWindow}
                </RouteInspectorProperty>
              )}
            </RouteInspectorSection>
          )}
          {editable && removal && !data.responseSource && (
            <RouteInspectorSection title="Rule actions" description={removal.description}>
              <Button variant="ghost" disabled={actionsDisabled} onClick={() => onRemove(node)}>
                <DeleteIcon />
                {removal.label}
              </Button>
            </RouteInspectorSection>
          )}
          {!data.editorNode && !data.responseSource && onChange && options.length > 0 && (
            <RouteInspectorSection title={node.id === 'entry' ? 'Add a rule' : 'Add a destination'}>
              <RouteCanvasAddMenu
                options={options}
                onAddRule={onAddRule}
                disabled={actionsDisabled}
                label={node.id === 'country' ? 'Add country destination' : undefined}
              />
            </RouteInspectorSection>
          )}
        </div>
      ) : (
        <div {...stylex.props(styles.body)}>
          <RouteInspectorSection
            title="Route details"
            description="Select a condition or destination to edit its settings."
          >
            {onChange && (
              <RouteCanvasAddMenu options={options} onAddRule={onAddRule} disabled={actionsDisabled} />
            )}
          </RouteInspectorSection>
        </div>
      )}
    </LinkDrawerFrame>
  )
}

const styles = stylex.create({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    flexShrink: 0,
    paddingInline: 16,
  },
  headerLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
    color: content.secondary,
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: '18px',
  },
  headerLabelText: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  headerWarning: { color: state.warningForeground },
  headerError: { color: state.errorForeground },
  body: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    flex: '1',
    minHeight: 0,
    minWidth: 0,
    gap: 24,
    padding: 20,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    outline: 'none',
  },
  intro: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    padding: 12,
    borderRadius: 8,
    backgroundColor: background.subtle,
  },
})
