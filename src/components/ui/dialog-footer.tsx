import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, space } from '@/styles/tokens.stylex'

// A full-bleed action strip at the bottom of a dialog, cancelling the dialog padding; actions align to the end.
export function DialogFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: space.sm,
    marginTop: space.xs,
    marginInline: `calc(-1 * ${space.xl})`,
    marginBottom: `calc(-1 * ${space.xl})`,
    paddingBlock: space.md,
    paddingInline: space.xl,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.default,
    backgroundColor: background.band,
  },
})
