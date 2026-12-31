import { Code } from './code'
import { Text } from './text'

export default function CodePreview() {
  return (
    <Text>
      Send the key as <Code>Authorization: Bearer &lt;API_KEY&gt;</Code>.
    </Text>
  )
}
