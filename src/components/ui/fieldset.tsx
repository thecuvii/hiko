import * as stylex from '@stylexjs/stylex'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import type { ComponentProps } from 'react'

// Groups several checkboxes or radios under one legend, so each control keeps its own label.
export function Fieldset(props: ComponentProps<typeof BaseFieldset.Root>) {
  return <BaseFieldset.Root {...props} {...stylex.props(styles.root)} />
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    minWidth: 0,
    maxWidth: '100%',
    margin: 0,
    padding: 0,
    borderWidth: 0,
  },
})
