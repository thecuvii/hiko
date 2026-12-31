import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import { content } from '@/styles/tokens.stylex'

// The palette shortcut at the end of the sidebar launcher row.
export function CommandLauncherShortcut(props: ComponentProps<'kbd'>) {
  return (
    <span {...stylex.props(styles.slot)}>
      <CommandShortcut {...props} />
    </span>
  )
}

const styles = stylex.create({
  slot: { display: 'flex', marginInlineStart: 'auto', fontWeight: 400, color: content.secondary },
})
