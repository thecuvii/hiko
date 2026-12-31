import * as stylex from '@stylexjs/stylex'
import { Text } from '@/components/ui/text'

// A status line under the Activity title, empty and without height until a refresh fails over a retained view.
export function LinkActivityStatus({ failed, retained }: { failed: boolean; retained: boolean }) {
  return (
    <Text size="sm" role="status" xstyle={styles.status}>
      {failed && retained ? 'Could not refresh activity. Showing the previous view.' : null}
    </Text>
  )
}

const styles = stylex.create({
  status: { gridColumn: '1', minWidth: 0 },
})
