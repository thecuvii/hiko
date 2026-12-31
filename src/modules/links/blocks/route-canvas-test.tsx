import * as stylex from '@stylexjs/stylex'
import { useId } from 'react'
import { CloseIcon } from '@/components/icons/close-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { Text } from '@/components/ui/text'
import { background, border, content, radius, space, text } from '@/styles/tokens.stylex'
import type { LinkRouteEvaluation, LinkRouteVisitor } from '@/modules/links/evaluate-link-route'
import { LinkDrawerFrame } from './link-drawer-frame'

const devices = [
  { value: 'Other', label: 'Desktop / other' },
  { value: 'iOS', label: 'iOS' },
  { value: 'Android', label: 'Android' },
]
const traffic = [
  { value: 'human', label: 'Visitor' },
  { value: 'preview', label: 'Social crawler' },
]
const pathNames: Record<string, string> = {
  entry: 'Incoming click',
  expiry: 'Expiry',
  expired: 'Unavailable',
  password: 'Password',
  locked: 'Password page',
  preview: 'Social preview',
  'social-preview': 'Preview card',
  device: 'Device',
  ios: 'iOS',
  android: 'Android',
  country: 'Country',
  destination: 'Default destination',
}

function localDateTime(value: number) {
  if (!Number.isFinite(value)) return ''
  const date = new Date(value)
  return new Date(value - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function RouteCanvasTest({
  visitor,
  onChange,
  evaluation,
  problem,
  onClose,
}: {
  visitor: LinkRouteVisitor
  onChange: (patch: Partial<LinkRouteVisitor>) => void
  evaluation: LinkRouteEvaluation | null
  problem?: string
  onClose: () => void
}) {
  const id = useId()
  return (
    <LinkDrawerFrame
      label="Test route"
      header={
        <div {...stylex.props(styles.header)}>
          <h3 {...stylex.props(styles.title)}>Test route</h3>
          <Button variant="ghost" size="icon-sm" aria-label="Close route test" onClick={onClose}>
            <CloseIcon />
          </Button>
        </div>
      }
    >
      <div {...stylex.props(styles.body)}>
        <Text size="sm">Choose a visitor profile to highlight its route.</Text>
        <div {...stylex.props(styles.fields)}>
          <Field>
            <FieldLabel nativeLabel={false}>Device</FieldLabel>
            <Select
              items={devices}
              value={visitor.os}
              onValueChange={(os) => {
                if (os) onChange({ os })
              }}
            >
              <SelectTrigger aria-label="Test device">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {devices.map((device) => (
                  <SelectItem key={device.value} value={device.value}>
                    {device.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Country code</FieldLabel>
            <Input
              aria-label="Test country code"
              value={visitor.country}
              maxLength={2}
              autoCapitalize="characters"
              placeholder="US"
              onValueChange={(value) => onChange({ country: value.replace(/[^a-z]/gi, '').toUpperCase() })}
            />
          </Field>
        </div>
        <Field>
          <FieldLabel nativeLabel={false}>Traffic</FieldLabel>
          <Select
            items={traffic}
            value={visitor.traffic}
            onValueChange={(value) => {
              if (value === 'human' || value === 'preview') onChange({ traffic: value })
            }}
          >
            <SelectTrigger aria-label="Test traffic">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {traffic.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Visit time</FieldLabel>
          <Input
            aria-label="Test visit time"
            type="datetime-local"
            value={localDateTime(visitor.now)}
            onValueChange={(value) => onChange({ now: value ? new Date(value).getTime() : NaN })}
          />
        </Field>
        <label htmlFor={`${id}-verified`} {...stylex.props(styles.check)}>
          <Checkbox
            id={`${id}-verified`}
            checked={visitor.passwordVerified}
            onCheckedChange={(passwordVerified) => onChange({ passwordVerified })}
          />
          Password already verified
        </label>
        <div role="status" aria-live="polite">
          {problem ? (
            <Alert>
              <AlertDescription>{problem}</AlertDescription>
            </Alert>
          ) : evaluation ? (
            <div {...stylex.props(styles.result)}>
              <span {...stylex.props(styles.resultLabel)}>Result</span>
              {evaluation.destination ? (
                <>
                  <span {...stylex.props(styles.url)}>{evaluation.destination}</span>
                  <Text size="sm">{evaluation.reason}</Text>
                </>
              ) : (
                <span {...stylex.props(styles.resultTitle)}>{evaluation.reason}</span>
              )}
              {evaluation.outcome === 'expired' && (
                <Text size="sm">Unavailable links may use the domain’s fallback destination.</Text>
              )}
              <span {...stylex.props(styles.path)}>
                {evaluation.path
                  .map((part) => (part.startsWith('geo:') ? part.slice(4) : (pathNames[part] ?? part)))
                  .join(' → ')}
              </span>
            </div>
          ) : null}
        </div>
        <Text size="sm">Simulation only. No visit or click is recorded.</Text>
      </div>
    </LinkDrawerFrame>
  )
}

const styles = stylex.create({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    flexShrink: 0,
    paddingInline: space.lg,
  },
  title: { margin: 0, color: content.primary, fontWeight: 600, fontSize: text.md },
  body: {
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minHeight: 0,
    minWidth: 0,
    gap: 24,
    padding: 20,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
  },
  fields: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: space.lg },
  check: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    fontSize: text.md,
    color: content.primary,
    cursor: 'pointer',
  },
  result: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: background.subtle,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.subtle,
  },
  resultLabel: { color: content.secondary, fontSize: text.sm },
  resultTitle: { color: content.primary, fontSize: text.md, lineHeight: 1.5 },
  url: {
    overflowWrap: 'anywhere',
    color: content.primary,
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  path: { overflowWrap: 'anywhere', color: content.secondary, fontSize: text.sm, lineHeight: 1.5 },
})
