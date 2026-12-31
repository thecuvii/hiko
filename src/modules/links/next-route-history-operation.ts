let operation = 0

// Session-only ordering shared by safe rule history and coordinate-only layout history.
export function nextRouteHistoryOperation() {
  return ++operation
}
