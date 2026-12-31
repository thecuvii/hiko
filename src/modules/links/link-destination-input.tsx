import type { ComponentProps } from 'react'
import { ProtocolInput } from '@/components/ui/protocol-input'
import { hasExplicitProtocol } from './has-explicit-protocol'

const httpProtocol = /^https?:\/\//i
const explicitProtocol = /^[a-z][a-z\d+.-]*:/i
const maxLength = 4096

function destinationParts(value: string) {
  const protocol = value.match(httpProtocol)?.[0]
  return { protocol: protocol ?? 'https://', suffix: protocol ? value.slice(protocol.length) : value }
}

// The form owns a complete destination URL; only its domain and path are editable here.
export function LinkDestinationInput({
  value,
  onValueChange,
  onPaste,
  placeholder,
  ...props
}: Omit<
  ComponentProps<typeof ProtocolInput>,
  'protocol' | 'value' | 'defaultValue' | 'onValueChange' | 'type' | 'inputMode' | 'maxLength' | 'onCopy'
> & {
  value: string
  onValueChange: (value: string) => void
}) {
  const { protocol, suffix } = destinationParts(value)
  const unsupportedProtocol = explicitProtocol.test(value) && !httpProtocol.test(value)
  const update = (next: string) => {
    if (!next) onValueChange('')
    else if (hasExplicitProtocol(next) || (unsupportedProtocol && explicitProtocol.test(next))) {
      onValueChange(httpProtocol.test(next) && !destinationParts(next).suffix ? '' : next)
    } else onValueChange(`${protocol}${next}`)
  }
  return (
    <ProtocolInput
      {...props}
      protocol={protocol.toLowerCase() === 'http://' ? 'http://' : 'https://'}
      type="text"
      inputMode="url"
      autoCapitalize="none"
      spellCheck={false}
      maxLength={unsupportedProtocol ? maxLength : maxLength - protocol.length}
      placeholder={placeholder?.replace(httpProtocol, '')}
      value={suffix}
      onValueChange={update}
      onPaste={(event) => {
        onPaste?.(event)
        const input = event.currentTarget
        if (input.readOnly || input.disabled || input.selectionStart !== 0) return
        const clipboardText = event.clipboardData.getData('text/plain')
        const trimmed = clipboardText.trim()
        const pasted = httpProtocol.test(trimmed) ? trimmed : clipboardText
        if (!hasExplicitProtocol(pasted)) return
        // Strip a complete pasted protocol before the native suffix limit can truncate its tail.
        const next = (pasted + suffix.slice(input.selectionEnd ?? 0)).slice(0, maxLength)
        const nextSuffix = destinationParts(next).suffix
        const caret = Math.min(destinationParts(pasted).suffix.length, nextSuffix.length)
        event.preventDefault()
        input.setRangeText(nextSuffix, 0, input.value.length, 'end')
        input.setSelectionRange(caret, caret)
        onValueChange(httpProtocol.test(next) && !nextSuffix ? '' : next)
      }}
      onCopy={(event) => {
        const input = event.currentTarget
        if (!suffix || input.selectionStart !== 0 || input.selectionEnd !== suffix.length) return
        event.clipboardData.setData('text/plain', value)
        event.preventDefault()
      }}
    />
  )
}
