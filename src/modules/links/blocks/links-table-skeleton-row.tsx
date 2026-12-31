import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { TableRow } from '@/components/ui/table-row'
import { LinkIdentity } from './link-identity'
import { LinkIdentityTitle } from './link-identity-title'
import { LinkIdentityMeta } from './link-identity-meta'
import { LinksTableCell } from './links-table-cell'

// A links table row while the page loads, shaped like a loaded row so nothing shifts when it arrives.
export function LinksTableSkeletonRow({ selectable }: { selectable: boolean }) {
  return (
    <TableRow aria-hidden="true">
      {selectable && (
        <LinksTableCell variant="check">
          <Skeleton width={16} height={16} />
        </LinksTableCell>
      )}
      <LinksTableCell variant="link">
        <LinkIdentity icon={<Skeleton shape="block" width={32} height={32} xstyle={styles.icon} />}>
          <LinkIdentityTitle>
            <Skeleton width={160} height={14} />
          </LinkIdentityTitle>
          <LinkIdentityMeta>
            <span {...stylex.props(styles.meta)}>
              <Skeleton width={220} height={10} />
            </span>
          </LinkIdentityMeta>
        </LinkIdentity>
      </LinksTableCell>
      <LinksTableCell>
        <Skeleton width={56} />
      </LinksTableCell>
      <LinksTableCell variant="rules">
        <Skeleton width={40} />
      </LinksTableCell>
      <LinksTableCell variant="health">
        <Skeleton width={24} />
      </LinksTableCell>
      <LinksTableCell variant="trend">
        <Skeleton width={72} height={20} />
      </LinksTableCell>
      <LinksTableCell variant="number">
        <Skeleton shape="block" width={80} height={26} xstyle={styles.end} />
      </LinksTableCell>
      <LinksTableCell variant="actions">
        <Skeleton width={24} height={24} />
      </LinksTableCell>
    </TableRow>
  )
}

const styles = stylex.create({
  icon: { borderRadius: '22%' },
  meta: { display: 'flex', alignItems: 'center', height: 18, minWidth: 0 },
  end: { marginInlineStart: 'auto' },
})
