import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { HomeLinkList } from './home-link-list'
import { HomeLinkListItem } from './home-link-list-item'
import { LinkIdentity } from '@/modules/links/blocks/link-identity'
import { HomeLinkListTrend } from './home-link-list-trend'
import { HomeLinkListValue } from './home-link-list-value'
import { HomeMoverIdentity } from './home-mover-identity'

// One placeholder row per title, as many as the movers ranking shows.
const titles = ['62%', '48%', '70%', '54%', '40%']

// A HomeLinkList while it loads, built from the list itself so both keep one shape. The label names what
// is loading for assistive technology.
export function HomeLinkListSkeleton({ variant, label }: { variant: 'recent' | 'movers'; label: string }) {
  return (
    <>
      <VisuallyHidden role="status">Loading {label.toLowerCase()}</VisuallyHidden>
      <HomeLinkList variant={variant} aria-hidden="true">
        {titles.map((title) => (
          <HomeLinkListItem key={title} variant={variant}>
            {variant === 'recent' ? (
              <>
                <LinkIdentity icon={null} spaced>
                  <span {...stylex.props(styles.title)}>
                    <Skeleton width={title} height={14} />
                  </span>
                  <span {...stylex.props(styles.meta)}>
                    <Skeleton width={200} height={10} />
                  </span>
                </LinkIdentity>
                <HomeLinkListTrend>
                  <Skeleton width={72} height={20} />
                </HomeLinkListTrend>
                <HomeLinkListValue>
                  <Skeleton shape="block" width={80} height={26} />
                </HomeLinkListValue>
              </>
            ) : (
              <>
                <HomeMoverIdentity
                  icon={<Skeleton shape="block" width={20} height={20} xstyle={styles.icon} />}
                >
                  <Skeleton width={title} />
                </HomeMoverIdentity>
                <Skeleton height={6} />
              </>
            )}
          </HomeLinkListItem>
        ))}
      </HomeLinkList>
    </>
  )
}

// The real identity has a 20px title line and an 18px meta line, separated by a spaced LinkIdentity's gap.
const styles = stylex.create({
  icon: { borderRadius: '22%' },
  title: { display: 'flex', alignItems: 'center', height: 20 },
  meta: { display: 'flex', alignItems: 'center', height: 18 },
})
