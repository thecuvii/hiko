// Kept free of Effect so client code can import it without bundling the schema runtime.
// "all" covers every link that is not archived.
export const linkStatuses = ['all', 'active', 'expired', 'archived'] as const
export type LinkStatus = (typeof linkStatuses)[number]
// "clicks" ranks by the last 30 days; "change" by how far the last 7 days moved from the 7 before.
export const linkSorts = ['newest', 'clicks', 'change', 'name'] as const
export type LinkSort = (typeof linkSorts)[number]
export const linkPageSizes = [25, 50, 100] as const
