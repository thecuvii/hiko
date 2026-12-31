import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The file's columns, each a LinkImportColumn, flowing into two columns where they fit.
export function LinkImportColumns(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.columns)} />
}

const styles = stylex.create({
  columns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    columnGap: space.lg,
    rowGap: space.sm,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
})
