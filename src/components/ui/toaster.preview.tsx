import * as stylex from '@stylexjs/stylex'
import { Button } from './button'
import { notify } from './notify'

// The Toaster is mounted once at the root; these raise toasts into it.
export default function ToasterPreview() {
  return (
    <div {...stylex.props(styles.row)}>
      <Button onClick={() => notify('Links imported.')}>Show a toast</Button>
      <Button onClick={() => notify('Archived go/launch.', 'neutral', { label: 'Undo', onClick: () => {} })}>
        Show a toast with Undo
      </Button>
      <Button onClick={() => notify('The import failed. Try again.', 'error')}>Show an error toast</Button>
    </div>
  )
}

const styles = stylex.create({
  row: { display: 'flex', flexWrap: 'wrap', gap: 8 },
})
