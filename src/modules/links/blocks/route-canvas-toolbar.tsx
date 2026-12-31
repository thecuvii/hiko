import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, Ref } from 'react'
import { RedoIcon } from '@/components/icons/redo-icon'
import { ResumeIcon } from '@/components/icons/resume-icon'
import { UndoIcon } from '@/components/icons/undo-icon'
import { Button } from '@/components/ui/button'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { background, effect, menu, radius } from '@/styles/tokens.stylex'
import { RouteCanvasAddMenu } from '@/modules/links/route-canvas-add-menu'
import type { RouteRuleNode, RouteRuleOption } from '@/modules/links/route-canvas-types'
import { RouteCanvasViewportControls } from './route-canvas-viewport-controls'
import { routeCanvasToolbarStyles } from './route-canvas-toolbar-styles'

export function RouteCanvasToolbar({
  options,
  onAddRule,
  editable,
  disabled,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  testing,
  onTest,
  testRef,
  viewport,
}: {
  options: RouteRuleOption[]
  onAddRule: (node: RouteRuleNode) => void
  editable: boolean
  disabled: boolean
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  testing: boolean
  onTest: () => void
  testRef?: Ref<HTMLButtonElement>
  viewport: ComponentProps<typeof RouteCanvasViewportControls>
}) {
  return (
    <div role="group" aria-label="Route editor controls" {...stylex.props(styles.toolbar)}>
      {editable && (
        <RouteCanvasAddMenu
          options={options}
          onAddRule={onAddRule}
          disabled={disabled}
          label="Add rule"
          side="top"
          render={<Button variant="primary" xstyle={routeCanvasToolbarStyles.action} />}
        />
      )}
      <Button
        size="icon"
        disabled={disabled || !canUndo}
        onClick={onUndo}
        aria-label="Undo"
        title="Undo"
        xstyle={routeCanvasToolbarStyles.control}
      >
        <UndoIcon />
      </Button>
      <Button
        size="icon"
        disabled={disabled || !canRedo}
        onClick={onRedo}
        aria-label="Redo"
        title="Redo"
        xstyle={routeCanvasToolbarStyles.control}
      >
        <RedoIcon />
      </Button>
      <RouteCanvasViewportControls {...viewport} />
      <Button
        ref={testRef}
        size="icon"
        aria-label="Test route"
        title="Test route"
        aria-pressed={testing}
        onClick={onTest}
        xstyle={[
          routeCanvasToolbarStyles.control,
          routeCanvasToolbarStyles.endAction,
          testing && routeCanvasToolbarStyles.selected,
        ]}
      >
        <ResumeIcon />
      </Button>
    </div>
  )
}

const styles = stylex.create({
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: { default: 6, [breakpoints.phone]: 4 },
    width: 'max-content',
    maxWidth: { default: 'calc(100vw - 32px)', [breakpoints.phone]: 'calc(100vw - 12px)' },
    padding: { default: 8, [breakpoints.phone]: 6 },
    boxSizing: 'border-box',
    borderRadius: radius.full,
    backgroundColor: background.surface,
    backgroundImage: `linear-gradient(${menu.top}, ${menu.bottom})`,
    boxShadow: effect.floating,
  },
})
