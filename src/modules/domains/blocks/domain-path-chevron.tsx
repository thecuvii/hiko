import * as stylex from '@stylexjs/stylex'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { content } from '@/styles/tokens.stylex'

// Marks a DomainPathRow as leading to its connection.
export function DomainPathChevron() {
  return <ChevronRightIcon xstyle={styles.chevron} />
}

const styles = stylex.create({
  chevron: { flexShrink: 0, color: content.tertiary },
})
