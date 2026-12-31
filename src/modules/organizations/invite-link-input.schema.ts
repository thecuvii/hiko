import { Schema } from 'effect'
import { invitableRoles } from './permissions'

export const InviteLinkInput = Schema.Struct({
  role: Schema.Literals(invitableRoles),
  days: Schema.Number.pipe(
    Schema.check(Schema.isInt()),
    Schema.check(Schema.isBetween({ minimum: 1, maximum: 30 })),
  ),
})
