import * as stylex from '@stylexjs/stylex'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { space } from '@/styles/tokens.stylex'

// Stacks its Radios, each inside a Label.
export function RadioGroup<Value>({
  xstyle,
  ...props
}: BaseRadioGroup.Props<Value> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseRadioGroup {...props} {...stylex.props(styles.group, xstyle)} />
}

const styles = stylex.create({
  group: { display: 'flex', flexDirection: 'column', gap: space.sm },
})
