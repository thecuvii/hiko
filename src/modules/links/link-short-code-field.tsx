import { SuggestCodeIcon } from '@/components/icons/suggest-code-icon'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { LinkShortCode } from './blocks/link-short-code'
import { LinkShortCodeDomain } from './blocks/link-short-code-domain'
import { LinkShortCodeSeparator } from './blocks/link-short-code-separator'
import { LinkSlugOffer } from './blocks/link-slug-offer'
import { useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { LinkComposerLabel } from './blocks/link-composer-label'
import { links } from './links'

// The domain and short code, with a live check that the code is free.
export function LinkShortCodeField({
  domains,
  domainId,
  slug,
  destination,
  title,
  suggested,
  linkId,
  error,
  source,
  describedBy,
  onDomainChange,
  onSlugChange,
}: {
  domains: ReadonlyArray<{ id: string; address: string }>
  domainId: string
  slug: string
  destination: string
  // The page title and the assistant's short code, offered by the suggest button before other ideas.
  title?: string
  suggested?: string | null
  linkId?: string
  // A rejection from the last save.
  error: string | null
  // Where the short code came from, such as a LinkFieldSource, at the end of the label.
  source?: ReactNode
  // The id of a note about the short code, such as where it came from.
  describedBy?: string
  onDomainChange: (domainId: string) => void
  onSlugChange: (slug: string) => void
}) {
  const statusId = useId()
  // A taken or invalid code only reads as an error once the field was left or a save failed; after that it
  // stays live so the error clears as soon as the code is fixed.
  const [touched, setTouched] = useState(false)
  if (error && !touched) setTouched(true)
  const check = links.useSlugCheck(domainId, slug, linkId)
  const suggestion = links.useSuggestSlug(domainId, linkId)
  const input = useRef<HTMLInputElement>(null)
  const wand = useRef<HTMLButtonElement>(null)
  // A suggestion that arrives while someone is typing a code is offered above the wand, never forced in.
  const [offer, setOffer] = useState<string | null>(null)
  const suggest = () => {
    const from = slug
    suggestion.mutate(
      { destination, title, suggested, current: slug },
      {
        onSuccess: (found) => {
          if (!found) return
          const typing = document.activeElement === input.current || input.current?.value !== from
          if (typing) setOffer(found)
          else onSlugChange(found)
        },
      },
    )
  }
  const options = domains.map((domain) => ({ value: domain.id, label: domain.address }))
  const status = error
    ? { tone: 'error' as const, text: error }
    : !slug.trim()
      ? {
          tone: 'neutral' as const,
          text: linkId
            ? 'Leave blank to keep the current short code'
            : 'Leave blank to generate a short code',
        }
      : check && check.slug === slug.trim().toLowerCase()
        ? check.available
          ? { tone: 'success' as const, text: 'Available' }
          : {
              tone: touched ? ('error' as const) : ('neutral' as const),
              text: check.message ?? 'Not available',
            }
        : { tone: 'neutral' as const, text: 'Checking…', checking: true }
  return (
    <Field>
      <LinkComposerLabel>
        <FieldLabel nativeLabel={false}>Short link</FieldLabel>
        {source}
      </LinkComposerLabel>
      <LinkShortCode>
        <LinkShortCodeDomain>
          <Select
            items={options}
            value={domainId}
            onValueChange={(next) => {
              const option = options.find((item) => item.value === next)
              if (option) onDomainChange(option.value)
            }}
          >
            <SelectTrigger aria-label="Domain">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </LinkShortCodeDomain>
        <LinkShortCodeSeparator />
        <Input
          ref={input}
          // Named explicitly, since a note about the code's source joins the field's own status.
          aria-describedby={[statusId, describedBy].filter(Boolean).join(' ')}
          name="slug"
          maxLength={64}
          autoComplete="off"
          spellCheck={false}
          placeholder="launch"
          value={slug}
          onValueChange={onSlugChange}
          onBlur={() => {
            if (slug.trim()) setTouched(true)
          }}
        />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                ref={wand}
                size="icon"
                aria-label="Suggest a short code"
                disabled={suggestion.isPending}
                aria-busy={suggestion.isPending || undefined}
                onClick={suggest}
              />
            }
          >
            {suggestion.isPending ? (
              <Spinner>
                <SuggestCodeIcon />
              </Spinner>
            ) : (
              <SuggestCodeIcon />
            )}
          </TooltipTrigger>
          <TooltipContent>Suggest a short code</TooltipContent>
        </Tooltip>
        <Popover
          open={offer !== null}
          onOpenChange={(open) => {
            if (!open) setOffer(null)
          }}
        >
          {/* Keeps focus where the typing is; the offer waits until it is applied or dismissed. */}
          <PopoverContent anchor={wand} side="top" align="end" initialFocus={false} finalFocus={false}>
            <LinkSlugOffer
              icon={<SuggestCodeIcon />}
              aria-label="Suggested short code"
              action={
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    if (offer) onSlugChange(offer)
                    setOffer(null)
                    input.current?.focus()
                  }}
                >
                  Apply
                </Button>
              }
            >
              {offer}
            </LinkSlugOffer>
          </PopoverContent>
        </Popover>
      </LinkShortCode>
      <FieldDescription id={statusId} tone={status.tone}>
        {'checking' in status && <Spinner />}
        {status.text}
      </FieldDescription>
      {/* Only settled checks are announced, once typing pauses, never each keystroke. */}
      <VisuallyHidden role="status">
        {slug.trim() && !('checking' in status) ? `${slug.trim()}: ${status.text}` : ''}
      </VisuallyHidden>
    </Field>
  )
}
