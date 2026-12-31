import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { space } from '@/styles/tokens.stylex'
import { homeRecentClickLayout } from './home-recent-click-layout.stylex'

const links = ['80%', '64%', '72%', '56%', '76%']

// The rhythm and observation rows while they load, matching the loaded list at every width.
export function HomeRecentClicksSkeleton() {
  return (
    <>
      <VisuallyHidden role="status">Loading latest clicks</VisuallyHidden>
      <div aria-hidden="true" {...stylex.props(styles.rhythm)}>
        <Skeleton height={44} />
      </div>
      <div aria-hidden="true" {...stylex.props(homeRecentClickLayout.list)}>
        {links.map((link) => (
          <div key={link} {...stylex.props(homeRecentClickLayout.row)}>
            <span {...stylex.props(homeRecentClickLayout.icon)}>
              <Skeleton shape="block" width={32} height={32} xstyle={styles.icon} />
            </span>
            <span {...stylex.props(homeRecentClickLayout.title, styles.title)}>
              <Skeleton width={link} height={14} />
            </span>
            <span {...stylex.props(homeRecentClickLayout.meta, styles.meta)}>
              <Skeleton width={160} height={10} />
            </span>
            <span {...stylex.props(homeRecentClickLayout.time)}>
              <Skeleton width={24} height={10} />
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

// The real row has a 20px title line and an 18px meta line, on one line where the card is wide.
const styles = stylex.create({
  // The slots, then the 22px of their end labels and the gap before the rows.
  rhythm: { marginBottom: `calc(${space.md} + 22px)` },
  icon: { borderRadius: '22%' },
  title: { display: 'flex', alignItems: 'center', height: 20 },
  meta: { display: 'flex', alignItems: 'center', height: 18 },
})
