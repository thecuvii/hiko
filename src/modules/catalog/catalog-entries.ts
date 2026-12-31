import { lazy, type ComponentType } from 'react'

// Previews only exist in development builds; production ships none of them.
const previews: Record<string, () => Promise<ComponentType>> = import.meta.env.DEV
  ? import.meta.glob<ComponentType>(['/src/components/**/*.preview.tsx', '/src/modules/**/*.preview.tsx'], {
      import: 'default',
    })
  : {}

// Every preview next to a component or block, components first, then blocks by module.
// The group is "components" for shared parts, otherwise the module that owns the block.
export const catalogEntries = Object.entries(previews)
  .flatMap(([path, load]) => {
    const match = /^\/src\/(?:components\/[^/]+|modules\/([^/]+))\/(?:.+\/)?([^/]+)\.preview\.tsx$/.exec(path)
    if (!match) return []
    const group = match[1] ?? 'components'
    const name = match[2]
    return [
      {
        group,
        name,
        label: name.replace(/-/g, ' ').replace(/^./, (letter) => letter.toUpperCase()),
        id: `${group}-${name}`,
        Preview: lazy(async () => ({ default: await load() })),
      },
    ]
  })
  .sort(
    (a, b) =>
      Number(a.group !== 'components') - Number(b.group !== 'components') ||
      a.group.localeCompare(b.group) ||
      a.name.localeCompare(b.name),
  )

export type CatalogEntry = (typeof catalogEntries)[number]
