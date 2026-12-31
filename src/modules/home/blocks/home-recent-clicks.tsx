import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { content, space } from '@/styles/tokens.stylex'
import { homeRecentClickLayout } from './home-recent-click-layout.stylex'

// The latest visits under their rhythm. HomeRecentClick rows share identity and time columns. In place of the visits, empty holds a loading
// placeholder or a message, such as none or a failure. The label names the list for assistive technology;
// the card's title shows it.
export function HomeRecentClicks({
  label,
  rhythm,
  empty,
  children,
}: {
  label: string
  // When the visits came, drawn above them.
  rhythm?: ReactNode
  empty?: ReactNode
  children?: ReactNode
}) {
  return (
    <div {...stylex.props(styles.block)}>
      {empty ? (
        <div {...stylex.props(styles.empty)}>{empty}</div>
      ) : (
        <>
          {rhythm}
          <ul aria-label={label} {...stylex.props(homeRecentClickLayout.list, styles.list)}>
            {children}
          </ul>
        </>
      )}
    </div>
  )
}

const styles = stylex.create({
  block: { display: 'flex', flexDirection: 'column', flexGrow: 1, gap: space.md },
  // A notice in place of the visits takes the room they would.
  empty: { display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0, color: content.secondary },
  list: { margin: 0, padding: 0, listStyle: 'none' },
})
