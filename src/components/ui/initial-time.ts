// Root state owns the server timestamp; the browser starts from that document's snapshot.
export function initialTime() {
  if (typeof document !== 'undefined') {
    const value = Number(document.documentElement.dataset.renderedAt)
    if (Number.isFinite(value) && value > 0) return value
  }
  return Date.now()
}
