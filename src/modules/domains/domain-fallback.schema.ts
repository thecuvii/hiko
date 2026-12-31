import { Schema } from 'effect'
import { LinkInput } from '@/modules/links/link.schema'

// Null clears the fallback, so visitors see the not-found and unavailable pages again.
export const DomainFallbackInput = Schema.Struct({ fallbackUrl: Schema.NullOr(LinkInput.fields.destination) })
