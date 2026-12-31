import * as stylex from '@stylexjs/stylex'
import type { KeyboardEventHandler, ReactNode, Ref } from 'react'
import { background } from '@/styles/tokens.stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'

export function RouteCanvasSurface({
  toolbar,
  canvas,
  sidebar,
  onKeyDown,
  onHistoryKeyDown,
  editorRef,
  canvasRef,
  floating,
}: {
  toolbar: ReactNode
  canvas: ReactNode
  sidebar: ReactNode
  onKeyDown: KeyboardEventHandler<HTMLDivElement>
  onHistoryKeyDown: KeyboardEventHandler<HTMLDivElement>
  editorRef: Ref<HTMLDivElement>
  canvasRef: Ref<HTMLDivElement>
  floating?: ReactNode
}) {
  return (
    <div
      ref={editorRef}
      data-route-canvas
      onKeyDownCapture={onHistoryKeyDown}
      onKeyDown={onKeyDown}
      {...stylex.props(styles.editor)}
    >
      {toolbar}
      <div {...stylex.props(styles.workspace, Boolean(sidebar) && styles.inspecting)}>
        <div
          ref={canvasRef}
          {...stylex.props(styles.canvas, Boolean(sidebar) && styles.canvasBehindInspector)}
        >
          {canvas}
        </div>
        {sidebar && <div {...stylex.props(styles.sidebar)}>{sidebar}</div>}
      </div>
      {floating}
    </div>
  )
}

const styles = stylex.create({
  editor: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    minWidth: 0,
    backgroundColor: background.canvas,
  },
  workspace: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    flex: '1',
    minHeight: 0,
    minWidth: 0,
  },
  inspecting: {
    gridTemplateColumns: {
      default: 'minmax(0, 1fr) clamp(320px, 30vw, 384px)',
      [breakpoints.tablet]: 'minmax(0, 1fr)',
    },
  },
  canvas: {
    gridColumn: 1,
    gridRow: 1,
    minHeight: 0,
    minWidth: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  canvasBehindInspector: { display: { default: 'block', [breakpoints.tablet]: 'none' } },
  sidebar: {
    gridColumn: { default: 2, [breakpoints.tablet]: 1 },
    gridRow: 1,
    minHeight: 0,
    minWidth: 0,
    boxSizing: 'border-box',
    paddingBlock: 8,
    paddingInlineStart: { default: 0, [breakpoints.tablet]: 8 },
    paddingInlineEnd: 8,
  },
})
