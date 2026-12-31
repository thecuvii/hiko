// Every scope a key can hold. Each key reads links; writing links and the read-only extras are optional.
export const keyScopes = ['links:read', 'links:write', 'domains:read', 'analytics:read'] as const
export type KeyScope = (typeof keyScopes)[number]
