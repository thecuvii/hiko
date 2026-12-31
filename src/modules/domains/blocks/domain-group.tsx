import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { ListItem } from '@/components/ui/list-item'
import { space } from '@/styles/tokens.stylex'

// One hostname in the domain list: a DomainGroupHeader, then its DomainPathList. Its width sets their layout.
export function DomainGroup(props: Omit<ComponentProps<typeof ListItem>, 'xstyle'>) {
  return <ListItem {...props} xstyle={styles.group} />
}

const styles = stylex.create({
  group: {
    position: 'static',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: space.xs,
    paddingBlock: space.md,
    paddingInline: space.sm,
    containerType: 'inline-size',
  },
})
