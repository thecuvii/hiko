// What the palette acts on: the links in context, the domain that is open, how the context reads, and the
// page it opened on.
export type CommandScope = { ids: string[]; domainId?: string; label: string; page: string }
