import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const acceptInviteLink = (token: string) => unwrap(api.invitations.accept.post({ token }))
