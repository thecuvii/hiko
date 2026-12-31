import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { linkCountryRuleBreakpoints } from './link-country-rule.stylex'

// A LinkCountryRuleCountry beside a LinkCountryRuleDestination, top-aligned so an error under the
// destination leaves the country in place; on narrow screens they stack.
export function LinkCountryRule(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.rule)} />
}

const styles = stylex.create({
  rule: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      [linkCountryRuleBreakpoints.narrow]: '1fr',
    },
    gap: 8,
    alignItems: 'start',
  },
})
