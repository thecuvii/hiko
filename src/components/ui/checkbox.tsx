import * as stylex from '@stylexjs/stylex'
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import type { ComponentProps } from 'react'
import { background, effect, primary, radius } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'

// Shows a dash while indeterminate, such as a header box over a partly selected list.
export function Checkbox(props: ComponentProps<typeof BaseCheckbox.Root>) {
  return (
    <BaseCheckbox.Root {...props} {...stylex.props(styles.box, focusRing.outside)}>
      <BaseCheckbox.Indicator {...stylex.props(styles.indicator)}>
        <svg viewBox="0 0 22 22" aria-hidden="true" {...stylex.props(styles.mark)}>
          <path d={props.indeterminate ? 'M6 11h10' : 'M5.5 11.5l4 4l6.5-10'} />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
}

const styles = stylex.create({
  box: {
    width: 15,
    height: 15,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.xs,
    flexShrink: 0,
    color: primary.onAction,
    backgroundColor: {
      default: background.control,
      ':is([data-checked],[data-indeterminate])': primary.checkBottom,
    },
    backgroundImage: {
      default: null,
      ':is([data-checked],[data-indeterminate])': `linear-gradient(in oklch, ${primary.checkTop}, ${primary.checkBottom})`,
    },
    boxShadow: {
      default: effect.checkbox,
      ':is([data-checked],[data-indeterminate])': effect.checkboxChecked,
    },
    display: 'inline-flex',
    // Centres on the text line when it sits inline, such as in a table cell.
    verticalAlign: 'middle',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.4 },
  },
  indicator: { display: 'flex', width: '100%', height: '100%' },
  // Drawn on the box's 22-unit grid so the mark keeps its weight at any box size.
  mark: {
    width: '100%',
    height: '100%',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
})
