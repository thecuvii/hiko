import * as stylex from '@stylexjs/stylex'
import { SearchIcon } from '@/components/icons/search-icon'
import { Input } from './input'
import { InputGroup } from './input-group'
import { InputGroupAddon } from './input-group-addon'

export default function InputGroupPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <Input type="search" aria-label="Search links" placeholder="Search slug, title or destination" />
      </InputGroup>
    </div>
  )
}

// Shown at the width of a dialog's content, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
