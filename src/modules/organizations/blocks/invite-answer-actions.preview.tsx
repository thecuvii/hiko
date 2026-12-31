import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { space } from '@/styles/tokens.stylex'
import { InviteAnswerActions } from './invite-answer-actions'

// The invitation page column, as the signed-out layout renders it.
export default function InviteAnswerActionsPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      <Heading level={1}>Join Example Inc</Heading>
      <Text>Ada Lovelace invited you to join as Editor. Creates and edits links. Views everything else.</Text>
      <Text size="sm">Signed in as grace@example.com.</Text>
      <InviteAnswerActions>
        <Button>Decline</Button>
        <Button variant="primary">Accept invitation</Button>
      </InviteAnswerActions>
    </div>
  )
}

const styles = stylex.create({
  column: { display: 'flex', flexDirection: 'column', gap: space.lg, width: 360 },
})
