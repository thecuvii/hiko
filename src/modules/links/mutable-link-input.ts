import type { LinkInput } from './link.schema'

export const mutableInput = (input: LinkInput) => ({
  ...input,
  workflow: input.workflow
    ? {
        entry: input.workflow.entry,
        nodes: input.workflow.nodes.map((node) => ({ ...node })),
        edges: input.workflow.edges.map((edge) => ({ ...edge })),
      }
    : undefined,
  tags: input.tags ? [...input.tags] : undefined,
})
