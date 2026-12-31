import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from '@tanstack/react-router'
import { EditedIcon } from '@/components/icons/edited-icon'
import { FetchedIcon } from '@/components/icons/fetched-icon'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { notify } from '@/components/ui/notify'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ApiError } from '@/modules/api/api-error'
import { assistant } from '@/modules/assistant/assistant'
import { domains } from '@/modules/domains/domains'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkComposerAside } from './blocks/link-composer-aside'
import { LinkComposerContent } from './blocks/link-composer-content'
import { LinkComposerColumns } from './blocks/link-composer-columns'
import { LinkComposerDestination } from './blocks/link-composer-destination'
import { LinkComposerLabel } from './blocks/link-composer-label'
import { LinkStackPeek } from './blocks/link-stack-peek'
import { LinkStackSheetBody } from './blocks/link-stack-sheet-body'
import { LinkFieldSuggestions } from './blocks/link-field-suggestions'
import { LinkFieldSource } from './blocks/link-field-source'
import { LinkNodePanel } from './blocks/link-node-panel'
import { LinkRouteAdd } from './blocks/link-route-add'
import { LinkSuggestion } from './blocks/link-suggestion'
import { draftInput } from './draft-input'
import { draftProblem } from './draft-problem'
import { fillEmptyUtm } from './fill-empty-utm'
import { LinkComposerRouteWorkspace } from './link-composer-route-workspace'
import { LinkComposerIdentity } from './link-composer-identity'
import { LinkComposerPreview } from './link-composer-preview'
import { LinkDestinationInput } from './link-destination-input'
import { LinkDiscardGuard } from './link-discard-guard'
import { LinkDomainNotice } from './link-domain-notice'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { LinkRouteMap } from './link-route-map'
import { LinkRuleMenu } from './link-rule-menu'
import { LinkShortCodeField } from './link-short-code-field'
import { LinkSuggestedTags } from './link-suggested-tags'
import { LinkSuggestionsStatus } from './link-suggestions-status'
import { LinkTagPicker } from './link-tag-picker'
import { LinkUtmEditor } from './link-utm-editor'
import { links } from './links'
import { shortLabel } from './short-label'
import { shortLinkMatch } from './short-link-match'
import { useShortcutLabel } from '@/components/ui/use-shortcut-label'
import { LinkStackItem } from './link-stack-item'
import { LinkStackLifting } from './link-stack-lifting'
import { useFocusReturn } from './use-focus-return'
import { useLinkStack } from './use-link-stack'
import { useLinkRouteDraft } from './use-link-route-draft'
import { useLinkNodePanels } from './use-link-node-panels'
import { utmParameters } from './utm-parameters'
import { validDestination } from './valid-destination'
import { publicMetadataUrl } from './public-metadata-url'
import { withoutUtm } from './without-utm'

const slugErrors = ['INVALID_SLUG', 'SLUG_TAKEN']

type ComposerSheet = 'link' | 'details' | 'route'

// The field each sheet focuses once it comes forward, by the end of its element id.
const sheetFocus = { link: 'destination', details: 'title', route: 'edit-route' } as const

// Composes a new link, or a copy of one, beside a live preview, then opens the new link's page.
// Fetched page details fill only what nobody typed; a copied title counts as typed.
export function LinkComposerForm({
  initial,
  duplicateOf,
  pasted = false,
  suggested = false,
  finalFocus,
  onClose,
}: {
  initial: LinkDraft
  // The short link of the link being copied.
  duplicateOf?: string
  // The destination was pasted before the composer opened, so its page is read right away.
  pasted?: boolean
  // The short code, tags and UTM of initial were suggested by the assistant.
  suggested?: boolean
  // Where focus returns on close, when the composer opened before this form did.
  finalFocus?: () => HTMLElement | true
  onClose: () => void
}) {
  const id = useId()
  const organizationId = useOrganizationId()
  const navigate = useNavigate()
  const all = domains.useAll()
  const create = links.useCreate()
  const routeEditor = useLinkRouteDraft(initial)
  const { draft, change: setDraft } = routeEditor
  const panels = useLinkNodePanels()
  const summaryPanels = useLinkNodePanels()
  const [routeEditing, setRouteEditing] = useState(false)
  const openRoute = (key?: string) => {
    if (key) panels.select(key, true)
    else panels.close()
    setRouteEditing(true)
  }
  const addRule = (node: LinkNode) => {
    const key = routeEditor.addRule(node)
    if (key) openRoute(key)
  }
  const createShortcut = useShortcutLabel('Enter')
  // Where each value came from: copied from the duplicated link, suggested by the assistant, or edited.
  const [titleSource, setTitleSource] = useState<'copied' | 'edited' | null>(initial.title ? 'copied' : null)
  const [slugSource, setSlugSource] = useState<'suggested' | 'edited' | null>(
    suggested && initial.slug ? 'suggested' : null,
  )
  const [tagsSource, setTagsSource] = useState<'suggested' | 'edited' | null>(
    suggested && initial.tags.length ? 'suggested' : null,
  )
  // The destination as it was last checked: once left, pasted or submitted, never while it is typed or as it
  // arrives. A shown error then follows each keystroke and clears as soon as the destination is fixed.
  const [checkedDestination, setCheckedDestination] = useState<string | null>(null)
  const [utmOpen, setUtmOpen] = useState(false)
  // Sheets can be brought forward in any order; Create works from each once the link sheet is valid.
  const stack = useLinkStack<ComposerSheet>(['link', 'details', 'route'])
  // The peek that brought a sheet forward goes away, so focus moves to the sheet's first field, committed
  // first so the sheet is no longer inert.
  const bringForward = (sheetId: ComposerSheet) => {
    flushSync(() => stack.promote(sheetId))
    focus(`${id}-${sheetFocus[sheetId]}`)
  }
  const [uploading, setUploading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const returnFocus = useFocusReturn()
  // A paste fetches the page it pastes once the input reports its new value.
  const pasting = useRef(false)
  // The page is the destination without its UTM parameters, so editing them keeps what was read and drafted.
  const pageUrl = withoutUtm(draft.destination)
  const metadata = links.useMetadata(pageUrl, pasted && pageUrl === withoutUtm(initial.destination))
  const page = metadata.data
  // Once the page has been read, or could not be, the assistant drafts suggestions for it once. Copies keep
  // their own values. Without the assistant nothing shows and nothing waits.
  const checkedPage =
    (checkedDestination !== null && withoutUtm(checkedDestination) === pageUrl) ||
    (pasted && pageUrl === withoutUtm(initial.destination))
  const assistantEligible = pageUrl.length <= 2048 && Boolean(publicMetadataUrl(pageUrl))
  const settled =
    assistantEligible &&
    (metadata.canFetch
      ? !metadata.isFetching && (page !== undefined || metadata.error !== null)
      : checkedPage)
  const drafting = assistant.useDraftLink(
    settled && !duplicateOf
      ? {
          destination: pageUrl,
          title: page?.title || undefined,
          description: page?.description || undefined,
        }
      : null,
  )
  const offer = drafting.error ? undefined : drafting.suggestion
  const choices = all.items.filter((domain) => domain.serving)
  const domain =
    choices.find((item) => item.id === draft.domainId) ?? choices.find((item) => item.isDefault) ?? choices[0]
  // The page's own title, else the assistant's, fills the title until someone edits it.
  const title = titleSource ? draft.title : page?.title || offer?.title || ''
  const ready = { ...draft, domainId: domain?.id ?? '', title }
  const problem = draftProblem(ready, routeEditor.added)
  const code = create.error instanceof ApiError ? create.error.code : null
  const destinationInvalid = Boolean(draft.destination.trim()) && !validDestination(draft.destination.trim())
  // A short link of this organization pasted as the destination adds a hop, or loops onto the link itself.
  const shortLink = shortLinkMatch(draft.destination.trim(), all.items)
  const loops = Boolean(
    shortLink && shortLink.domain.id === domain?.id && shortLink.slug === draft.slug.trim().toLowerCase(),
  )
  const destinationError = checkedDestination !== null && (destinationInvalid || loops)
  const utm = utmParameters(draft.destination)
  const movedFrom =
    duplicateOf && !all.isPending && initial.domainId && !choices.some((item) => item.id === initial.domainId)
      ? (all.items.find((item) => item.id === initial.domainId)?.address ?? 'The original domain')
      : null
  const blocked = Boolean(problem) || loops || !domain || uploading || create.isPending
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial) || routeEditor.added.length > 0
  const titleSourceId = `${id}-title-source`
  const tagsSourceId = `${id}-tags-source`
  const titleLabel = titleSource
    ? titleSource === 'edited'
      ? 'edited'
      : null
    : page?.title
      ? 'fetched'
      : offer?.title
        ? 'suggested'
        : null
  const slugSourceId = `${id}-slug-source`
  const sourceLabel = (label: 'fetched' | 'suggested' | 'edited' | null, sourceId: string) =>
    label && (
      <LinkFieldSource
        id={sourceId}
        icon={label === 'edited' ? <EditedIcon /> : label === 'suggested' ? <AiSparkIcon /> : <FetchedIcon />}
      >
        {label}
      </LinkFieldSource>
    )
  // Offers fill only what is empty, so a suggestion never replaces what someone typed or what was read.
  const offeredTags = offer?.tags.filter((tag) => !draft.tags.includes(tag)) ?? []
  const offeredUtm = offer ? fillEmptyUtm(draft.destination, offer.utm) : null
  // A chip takes focus to the field it filled, since the chip itself goes away.
  const focus = (elementId: string) => document.getElementById(elementId)?.focus()
  // Escape closes the innermost open part first; dismissing a draft with something in it asks first.
  // Cancel and the close button are explicit and close at once.
  const requestClose = (reason: string) => {
    const dismissing = reason === 'escape-key' || reason === 'outside-press'
    if (reason === 'escape-key' && panels.open) return panels.close()
    if (reason === 'escape-key' && utmOpen) {
      document.getElementById(`${id}-utm-toggle`)?.focus()
      return setUtmOpen(false)
    }
    if (dismissing && dirty) return setConfirming(true)
    onClose()
  }
  const submit = () => {
    if (blocked) {
      setCheckedDestination(draft.destination)
      // The link sheet holds what can block creating, so its errors are shown where they can be fixed.
      if (!draft.destination.trim() || destinationInvalid || loops) bringForward('link')
      return
    }
    create.mutate(draftInput(ready), {
      onError: (error) => {
        if (error instanceof ApiError && [...slugErrors, 'INVALID_LINK'].includes(error.code))
          bringForward('link')
      },
      onSuccess: (link) => {
        notify(`Created ${shortLabel(link)}`)
        void navigate({ to: '/org/$orgId/links/$linkId', params: { orgId: organizationId, linkId: link.id } })
        onClose()
      },
    })
  }
  // Every sheet can create the link, so each ends with the same actions.
  const footer = (
    <>
      {create.error && code !== 'INVALID_LINK' && !slugErrors.includes(code ?? '') && (
        <Alert>
          <AlertDescription>{errorMessage(create.error)}</AlertDescription>
        </Alert>
      )}
      <DialogFooter>
        <DialogClose render={<Button />}>Cancel</DialogClose>
        <Button
          variant="primary"
          aria-busy={create.isPending || undefined}
          disabled={blocked}
          onClick={submit}
        >
          {create.isPending && <Spinner />}
          Create <CommandShortcut>{createShortcut}</CommandShortcut>
        </Button>
      </DialogFooter>
    </>
  )
  const identity = (
    <LinkComposerIdentity
      domain={domain?.address ?? ''}
      slug={draft.slug.trim()}
      destination={draft.destination}
      onEdit={() => bringForward('link')}
    />
  )
  const sheet = (sheetId: ComposerSheet) => {
    const pose = stack.pose(sheetId)
    const behind = stack.order[2]
    return {
      id: sheetId,
      pose,
      onPromote: () => bringForward(sheetId),
      onSettled: () => stack.settled(sheetId),
      onPromoteBehind: pose === 'mid' && behind ? () => bringForward(behind) : undefined,
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open, details) => {
        if (!open) requestClose(details.reason)
      }}
    >
      <LinkComposerContent
        data-link-composer
        finalFocus={finalFocus ?? returnFocus}
        onKeyDown={(event) => {
          if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            !(event.metaKey || event.ctrlKey) ||
            event.altKey
          )
            return
          const key = event.key.toLowerCase()
          if (key !== 'z' && key !== 'y') return
          if (routeEditing) return
          if (
            event.target instanceof Element &&
            event.target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]')
          )
            return
          // React portal events share this boundary with the composer's visible controls.
          event.preventDefault()
          if (uploading || create.isPending || confirming) return
          if (key === 'y' || event.shiftKey) routeEditor.redo()
          else routeEditor.undo()
        }}
      >
        <form
          id={`${id}-form`}
          onSubmit={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (!routeEditing && (event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
        >
          <LinkStackLifting order={stack.order} busy={stack.busy}>
            <LinkStackItem label="Show the link" {...sheet('link')}>
              <DialogHeader>
                <DialogTitle>{duplicateOf ? `Duplicate ${duplicateOf}` : 'New link'}</DialogTitle>
                {duplicateOf && (
                  <DialogDescription>
                    Copies the destination, UTM, title, note, tags, routes and preview. Not copied: short
                    code, password, expiry and archive state.
                    {movedFrom && ` ${movedFrom} is not serving, so another domain is chosen.`}
                  </DialogDescription>
                )}
              </DialogHeader>
              <LinkStackSheetBody>
                <LinkDomainNotice />
                <LinkComposerColumns>
                  <FieldGroup>
                    <Field invalid={destinationError || code === 'INVALID_LINK'}>
                      <LinkComposerLabel>
                        <FieldLabel htmlFor={`${id}-destination`}>Destination</FieldLabel>
                        <Button
                          id={`${id}-utm-toggle`}
                          size="sm"
                          variant="ghost"
                          aria-expanded={utmOpen}
                          aria-controls={utmOpen ? `${id}-utm` : undefined}
                          onClick={() => setUtmOpen((open) => !open)}
                        >
                          {utm.length ? `UTM: ${utm.join(', ')}` : 'Add UTM'}
                        </Button>
                      </LinkComposerLabel>
                      <LinkComposerDestination
                        status={metadata.isFetching && <Spinner label="Reading the destination page" />}
                      >
                        <LinkDestinationInput
                          id={`${id}-destination`}
                          required
                          autoFocus
                          placeholder="Paste a URL to shorten"
                          aria-invalid={destinationError || undefined}
                          aria-describedby={
                            draft.destination.trim() && !destinationInvalid && !metadata.canFetch
                              ? `${id}-metadata-unavailable`
                              : undefined
                          }
                          value={draft.destination}
                          onPaste={() => {
                            pasting.current = true
                          }}
                          // A typed destination is read once it is left, never on each keystroke.
                          onBlur={() => {
                            setCheckedDestination(draft.destination)
                            if (!page && !metadata.error && !metadata.isFetching) metadata.fetch(pageUrl)
                          }}
                          onValueChange={(destination) => {
                            setDraft((current) => ({ ...current, destination }))
                            // A paste is checked at once; a fixed or cleared destination waits for the next check.
                            if (pasting.current) {
                              setCheckedDestination(destination)
                              metadata.fetch(withoutUtm(destination))
                            } else if (!destination.trim() || validDestination(destination.trim()))
                              setCheckedDestination(null)
                            pasting.current = false
                          }}
                        />
                      </LinkComposerDestination>
                      {destinationError && destinationInvalid ? (
                        <FieldDescription tone="error">
                          Enter a full http:// or https:// URL without a username or password.
                        </FieldDescription>
                      ) : destinationError && loops ? (
                        <FieldDescription tone="error">
                          This is the short link being created, so it would redirect to itself.
                        </FieldDescription>
                      ) : code === 'INVALID_LINK' && create.error ? (
                        <FieldDescription tone="error">{errorMessage(create.error)}</FieldDescription>
                      ) : shortLink && checkedDestination === draft.destination ? (
                        <FieldDescription tone="warning">
                          This is a short link on {shortLink.domain.address}. Paste the page it opens instead.
                        </FieldDescription>
                      ) : null}
                      {draft.destination.trim() && !destinationInvalid && !metadata.canFetch && (
                        <FieldDescription id={`${id}-metadata-unavailable`}>
                          {metadata.unavailableReason}
                        </FieldDescription>
                      )}
                      {offeredUtm && offeredUtm.fills.length > 0 && (
                        <LinkFieldSuggestions label="UTM">
                          <LinkSuggestion
                            aria-label={`Fill empty UTM parameters with suggested ${offeredUtm.fills.join(', ')}`}
                            onClick={() => {
                              focus(`${id}-utm-toggle`)
                              setDraft((current) => ({
                                ...current,
                                destination: fillEmptyUtm(current.destination, offer?.utm ?? {}).destination,
                              }))
                            }}
                          >
                            {offeredUtm.fills.join(', ')}
                          </LinkSuggestion>
                        </LinkFieldSuggestions>
                      )}
                    </Field>
                    {utmOpen && (
                      <LinkNodePanel id={`${id}-utm`} aria-label="UTM parameters">
                        <LinkUtmEditor
                          destination={draft.destination}
                          onDestinationChange={(destination) =>
                            setDraft((current) => ({ ...current, destination }))
                          }
                        />
                      </LinkNodePanel>
                    )}
                    <LinkShortCodeField
                      domains={choices}
                      domainId={domain?.id ?? ''}
                      slug={draft.slug}
                      destination={draft.destination}
                      title={title}
                      suggested={offer?.slug}
                      error={
                        code && slugErrors.includes(code) && create.error ? errorMessage(create.error) : null
                      }
                      describedBy={slugSource ? slugSourceId : undefined}
                      source={sourceLabel(slugSource, slugSourceId)}
                      onDomainChange={(domainId) => setDraft((current) => ({ ...current, domainId }))}
                      onSlugChange={(slug) => {
                        setSlugSource(slug === offer?.slug ? 'suggested' : 'edited')
                        setDraft((current) => ({ ...current, slug }))
                      }}
                    />
                  </FieldGroup>
                  <LinkComposerAside aria-label="Preview">
                    <LinkComposerPreview
                      // Shown beside the page rather than under the destination, so the form never shifts.
                      pageError={metadata.error ? errorMessage(metadata.error) : null}
                      destination={draft.destination}
                      card={draft.preview ?? page}
                    />
                  </LinkComposerAside>
                </LinkComposerColumns>
                <LinkSuggestionsStatus
                  draft={offer}
                  title={titleLabel === 'suggested' ? title : null}
                  tags={offeredTags}
                  utm={offeredUtm?.fills ?? []}
                />
              </LinkStackSheetBody>
              {footer}
            </LinkStackItem>
            <LinkStackItem label="Show details" {...sheet('details')}>
              <DialogHeader>
                <LinkStackPeek marked={offeredTags.length > 0}>Details</LinkStackPeek>
                {identity}
              </DialogHeader>
              <LinkStackSheetBody>
                <Field>
                  <LinkComposerLabel>
                    <FieldLabel>Title</FieldLabel>
                    {sourceLabel(titleLabel, titleSourceId)}
                  </LinkComposerLabel>
                  <Input
                    id={`${id}-title`}
                    name="title"
                    maxLength={200}
                    aria-describedby={titleLabel ? titleSourceId : undefined}
                    placeholder="Shown in lists and analytics"
                    value={title}
                    onValueChange={(next) => {
                      setTitleSource('edited')
                      setDraft((current) => ({ ...current, title: next }))
                    }}
                  />
                </Field>
                <Field>
                  <LinkComposerLabel>
                    <FieldLabel>Tags</FieldLabel>
                    {drafting.pending && !tagsSource ? (
                      <Spinner label="Drafting suggestions" />
                    ) : (
                      sourceLabel(tagsSource, tagsSourceId)
                    )}
                  </LinkComposerLabel>
                  <LinkTagPicker
                    id={`${id}-tags`}
                    describedBy={tagsSource ? tagsSourceId : undefined}
                    value={draft.tags}
                    onChange={(tags) => {
                      setTagsSource('edited')
                      setDraft((current) => ({ ...current, tags }))
                    }}
                  />
                  <LinkSuggestedTags
                    tags={offeredTags}
                    onTag={(tag, focusField) => {
                      if (focusField) focus(`${id}-tags`)
                      setTagsSource((current) => current ?? 'suggested')
                      setDraft((current) => ({ ...current, tags: [...current.tags, tag].slice(0, 20) }))
                    }}
                  />
                </Field>
                <Field>
                  <FieldLabel>Note</FieldLabel>
                  <Textarea
                    name="note"
                    rows={2}
                    maxLength={2000}
                    placeholder="Only visible to your organization"
                    value={draft.note}
                    onValueChange={(note) => setDraft((current) => ({ ...current, note }))}
                  />
                </Field>
              </LinkStackSheetBody>
              {footer}
            </LinkStackItem>
            <LinkStackItem label="Show the route" {...sheet('route')}>
              <DialogHeader>
                <LinkStackPeek>Route</LinkStackPeek>
                {identity}
              </DialogHeader>
              <LinkStackSheetBody>
                <LinkRouteMap
                  draft={ready}
                  onSelect={openRoute}
                  panels={summaryPanels}
                  added={routeEditor.added}
                />
                <LinkRouteAdd>
                  <Button id={`${id}-edit-route`} onClick={() => openRoute()}>
                    Edit route
                  </Button>
                  <LinkRuleMenu draft={ready} added={routeEditor.added} onAddRule={addRule} />
                </LinkRouteAdd>
              </LinkStackSheetBody>
              {footer}
            </LinkStackItem>
          </LinkStackLifting>
        </form>
        {routeEditing && (
          <LinkComposerRouteWorkspace
            label={duplicateOf ? `Copy of ${duplicateOf}` : 'New link'}
            shortAddress={
              domain && draft.slug.trim()
                ? shortLabel({
                    hostname: domain.hostname,
                    basePath: domain.basePath,
                    slug: draft.slug.trim(),
                  })
                : undefined
            }
            layoutKey={`composer:${id}`}
            editor={routeEditor}
            panels={panels}
            uploading={uploading}
            onUploadingChange={setUploading}
            onAddRule={addRule}
            onClose={() => {
              panels.close()
              setRouteEditing(false)
            }}
          />
        )}
        {confirming && (
          <LinkDiscardGuard
            title={duplicateOf ? `Discard this copy of ${duplicateOf}?` : 'Discard this new link?'}
            description="What you entered is not saved."
            stay="Keep editing"
            onStay={() => setConfirming(false)}
            onDiscard={onClose}
          />
        )}
      </LinkComposerContent>
    </Dialog>
  )
}
