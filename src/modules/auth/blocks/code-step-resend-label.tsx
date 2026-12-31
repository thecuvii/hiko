import * as stylex from '@stylexjs/stylex'

// The longest countdown label sizes this slot from the start; tabular digits keep each tick still.
export function CodeStepResendLabel({ seconds }: { seconds: number }) {
  return (
    <span {...stylex.props(styles.labels)}>
      <span aria-hidden="true" {...stylex.props(styles.label, styles.sizer)}>
        Resend code in 60s
      </span>
      <span {...stylex.props(styles.label)}>
        {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
      </span>
    </span>
  )
}

const styles = stylex.create({
  labels: { display: 'grid', fontVariantNumeric: 'tabular-nums' },
  label: { gridArea: '1 / 1', textAlign: 'center' },
  sizer: { visibility: 'hidden' },
})
