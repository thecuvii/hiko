import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// A link's tags as badges on one line, ending with a LinkTagsMore when some are left out.
export function LinkTags(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.tags)} />
}

const styles = stylex.create({
  tags: { display: 'flex', gap: 4 },
})
