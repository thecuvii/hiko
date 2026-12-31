export const utmDimensions = ['utmSource', 'utmMedium', 'utmCampaign', 'utmTerm', 'utmContent'] as const
export type UtmDimension = (typeof utmDimensions)[number]
