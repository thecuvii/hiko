import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'

// Brings newer click records into Latest clicks. Where the card is too narrow to hold it beside the title, it
// would crowd the title out, so it waits for a wider card.
export function HomeLatestRecordsButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick} xstyle={styles.button}>
      Show latest records
    </Button>
  )
}

// 160px for the title, the header's gap and the button's 130px fit beside each other down to here.
const styles = stylex.create({
  button: { display: { default: null, '@container dashboard-card (width < 310px)': 'none' } },
})
