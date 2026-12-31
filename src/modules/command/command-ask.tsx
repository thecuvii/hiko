import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { Button } from '@/components/ui/button'
import { CommandBody } from '@/components/ui/command-body'
import { CommandContext } from '@/components/ui/command-context'
import { CommandFooter } from '@/components/ui/command-footer'
import { CommandFooterNote } from '@/components/ui/command-footer-note'
import { CommandHeader } from '@/components/ui/command-header'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import { CommandTitle } from '@/components/ui/command-title'
import { errorMessage } from '@/components/ui/error-message'
import { Spinner } from '@/components/ui/spinner'
import { Text } from '@/components/ui/text'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { assistant } from '@/modules/assistant/assistant'
import type { TranslatedCommand } from '@/modules/assistant/translated-command'
import { links } from '@/modules/links/links'
import { commandEditStep } from './command-edit-step'
import type { CommandScope } from './command-scope'
import type { LinkCommand } from './command-step'
import { CommandWillChange } from './command-will-change'
import { readAs } from './read-as'
import { useCommandPalette } from './use-command-palette'
import { useLinkCommandReview } from './use-link-command-review'
import { useNavigationCommands } from './use-navigation-commands'
import { useShowLinks } from './use-show-links'

const nothing: LinkCommand = { action: 'edit', add: [], remove: [], expiry: null }

const linkCommand = (command: TranslatedCommand | undefined): LinkCommand | null =>
  command?.kind === 'archive'
    ? { action: 'archive' }
    : command?.kind === 'change'
      ? { action: 'edit', add: command.add, remove: command.remove, expiry: command.expiry }
      : null

// Focus lands on the answer area once, when the step opens, and stays wherever the person moves it.
const focusOnMount = (node: HTMLElement | null) => node?.focus()

// One sentence read by the assistant as a command, said back as "read as" before anything happens. Changes
// to links show the same per-link preview as their deterministic commands, every part in one list with one
// Apply; pages and filters open on Apply; a new link opens the composer with the suggestions marked. Edit
// continues by hand. The answer area keeps focus while the assistant reads, so an arriving answer never moves
// it: Enter there applies, and Back and Edit are a Tab away. When the assistant fails or cannot read the
// sentence, the commands stay one Escape away.
export function CommandAsk({ text, context }: { text: string; context: CommandScope }) {
  const palette = useCommandPalette()
  const { command, pending, error } = assistant.useCommand({
    text,
    page: context.page,
    selected: context.ids.length,
  })
  const pages = useNavigationCommands()
  const show = useShowLinks()
  const composer = links.useComposer()
  const change = linkCommand(command)
  const review = useLinkCommandReview(change ?? nothing, context.ids)
  const said = command && command.kind !== 'unknown' ? readAs(command, context.ids.length) : ''
  const apply = change
    ? review.changed.length
      ? review.apply
      : undefined
    : command?.kind === 'navigate'
      ? pages.find((page) => page.id === `page:${command.page}`)?.run
      : command?.kind === 'filter'
        ? () =>
            show({
              status: command.status ?? undefined,
              tags: command.tag ?? undefined,
              domainId: command.domain?.id,
              creator: command.creator?.id,
            })
        : command?.kind === 'create'
          ? () =>
              composer.open({
                destination: command.destination,
                domainId: command.domain?.id,
                suggested: { slug: command.slug, tags: command.tags },
              })
          : undefined
  const understood = Boolean(said) && (Boolean(change) || Boolean(apply))
  const action = command?.kind === 'create' ? 'Open in composer' : 'Apply'
  const run = apply
    ? () => {
        apply()
        palette.leave()
      }
    : undefined
  const announcement = pending
    ? ''
    : error
      ? 'The assistant could not read this. Press Escape to use the commands.'
      : understood
        ? `Read as: ${said}. ${run ? `Press Enter to ${action.toLowerCase()}.` : 'Nothing to change.'}`
        : 'Not understood. Press Escape to use the commands.'
  return (
    <>
      {/* Present from the start, so the answer is announced once it arrives. */}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <CommandHeader icon={<AiSparkIcon />}>
        <CommandTitle>“{text}”</CommandTitle>
        <CommandContext>context: {context.label}</CommandContext>
      </CommandHeader>
      <CommandBody
        ref={focusOnMount}
        tabIndex={-1}
        aria-label="Answer"
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.target !== event.currentTarget || !run) return
          event.preventDefault()
          run()
        }}
      >
        {pending ? (
          <Text>
            <Spinner /> Reading your request
          </Text>
        ) : error ? (
          <Text>{errorMessage(error)} The commands still work: press Escape to use them.</Text>
        ) : understood ? (
          <>
            <Text>Read as: {said}</Text>
            {change && <CommandWillChange changed={review.changed} />}
          </>
        ) : (
          <Text>Not understood. Try a command instead, such as Add a tag… or Show archived links.</Text>
        )}
      </CommandBody>
      <CommandFooter>
        <CommandFooterNote>
          {change && understood
            ? review.note
            : command?.kind === 'create'
              ? 'Opens the composer with the suggestions marked.'
              : null}
        </CommandFooterNote>
        {command && understood && (
          <Button size="sm" onClick={() => palette.go(commandEditStep(command))}>
            Edit
          </Button>
        )}
        <Button size="sm" onClick={() => palette.go({ kind: 'root', query: text })}>
          Back
        </Button>
        {understood && (
          <Button size="sm" variant="primary" disabled={!run} onClick={run}>
            {action}
            <CommandShortcut>⏎</CommandShortcut>
          </Button>
        )}
      </CommandFooter>
    </>
  )
}
