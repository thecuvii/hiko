// Link stats are kept per time zone, since their days are the viewer's calendar days.
export const linkStatsKey = (timeZone: string, id: string) => `${timeZone} ${id}`
