import { CsvIcon } from '@/components/icons/csv-icon'
import { DownloadIcon } from '@/components/icons/download-icon'
import { JsonIcon } from '@/components/icons/json-icon'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { LinkToolbarTransferButton } from '@/modules/links/blocks/link-toolbar-transfer-button'
import { LinkToolbarTransferLabel } from '@/modules/links/blocks/link-toolbar-transfer-label'
import type { LinkFilter } from '@/modules/links/link.schema'
import { links } from '@/modules/links/links'

// Downloads the links matching the current filters.
export function ExportLinksButton({ filter }: { filter: LinkFilter }) {
  const exporting = links.useExport(filter)
  return (
    <Menu>
      <MenuTrigger
        render={<ToolbarButton disabled={exporting.isPending} render={<LinkToolbarTransferButton />} />}
      >
        <DownloadIcon />
        <LinkToolbarTransferLabel>Export</LinkToolbarTransferLabel>
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem icon={<CsvIcon />} onClick={() => exporting.mutate('csv')}>
          CSV
        </MenuItem>
        <MenuItem icon={<JsonIcon />} onClick={() => exporting.mutate('json')}>
          JSON
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
