import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { space } from '@/styles/tokens.stylex'
import { LinkChange } from './link-change'
import { LinkChanges } from './link-changes'
import { LinkConflict } from './link-conflict'
import { LinkConflictSide } from './link-conflict-side'
import { LinkSaveBar } from './link-save-bar'
import { LinkSaveBarFooter } from './link-save-bar-footer'
import { LinkSaveBarHeader } from './link-save-bar-header'
import { CommandShortcut } from '@/components/ui/command-shortcut'

const yours = [
  {
    key: 'geo:JP',
    field: 'JP rule',
    before: 'www.example.com/ja/launch',
    after: 'www.example.com/ja/launch-v2',
    impact: '~21% of clicks, about 65 clicks/hour',
  },
  { key: 'expiry', field: 'Expires', before: '2026-12-31 23:59 UTC', after: 'never' },
]
const theirs = [
  { key: 'tags', field: 'Tags', before: 'launch', after: 'launch, spring' },
  { key: 'destination', field: 'UTM', before: 'source=newsletter', after: 'source=newsletter, medium=email' },
]

// Unsaved edits before saving, and the same edits after someone else saved first.
export default function LinkSaveBarPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <LinkSaveBar aria-label="Unsaved changes">
        <LinkSaveBarHeader note="Estimate from the last 7 days of clicks">
          2 unsaved changes
        </LinkSaveBarHeader>
        <LinkChanges>
          {yours.map((change) => (
            <LinkChange
              key={change.key}
              field={change.field}
              before={change.before}
              after={change.after}
              impact={change.impact}
            />
          ))}
        </LinkChanges>
        <LinkSaveBarFooter note="Applies to every click on go.example.com/launch, about 7 clicks/hour.">
          <Button>Discard</Button>
          <Button variant="primary">
            Save <CommandShortcut>⌘S</CommandShortcut>
          </Button>
        </LinkSaveBarFooter>
      </LinkSaveBar>
      <LinkSaveBar aria-label="Edit conflict">
        <LinkSaveBarHeader note="14:02 API key Deploy script changed the destination">
          go.example.com/launch changed while you were editing
        </LinkSaveBarHeader>
        <LinkConflict>
          <LinkConflictSide title="Theirs">
            <LinkChanges>
              {theirs.map((change) => (
                <LinkChange
                  key={change.key}
                  field={change.field}
                  before={change.before}
                  after={change.after}
                />
              ))}
            </LinkChanges>
          </LinkConflictSide>
          <LinkConflictSide title="Yours">
            <LinkChanges>
              {yours.map((change) => (
                <LinkChange
                  key={change.key}
                  field={change.field}
                  before={change.before}
                  after={change.after}
                />
              ))}
            </LinkChanges>
          </LinkConflictSide>
        </LinkConflict>
        <LinkSaveBarFooter note="No field changed on both sides.">
          <Button>Discard mine</Button>
          <Button variant="primary">Apply mine on top of theirs</Button>
        </LinkSaveBarFooter>
      </LinkSaveBar>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: space.xl },
})
