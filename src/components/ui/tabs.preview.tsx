import * as stylex from '@stylexjs/stylex'
import { Tabs } from './tabs'
import { TabsList } from './tabs-list'
import { TabsPanel } from './tabs-panel'
import { TabsTab } from './tabs-tab'
import { Text } from './text'

export default function TabsPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <Tabs defaultValue="email">
        <TabsList>
          <TabsTab value="email">Email</TabsTab>
          <TabsTab value="link">Invite link</TabsTab>
        </TabsList>
        <TabsPanel value="email">
          <Text>Invite someone by email.</Text>
        </TabsPanel>
        <TabsPanel value="link">
          <Text>Share a link anyone can use to join.</Text>
        </TabsPanel>
      </Tabs>
    </div>
  )
}

// Shown at the width of a dialog's content, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
