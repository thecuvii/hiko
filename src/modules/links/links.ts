import { useExportLinks } from './transfer/use-export-links'
import { useExportSelectedLinks } from './transfer/use-export-selected-links'
import { useImportLinks } from './transfer/use-import-links'
import { useImportPreview } from './transfer/use-import-preview'
import { useArchiveLinks } from './use-archive-links'
import { useArchiveToggle } from './use-archive-toggle'
import { useChangeLinks } from './use-change-links'
import { useChangeLinkDestinations } from './use-change-link-destinations'
import { useCreateLink } from './use-create-link'
import { useLink } from './use-link'
import { useLinkAddress } from './use-link-address'
import { useLinkAliases } from './use-link-aliases'
import { useLinkClicks } from './use-link-clicks'
import { useLinkComposer } from './use-link-composer'
import { useLinkDailyClicks } from './use-link-daily-clicks'
import { useLinkSelection } from './use-link-selection'
import { useLinkEditor } from './use-link-editor'
import { useLinkFacets } from './use-link-facets'
import { useEditLinks } from './use-edit-links'
import { useLinks } from './use-links'
import { useLinksById } from './use-links-by-id'
import { useLiveLinks } from './use-live-links'
import { useQrCode } from './use-qr-code'
import { useRemoveLinkAlias } from './use-remove-link-alias'
import { useSlugCheck } from './use-slug-check'
import { useSuggestSlug } from './use-suggest-slug'
import { useLinksChanging } from './use-links-changing'
import { useLinksDailyPeak } from './use-links-daily-peak'
import { useUploadLinkImage } from './use-upload-link-image'
import { useUrlQrCode } from './use-url-qr-code'
import { useLinkMetadata } from './use-link-metadata'
import { useLinkUtmEdit } from './use-link-utm-edit'

// The only way components read or change links.
export const links = {
  useAll: useLinks,
  useLive: useLiveLinks,
  useOne: useLink,
  useMany: useLinksById,
  useAddress: useLinkAddress,
  useAliases: useLinkAliases,
  useRemoveAlias: useRemoveLinkAlias,
  useClicks: useLinkClicks,
  useDailyClicks: useLinkDailyClicks,
  useDailyPeak: useLinksDailyPeak,
  useSelection: useLinkSelection,
  useFacets: useLinkFacets,
  useSlugCheck,
  useSuggestSlug,
  useQrCode,
  useUrlQrCode,
  useChanging: useLinksChanging,
  useCreate: useCreateLink,
  useComposer: useLinkComposer,
  useEditor: useLinkEditor,
  useUtmEdit: useLinkUtmEdit,
  useChange: useChangeLinks,
  useChangeDestinations: useChangeLinkDestinations,
  useBulkEdit: useEditLinks,
  useArchiveToggle,
  useArchive: useArchiveLinks,
  useImportPreview,
  useImport: useImportLinks,
  useExport: useExportLinks,
  useExportSelected: useExportSelectedLinks,
  useUploadImage: useUploadLinkImage,
  useMetadata: useLinkMetadata,
}
