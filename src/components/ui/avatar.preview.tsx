import * as stylex from '@stylexjs/stylex'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { Avatar } from './avatar'
import { AvatarFallback } from './avatar-fallback'
import { initial } from './initial'
import { Text } from './text'

const sizes = ['sm', 'md', 'lg'] as const

// Size rows keep one shape and one initial; the shape row keeps the default size.
export default function AvatarPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">size</Text>
        <div {...stylex.props(styles.row)}>
          {sizes.map((size) => (
            <Avatar key={size} size={size}>
              <AvatarFallback>{initial('Ada Lovelace')}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">shape</Text>
        <div {...stylex.props(styles.row)}>
          <Avatar>
            <AvatarFallback>{initial('Example Inc')}</AvatarFallback>
          </Avatar>
          <Avatar shape="square">
            <AvatarFallback>{initial('Example Inc')}</AvatarFallback>
          </Avatar>
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">size, square shape</Text>
        <div {...stylex.props(styles.row)}>
          {sizes.map((size) => (
            <Avatar key={size} shape="square" size={size}>
              <AvatarFallback>{initial('Example Inc')}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">An icon fallback</Text>
        <div {...stylex.props(styles.row)}>
          <Avatar>
            <AvatarFallback>
              <DomainsIcon />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 24 },
  comparison: { display: 'flex', flexDirection: 'column', gap: 8 },
  row: { display: 'flex', alignItems: 'center', gap: 12 },
})
