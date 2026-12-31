import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { CardTitle } from '@/components/ui/card-title'

export function SectionTitle({ xstyle, ...props }: ComponentProps<typeof CardTitle>) {
  return <CardTitle {...props} xstyle={[styles.title, xstyle]} />
}

const styles = stylex.create({
  title: { gridColumn: '1' },
})
