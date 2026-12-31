// What the shared mutation cache does around a change; hooks declare it instead of wiring effects by hand.
export type MutationMeta = {
  // The organization the change belongs to: its data syncs before the mutation resolves, then its queries
  // refetch.
  organizationId?: string
  // Narrows the refetch to these modules; every query in the organization otherwise.
  invalidates?: readonly string[]
  // A toast after success: fixed text, or the mutation's result when it is a summary.
  success?: string | true
  // The form or dialog that started the change shows its error inline.
  silent?: boolean
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: MutationMeta
  }
}
