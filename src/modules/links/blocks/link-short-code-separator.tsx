import * as stylex from '@stylexjs/stylex'
import { content } from '@/styles/tokens.stylex'

// The path separator between the domain and the short code.
export function LinkShortCodeSeparator() {
  return (
    <span aria-hidden="true" {...stylex.props(styles.separator)}>
      /
    </span>
  )
}

const styles = stylex.create({
  separator: { color: content.tertiary },
})
