import * as stylex from '@stylexjs/stylex'
import { Snake } from 'loading-dev'
import type { ReactNode } from 'react'
import { visuallyHidden } from '@/styles/visually-hidden'
import { useDelayed } from './use-delayed'

// An action in progress, such as a running check. It appears only after 300 ms and keeps its 18px slot
// meanwhile, showing `children` (such as the button's icon) until then, so quick actions never flash. With a
// label it announces itself; inside a button, leave the label out and mark the button aria-busy, since a
// button's content is not announced on its own.
export function Spinner({
  label,
  xstyle,
  children,
}: {
  label?: string
  xstyle?: stylex.StyleXStyles
  children?: ReactNode
}) {
  const shown = useDelayed(300)
  return (
    <span
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      {...stylex.props(styles.root, xstyle)}
    >
      {shown ? (
        <>
          <Snake size={16} cap="round" />
          {label && <span {...stylex.props(visuallyHidden.root)}>{label}</span>}
        </>
      ) : (
        children
      )}
    </span>
  )
}

const styles = stylex.create({
  // Centres on the text line when it sits inline in running text.
  root: {
    display: 'inline-grid',
    placeItems: 'center',
    flexShrink: 0,
    width: 18,
    height: 18,
    verticalAlign: 'middle',
  },
})
