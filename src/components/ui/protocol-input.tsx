import * as stylex from '@stylexjs/stylex'
import { useId, type ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { background, border, content, control, radius, text } from '@/styles/tokens.stylex'
import { Input } from './input'

// A short, fixed protocol segment sits inside the standard input without replacing its states.
export function ProtocolInput({
  protocol,
  xstyle,
  'aria-describedby': describedBy,
  ...props
}: ComponentProps<typeof Input> & { protocol: 'http://' | 'https://' }) {
  const protocolId = useId()
  return (
    <div {...stylex.props(styles.root)}>
      <Input
        {...props}
        aria-describedby={[describedBy, protocolId].filter(Boolean).join(' ')}
        xstyle={[styles.input, xstyle]}
      />
      <span id={protocolId} {...stylex.props(styles.protocol)}>
        {protocol}
      </span>
    </div>
  )
}

const styles = stylex.create({
  root: { position: 'relative', minWidth: 0, width: '100%' },
  input: {
    paddingInlineStart: {
      default: `calc(64px + ${control.paddingInline})`,
      [breakpoints.phone]: `calc(72px + ${control.paddingInline})`,
    },
  },
  protocol: {
    position: 'absolute',
    insetInlineStart: 2,
    insetBlock: 2,
    width: { default: 62, [breakpoints.phone]: 70 },
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderStartStartRadius: `calc(${radius.sm} - 2px)`,
    borderEndStartRadius: `calc(${radius.sm} - 2px)`,
    borderInlineEndWidth: 1,
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: border.subtle,
    backgroundColor: background.band,
    color: content.secondary,
    fontSize: { default: text.md, [breakpoints.phone]: 16 },
    fontWeight: 400,
    lineHeight: 'normal',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    userSelect: 'none',
    opacity: {
      default: 1,
      [stylex.when.siblingBefore(':is(:disabled, [data-disabled])')]: 0.4,
    },
  },
})
