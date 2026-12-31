// Clicks over the last 7 days of a daily series, oldest first; undefined while analytics are unavailable.
export const weeklyClicks = (daily: readonly number[] | undefined) =>
  daily?.slice(-7).reduce((total, count) => total + count, 0)
