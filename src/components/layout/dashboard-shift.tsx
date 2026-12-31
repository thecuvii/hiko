import * as stylex from '@stylexjs/stylex'
import { useContext, useLayoutEffect, useRef, type ReactNode } from 'react'
import { dashboardShiftContext } from './dashboard-shift-context'

// A part of a widget that the card's container queries place differently by tier. When the card crosses a
// tier, it moves from where it was to where the new tier puts it, and fades in if the tier has just brought it
// into view, so a layout change reads as the same things rearranging. Shifts nest: a row that moves carries
// what is in it, and a part inside moves relative to its row. Text only moves; a plain shape, such as a bar,
// can also take its new size. Its card does the work; see useDashboardShifts. A part placed by a CSS transform
// of its own goes inside one rather than being one, since the motion is a transform.
export function DashboardShift({
  as: Element = 'span',
  resize = false,
  xstyle,
  children,
  ...props
}: {
  as?: 'span' | 'div' | 'li'
  // Take the new size too; only for shapes without text, which would stretch.
  resize?: boolean
  xstyle?: stylex.StyleXStyles
  children?: ReactNode
  title?: string
  'aria-hidden'?: boolean | 'true'
}) {
  const registry = useContext(dashboardShiftContext)
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const element = ref.current
    if (!registry || !element) return
    return registry.add(element, resize)
  }, [registry, resize])
  // A render can move parts without a resize, so the card reads them again after it.
  useLayoutEffect(() => {
    registry?.record()
  })
  return (
    <Element ref={ref as never} data-dashboard-shift="" {...props} {...stylex.props(xstyle)}>
      {children}
    </Element>
  )
}
