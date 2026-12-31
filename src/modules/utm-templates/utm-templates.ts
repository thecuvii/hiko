import { useCreateUtmTemplate } from './use-create-utm-template'
import { useDeleteUtmTemplate } from './use-delete-utm-template'
import { useUpdateUtmTemplate } from './use-update-utm-template'
import { useUtmTemplate } from './use-utm-template'
import { useUtmTemplateOptions } from './use-utm-template-options'
import { useUtmTemplates } from './use-utm-templates'

// The only way components read or change UTM templates.
export const utmTemplates = {
  useAll: useUtmTemplates,
  useOptions: useUtmTemplateOptions,
  useOne: useUtmTemplate,
  useCreate: useCreateUtmTemplate,
  useUpdate: useUpdateUtmTemplate,
  useDelete: useDeleteUtmTemplate,
}
