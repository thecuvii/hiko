import * as stylex from '@stylexjs/stylex'
import { List } from '@/components/ui/list'
import { Skeleton } from '@/components/ui/skeleton'
import { visuallyHidden } from '@/styles/visually-hidden'
import { DomainGroup } from './domain-group'
import { DomainGroupChecks } from './domain-group-checks'
import { DomainGroupHeader } from './domain-group-header'
import { DomainGroupMeta } from './domain-group-meta'
import { DomainGroupTitle } from './domain-group-title'
import { DomainPathBadges } from './domain-path-badges'
import { DomainPathChevron } from './domain-path-chevron'
import { DomainPathList } from './domain-path-list'
import { DomainPathRow } from './domain-path-row'
import { DomainPathTraffic } from './domain-path-traffic'

const groups = [
  { name: 160, paths: 2 },
  { name: 120, paths: 1 },
]

// The domain list's own layout while it loads.
export function DomainsSkeleton() {
  return (
    <>
      <span role="status" {...stylex.props(visuallyHidden.root)}>
        Loading domains
      </span>
      <List aria-busy="true">
        {groups.map((group, index) => (
          <DomainGroup key={index}>
            <DomainGroupHeader>
              <Skeleton shape="circle" width={18} height={18} />
              <DomainGroupTitle>
                <Skeleton width={group.name} />
                <Skeleton width={56} />
              </DomainGroupTitle>
              <DomainGroupMeta>
                <Skeleton width={110} />
              </DomainGroupMeta>
              <DomainGroupChecks>
                <Skeleton width={178} height={10} />
              </DomainGroupChecks>
            </DomainGroupHeader>
            <DomainPathList>
              {Array.from({ length: group.paths }, (_, path) => (
                <DomainPathRow key={path} branch={group.paths > 1}>
                  <Skeleton width={36} xstyle={styles.path} />
                  <Skeleton width={48} xstyle={styles.numeric} />
                  <DomainPathTraffic>
                    <Skeleton width={72} />
                  </DomainPathTraffic>
                  <DomainPathBadges />
                  <DomainPathChevron />
                </DomainPathRow>
              ))}
            </DomainPathList>
          </DomainGroup>
        ))}
      </List>
    </>
  )
}

const styles = stylex.create({
  path: { gridColumn: 'main' },
  // Link counts align right in their column.
  numeric: { marginInlineStart: 'auto' },
})
