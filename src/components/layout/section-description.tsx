import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Text } from '@/components/ui/text'

export function SectionDescription(props: ComponentProps<'p'>) {
  return <Text size="sm" {...props} xstyle={styles.description} />
}

const styles = stylex.create({
  description: { gridColumn: '1', textWrap: 'pretty' },
})
