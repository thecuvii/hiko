// Kept free of Effect so client code can import it.
export const auditCategories = [
  'link',
  'link_image',
  'utm_template',
  'analytics_share',
  'domain',
  'member',
  'invitation',
  'invite_link',
  'api_key',
  'organization',
] as const
export type AuditCategory = (typeof auditCategories)[number]
