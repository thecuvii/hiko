import { CommandAsk } from './command-ask'
import { CommandExpiryStep } from './command-expiry-step'
import { CommandReview } from './command-review'
import { CommandRoot } from './command-root'
import type { CommandScope } from './command-scope'
import type { CommandStep } from './command-step'
import { CommandTagStep } from './command-tag-step'
import { CommandUntagStep } from './command-untag-step'

// The palette's current step, acting on the links in context.
export function CommandSteps({ step, context }: { step: CommandStep; context: CommandScope }) {
  if (step.kind === 'root') return <CommandRoot context={context} initialQuery={step.query} />
  if (step.kind === 'tag') return <CommandTagStep context={context.label} initialQuery={step.query} />
  if (step.kind === 'untag')
    return <CommandUntagStep ids={context.ids} context={context.label} initialQuery={step.query} />
  if (step.kind === 'expire') return <CommandExpiryStep context={context.label} initialQuery={step.query} />
  if (step.kind === 'ask') return <CommandAsk text={step.text} context={context} />
  return <CommandReview command={step.command} back={step.back} ids={context.ids} context={context.label} />
}
