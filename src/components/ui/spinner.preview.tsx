import * as stylex from '@stylexjs/stylex'
import { Button } from './button'
import { Spinner } from './spinner'
import { Text } from './text'

export default function SpinnerPreview() {
  return (
    <div {...stylex.props(styles.row)}>
      <Button variant="primary" aria-busy="true" disabled>
        <Spinner />
        Save
      </Button>
      <Text>
        <Spinner label="Checking DNS" /> Checking DNS
      </Text>
    </div>
  )
}

const styles = stylex.create({
  row: { display: 'flex', alignItems: 'center', gap: 16 },
})
