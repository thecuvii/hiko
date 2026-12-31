import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'

export function AnalyticsShareExpiry(props: ComponentProps<typeof Input>) {
  return <Input {...props} type="datetime-local" xstyle={styles.input} />
}

const styles = stylex.create({ input: { fontSize: 16, minWidth: 0, maxWidth: '100%' } })
