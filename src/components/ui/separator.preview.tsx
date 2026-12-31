import * as stylex from '@stylexjs/stylex'
import { Button } from './button'
import { Separator } from './separator'
import { Text } from './text'

export default function SeparatorPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Text>Above</Text>
      <Separator />
      <Text>Below</Text>
      <div {...stylex.props(styles.row)}>
        <Button>Search</Button>
        <Separator orientation="vertical" />
        <Button>Filters</Button>
      </div>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16 },
  row: { display: 'flex', alignItems: 'center', gap: 8 },
})
