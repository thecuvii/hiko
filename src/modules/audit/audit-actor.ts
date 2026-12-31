// Who performed an audited change; names are stored so entries stay readable after removal.
export type AuditActor = { type: 'user' | 'api_key' | 'system'; id: string; name: string }
