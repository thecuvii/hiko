import { catalogEntries } from './catalog-entries'
import { catalogModuleTitle } from './catalog-module-title'

// One canvas group per owner, all equally wide. Shared components are small, so they sit four to a row; module
// blocks are page-sized and get two wider slots, so their layouts render as they do in the product.
export const catalogGroups = [...new Set(catalogEntries.map((entry) => entry.group))].map((group) => ({
  id: group,
  title: catalogModuleTitle(group),
  entries: catalogEntries.filter((entry) => entry.group === group),
  columns: group === 'components' ? 4 : 2,
  slotWidth: group === 'components' ? 448 : 960,
}))
