import type { ReactNode } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderSeparator } from '@/components/layout/page-header-separator'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { domains } from '@/modules/domains/domains'
import { DestinationUtmChip } from './blocks/destination-utm-chip'
import { LinkDetailDestination } from './blocks/link-detail-destination'
import { LinkDetailField } from './blocks/link-detail-field'
import { LinkDetailHeader } from './blocks/link-detail-header'
import { LinkDetailNote } from './blocks/link-detail-note'
import { LinkDetailShortLink } from './blocks/link-detail-short-link'
import { LinkDetailSubtitle } from './blocks/link-detail-subtitle'
import { LinkIdentityCopy } from './blocks/link-identity-copy'
import { LinkNodePanel } from './blocks/link-node-panel'
import { LinkNodePanelActions } from './blocks/link-node-panel-actions'
import { LinkTags } from './blocks/link-tags'
import { DestinationUrlDisplay } from './destination-url-display'
import { LinkAliasesPopover } from './link-aliases-popover'
import { LinkDestinationCheck } from './link-destination-check'
import { LinkDetailActions } from './link-detail-actions'
import type { LinkDraft } from './link-draft'
import { LinkNodeDetails } from './link-node-details'
import { LinkNodeEditor } from './link-node-editor'
import { LinkStatus } from './link-status'
import { LinkUtmEditor } from './link-utm-editor'
import { LinkUtmParameters } from './link-utm-parameters'
import { links } from './links'
import { LinksBackLink } from './links-back-link'
import type { useLinkNodePanels } from './use-link-node-panels'

const labels = {
  shortLink: 'Short link',
  title: 'Title',
  tags: 'Tags',
  note: 'Note',
  utm: 'UTM parameters',
} as const
type Part = keyof typeof labels

// What a link is, at the top of its page: its title, or its short link while it has none; the short link with
// copy, earlier addresses, status and where it goes, with its UTM parameters folded into a chip; then its tags
// and note. Editors open each part in place, one at a time under the header with focus inside, and see an
// empty part as an add button; others see only what is set. The draft is shown, so unsaved edits read where
// they will appear.
export function LinkDetailIdentity({
  id,
  draft,
  onChange,
  panels,
  edited,
  slugError,
  disabled = false,
}: {
  id: string
  draft: LinkDraft
  onChange?: (edit: (draft: LinkDraft) => LinkDraft) => void
  panels: ReturnType<typeof useLinkNodePanels>
  edited: string[]
  slugError: string | null
  disabled?: boolean
}) {
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const all = domains.useAll().items
  if (!link || !address) return null
  // A link may stay on its domain while that stops serving, but only moves to serving ones.
  const choices = all.filter((domain) => domain.serving || domain.id === draft.domainId)
  const host =
    all.find((domain) => domain.id === draft.domainId)?.address ??
    (draft.domainId === link.domainId ? `${link.hostname}${link.basePath}` : '')
  // Others can only open the note, to read past its first line.
  const part = (node: Part, children: ReactNode, empty = false) =>
    onChange || node === 'note' ? (
      <LinkDetailField
        id={panels.nodeId(node)}
        icon={empty ? <AddIcon /> : undefined}
        title={empty ? undefined : `${onChange ? 'Edit' : 'Read'} ${labels[node].toLowerCase()}`}
        edited={edited.includes(node)}
        aria-expanded={panels.open === node}
        aria-controls={panels.open === node ? panels.panelId(node) : undefined}
        onClick={() => panels.toggle(node, true)}
        disabled={disabled}
      >
        {children}
      </LinkDetailField>
    ) : (
      children
    )
  const title = draft.title.trim()
  const note = draft.note.split('\n')[0].trim()
  const shortLink = part('shortLink', `${host}/${draft.slug}`)
  const shortLinkTools = (
    <>
      {!link.example && <LinkIdentityCopy value={address.url} label="Copy link" />}
      <LinkAliasesPopover id={id} disabled={disabled} />
    </>
  )
  const titleFact = !title && onChange && part('title', labels.title, true)
  // Tags and the note read with their names, which only the add buttons show.
  const named = (node: Part, value: ReactNode) => (
    <>
      <VisuallyHidden>{labels[node]}: </VisuallyHidden>
      {value}
    </>
  )
  const badges = draft.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)
  const tagsFact =
    draft.tags.length > 0
      ? part('tags', named('tags', onChange ? badges : <LinkTags>{badges}</LinkTags>))
      : onChange && part('tags', labels.tags, true)
  const noteFact = note
    ? part('note', named('note', <LinkDetailNote>{note}</LinkDetailNote>))
    : onChange && part('note', labels.note, true)
  const open = Object.keys(labels).find((node): node is Part => node === panels.open)
  return (
    <LinkDetailHeader>
      <PageHeader>
        <PageHeaderHeading>
          <LinksBackLink />
          <PageHeaderSeparator />
          <PageHeaderTitle>{title ? part('title', title) : shortLink}</PageHeaderTitle>
          {!title && <LinkDetailShortLink>{shortLinkTools}</LinkDetailShortLink>}
        </PageHeaderHeading>
        <PageHeaderActions>
          <LinkDetailActions id={id} disabled={disabled} />
        </PageHeaderActions>
      </PageHeader>
      <LinkDetailSubtitle>
        {title && (
          <LinkDetailShortLink>
            {shortLink}
            {shortLinkTools}
          </LinkDetailShortLink>
        )}
        <LinkStatus id={id} />
        <LinkDetailDestination>
          <DestinationUrlDisplay
            value={draft.destination}
            link
            renderUtm={({ entries, templates }) => (
              <DestinationUtmChip
                entries={entries}
                templates={templates}
                id={panels.nodeId('utm')}
                aria-expanded={panels.open === 'utm'}
                aria-controls={panels.open === 'utm' ? panels.panelId('utm') : undefined}
                // Clearing every parameter removes the chip, so its panel returns focus to the short link.
                onClick={() => panels.toggle('utm', true, 'shortLink')}
                disabled={disabled}
              />
            )}
          />
        </LinkDetailDestination>
        {/* The last check was of the saved destination, not one being typed. */}
        {draft.destination === link.destination && <LinkDestinationCheck id={id} />}
      </LinkDetailSubtitle>
      {(titleFact || tagsFact || noteFact) && (
        <LinkDetailSubtitle>
          {titleFact}
          {tagsFact}
          {noteFact}
        </LinkDetailSubtitle>
      )}
      {open && (
        <LinkNodePanel
          key={open}
          id={panels.panelId(open)}
          ref={panels.panelRef(open)}
          aria-label={labels[open]}
        >
          {open === 'utm' ? (
            onChange && !disabled ? (
              <LinkUtmEditor
                destination={draft.destination}
                onDestinationChange={(destination) => onChange((current) => ({ ...current, destination }))}
              />
            ) : (
              <LinkUtmParameters destination={draft.destination} />
            )
          ) : onChange ? (
            <LinkNodeEditor
              node={open}
              draft={draft}
              onChange={onChange}
              domains={choices}
              linkId={id}
              slugError={slugError}
              uploading={false}
              onUploadingChange={() => undefined}
              disabled={disabled}
            />
          ) : (
            <LinkNodeDetails node={open} draft={draft} />
          )}
          <LinkNodePanelActions>
            <Button disabled={disabled} onClick={panels.close}>
              {onChange ? 'Done' : 'Close'}
            </Button>
          </LinkNodePanelActions>
        </LinkNodePanel>
      )}
    </LinkDetailHeader>
  )
}
