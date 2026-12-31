import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Text } from '@/components/ui/text'

// Data-driven descriptions keep two lines beside section controls. The full text remains accessible and
// available on hover, so counts arriving cannot move the chart below its heading.
export function AnalyticsSectionDescription(props: ComponentProps<'p'>) {
  return (
    <Text
      size="sm"
      {...props}
      title={typeof props.children === 'string' ? props.children : props.title}
      xstyle={styles.description}
    />
  )
}

const styles = stylex.create({
  description: {
    gridColumn: '1',
    height: '38.4px',
    lineHeight: '19.2px',
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2,
    overflow: 'hidden',
    textWrap: 'pretty',
  },
})
