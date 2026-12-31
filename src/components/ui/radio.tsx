import * as stylex from '@stylexjs/stylex'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import type { ComponentProps } from 'react'
import { background, effect, primary, radius } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'

// The checkbox material in a round box with a dot.
export function Radio(props: ComponentProps<typeof BaseRadio.Root>) {
  return (
    <BaseRadio.Root {...props} {...stylex.props(styles.box, focusRing.outside)}>
      <BaseRadio.Indicator {...stylex.props(styles.dot)} />
    </BaseRadio.Root>
  )
}

const styles = stylex.create({
  box: {
    display: 'inline-flex',
    // Centres on the text line when it sits inline, such as in a table cell.
    verticalAlign: 'middle',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 15,
    height: 15,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.full,
    cursor: 'pointer',
    backgroundColor: { default: background.control, ':is([data-checked])': primary.checkBottom },
    backgroundImage: {
      default: null,
      ':is([data-checked])': `linear-gradient(in oklch, ${primary.checkTop}, ${primary.checkBottom})`,
    },
    boxShadow: { default: effect.checkbox, ':is([data-checked])': effect.checkboxChecked },
  },
  dot: { width: 5, height: 5, borderRadius: radius.full, backgroundColor: primary.onAction },
})
