import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { content } from '@/styles/tokens.stylex'

// The export and import buttons: rarely used, so they stay in secondary text until hovered or open.
export function LinkToolbarTransferButton(props: Omit<ComponentProps<typeof Button>, 'variant' | 'xstyle'>) {
  return <Button {...props} variant="ghost" xstyle={styles.button} />
}

const styles = stylex.create({
  button: {
    color: {
      default: content.secondary,
      // Toolbar buttons stay focusable while disabled, so they carry data-disabled rather than :disabled.
      ':hover:not(:is(:disabled, [data-disabled]))': content.primary,
      ':is([data-popup-open])': content.primary,
    },
  },
})
