import { useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import { FitViewIcon } from '@/components/icons/fit-view-icon'
import { HomeIcon } from '@/components/icons/home-icon'
import { Button } from '@/components/ui/button'
import { CatalogGroup } from '@/modules/catalog/blocks/catalog-group'
import { CatalogSlot } from '@/modules/catalog/blocks/catalog-slot'
import { CatalogViewport } from '@/modules/catalog/blocks/catalog-viewport'
import { CatalogExample } from './catalog-example'
import { CatalogGroupSelect } from './catalog-group-select'
import { catalogGroups } from './catalog-groups'
import { CatalogThemeSelect } from './catalog-theme-select'
import { useCatalogCamera } from './use-catalog-camera'

// One group's component or block previews on a pan-and-zoom canvas, picked at the top right, so only that
// group renders. Without a chosen group, a hash link opens the group it points into; each group keeps its own
// view.
export function CatalogCanvas() {
  const { group: chosen } = useSearch({ from: '/ui/' })
  const hash = useLocation({ select: (location) => decodeURIComponent(location.hash) })
  const navigate = useNavigate({ from: '/ui/' })
  const group =
    catalogGroups.find((candidate) => candidate.id === chosen) ??
    catalogGroups.find(
      (candidate) => candidate.id === hash || candidate.entries.some((entry) => entry.id === hash),
    ) ??
    catalogGroups[0]
  const camera = useCatalogCamera(`hiko:ui:camera:${group?.id ?? 'empty'}`)
  if (!group) return null
  return (
    <CatalogViewport
      viewportRef={camera.viewport}
      worldRef={camera.world}
      label="Component canvas"
      description="Drag empty space or scroll to pan; pinch or hold Control and scroll to zoom. With the canvas focused, arrow keys pan, plus and minus zoom, 1 fits everything and 0 resets the view. Hold Space and drag to pan over previews."
      controls={
        <>
          <Button size="icon-sm" variant="ghost" aria-label="Fit all" onClick={camera.fit}>
            <FitViewIcon />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="Reset view" onClick={camera.reset}>
            <HomeIcon />
          </Button>
          <CatalogGroupSelect
            value={group.id}
            onValueChange={(next) => void navigate({ search: { group: next }, hash: '' })}
          />
          <CatalogThemeSelect />
        </>
      }
    >
      <CatalogGroup
        key={group.id}
        id={group.id}
        title={group.title}
        columns={group.columns}
        slotWidth={group.slotWidth}
      >
        {group.entries.map((entry) => (
          <CatalogSlot key={entry.id} id={entry.id} label={entry.label}>
            <CatalogExample entry={entry} />
          </CatalogSlot>
        ))}
      </CatalogGroup>
    </CatalogViewport>
  )
}
