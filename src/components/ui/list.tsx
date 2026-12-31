import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Card } from './card'

// A card of ListItems separated by hairlines.
export function List({ render = <ul />, xstyle, ...props }: ComponentProps<typeof Card>) {
  return <Card render={render} xstyle={[styles.group, xstyle]} {...props} />
}

const styles = stylex.create({
  group: { gap: 0, padding: 0, listStyle: 'none', overflow: 'hidden' },
})
