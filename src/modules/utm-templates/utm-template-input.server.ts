import { Effect, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { utmFields } from './utm-fields'
import { UtmTemplateInput } from './utm-template-input.schema'

const invalid = new AppError({
  code: 'INVALID_UTM_TEMPLATE',
  message: 'Enter a name and at least one UTM value.',
  status: 400,
})

export const decodeUtmTemplateInput = (input: unknown) =>
  Schema.decodeUnknownEffect(UtmTemplateInput)(input).pipe(
    Effect.mapError(() => invalid),
    Effect.filterOrFail(
      (value) => utmFields.some(({ name }) => value[name]),
      () => invalid,
    ),
  )
