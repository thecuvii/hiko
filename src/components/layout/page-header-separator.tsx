import * as stylex from '@stylexjs/stylex'
import { content, text } from '@/styles/tokens.stylex'

// Divides a BackLink from the title it leads to.
export function PageHeaderSeparator() {
  return (
    <span aria-hidden="true" {...stylex.props(styles.separator)}>
      /
    </span>
  )
}

const styles = stylex.create({
  separator: { fontSize: text.xl, color: content.tertiary },
})
