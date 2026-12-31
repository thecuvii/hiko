import * as stylex from '@stylexjs/stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { Separator } from './separator'

// Only the full-height column is divided; the folded bar keeps its row tight.
export function SidebarSeparator() {
  return <Separator xstyle={styles.separator} />
}

const styles = stylex.create({
  separator: { display: { default: 'block', [breakpoints.tablet]: 'none' } },
})
