import type { AuditActor } from './audit-actor'

// How an actor reads everywhere: people by name, keys by key name, automation as Hiko.
export const actorLabel = ({ type, name }: Pick<AuditActor, 'type' | 'name'>) =>
  type === 'system' ? 'Hiko' : type === 'api_key' ? `API key ${name}` : name || 'Someone'
