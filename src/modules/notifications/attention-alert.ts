// A problem a background check found, for the owners and admins of its organization. The line names a short
// address, never a destination URL; the path opens the page that fixes it.
export type AttentionAlert = { organizationId: string; line: string; path: string }
