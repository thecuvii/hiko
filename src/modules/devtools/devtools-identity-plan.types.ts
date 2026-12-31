import type { devtoolsMetadata } from './devtools-metadata'

export type DevtoolsPerson = { id: string; name: string; email: string }

export type DevtoolsMembership = {
  id: string
  organizationId: string
  userId: string
  role: string
  createdAt: Date
}

export type DevtoolsInvitation = {
  id: string
  organizationId: string
  email: string
  role: string | null
  status: string
  expiresAt: Date
  createdAt: Date
  inviterId: string
}

export type DevtoolsIdentityPlan = {
  now: number
  owner: DevtoolsPerson
  teammates: DevtoolsPerson[]
  organization: {
    create: boolean
    metadata: NonNullable<ReturnType<typeof devtoolsMetadata>>
  }
  users: { person: DevtoolsPerson; create: boolean; createdAt: Date }[]
  memberships: { member: DevtoolsMembership; create: boolean }[]
  invitations: {
    invitation: DevtoolsInvitation
    inviterName: string
    create: boolean
  }[]
}
