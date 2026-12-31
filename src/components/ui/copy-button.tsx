import * as stylex from '@stylexjs/stylex'
import { useClipboard } from 'foxact/use-clipboard'
import { CheckIcon } from '@/components/icons/check-icon'
import { CopyIcon } from '@/components/icons/copy-icon'
import { content } from '@/styles/tokens.stylex'
import { Button } from './button'

// Copies a value and confirms with a check for two seconds. A quiet button rests muted beside the value it
// copies without a hover or active fill, so rows of them stay calm, and lights up when pointed at, focused
// or confirming. Its icon can be drawn smaller to sit with small text.
export function CopyButton({
  value,
  label = 'Copy',
  quiet = false,
  xstyle,
  iconXstyle,
}: {
  value: string
  label?: string
  quiet?: boolean
  xstyle?: stylex.StyleXStyles
  iconXstyle?: stylex.StyleXStyles
}) {
  const { copy, copied } = useClipboard({ timeout: 2000 })
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
      onClick={() => void copy(value)}
      xstyle={[quiet && styles.quiet, quiet && !copied && styles.muted, xstyle]}
    >
      {copied ? <CheckIcon xstyle={iconXstyle} /> : <CopyIcon xstyle={iconXstyle} />}
    </Button>
  )
}

const styles = stylex.create({
  quiet: { backgroundColor: 'transparent' },
  muted: {
    color: { default: content.tertiary, ':hover': content.primary, ':focus-visible': content.primary },
  },
})
