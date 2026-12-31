import * as stylex from '@stylexjs/stylex'
import { AddIcon } from '@/components/icons/add-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { Button } from './button'
import { Text } from './text'

const variants = ['secondary', 'primary', 'danger', 'ghost'] as const

// One prop changes per row: the style row keeps the default size, the size row keeps the default style.
export default function ButtonPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">variant</Text>
        <div {...stylex.props(styles.row)}>
          {variants.map((variant) => (
            <Button key={variant} variant={variant}>
              Continue
            </Button>
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">size</Text>
        <div {...stylex.props(styles.row)}>
          <Button>Continue</Button>
          <Button size="sm">Continue</Button>
          <Button size="icon" aria-label="Delete">
            <DeleteIcon />
          </Button>
          <Button size="icon-sm" aria-label="Delete">
            <DeleteIcon />
          </Button>
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">disabled</Text>
        <div {...stylex.props(styles.row)}>
          <Button>Continue</Button>
          <Button disabled>Continue</Button>
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">With an icon</Text>
        <div {...stylex.props(styles.row)}>
          <Button variant="primary">
            <AddIcon />
            New link
          </Button>
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">variant="link", in running text</Text>
        <Text>
          Short links are served from your own domain.{' '}
          <Button variant="link" nativeButton={false} render={<a href="#domains" />}>
            Connect one
          </Button>
        </Text>
      </div>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 24 },
  comparison: { display: 'flex', flexDirection: 'column', gap: 8 },
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
})
