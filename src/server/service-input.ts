import { t } from 'elysia'
import type { Schema } from 'effect'

// Services decode their own input with domain errors; the route only borrows the encoded type for Eden.
export const serviceInput = <S extends Schema.Top>() => t.Unsafe<S['Encoded']>(t.Unknown())
