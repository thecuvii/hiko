import * as stylex from '@stylexjs/stylex'
import { Checkbox } from './checkbox'
import { Label } from './label'

export default function CheckboxPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Label>
        <Checkbox />
        Unchecked
      </Label>
      <Label>
        <Checkbox defaultChecked />
        Checked
      </Label>
      <Label>
        <Checkbox indeterminate />
        Indeterminate
      </Label>
      <Label>
        <Checkbox disabled />
        Disabled
      </Label>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16 },
})
