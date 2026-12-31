import type { Role } from './permissions'

export const roleDescriptions: Record<Role, string> = {
  owner: 'Full control, including other owners and deleting the organization.',
  admin: 'Manages links, domains, members, API keys and settings.',
  editor: 'Creates and edits links. Views everything else.',
  viewer: 'Views links, domains and analytics.',
}
