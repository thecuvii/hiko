import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Controls and figures at the end of a CardHeader's title row, centered on the title. Their negative block
// margin lets a control up to 16px taller than the title overhang it evenly rather than pushing what runs
// under the title down. Unlike SectionActions they never wrap under the title, as a card keeps its header on
// one line at every width.
export function CardActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: {
    gridColumn: 2,
    gridRow: 1,
    alignSelf: 'center',
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    marginBlock: -8,
  },
})
