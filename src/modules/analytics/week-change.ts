const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

// Clicks in the last 7 complete days against the 7 before, from a daily series that runs oldest first and
// ends with today. Today is left out because a partial day would read as a drop every morning. Home's movers
// and the Links "Biggest change" sort both rank by the size of `change`, then by `clicks`.
export const weekChange = (daily: readonly number[] = []) => {
  const clicks = sum(daily.slice(-8, -1))
  const previous = sum(daily.slice(-15, -8))
  return { clicks, previous, change: clicks - previous }
}
