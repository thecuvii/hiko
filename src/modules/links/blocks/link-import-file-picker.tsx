import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, radius, space, text } from '@/styles/tokens.stylex'

// A dashed target that opens the file picker; put an icon and its text inside.
export function LinkImportFilePicker(props: ComponentProps<'button'>) {
  return <button type="button" {...props} {...stylex.props(styles.picker, focusRing.outside)} />
}

const styles = stylex.create({
  picker: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: space.sm,
    paddingBlock: space.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: border.default,
    borderRadius: radius.md,
    fontFamily: 'inherit',
    fontSize: text.md,
    color: content.secondary,
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': background.subtle },
  },
})
