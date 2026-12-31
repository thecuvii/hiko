const explicitProtocol = /^[a-z][a-z\d+.-]*:/i
const authorityProtocol = /^[a-z][a-z\d+.-]*:\/\//i
const reservedProtocol = /^(?:https?|mailto|javascript|data|blob|tel|file|sms|about|urn):/i
const hostWithPort = /^[^:/?#\s]+:\d*(?:[/?#]|$)/

// Whether a typed destination names its own protocol, rather than being a host such as example.com:8080.
export function hasExplicitProtocol(value: string) {
  return (
    explicitProtocol.test(value) &&
    (authorityProtocol.test(value) || reservedProtocol.test(value) || !hostWithPort.test(value))
  )
}
