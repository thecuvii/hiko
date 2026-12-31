// What an audit entry records beyond its action and target.
export type AuditDetails = {
  // Names of the fields a change touched.
  changes?: string[]
  role?: string
  via?: 'invitation' | 'invite_link' | 'import'
}
