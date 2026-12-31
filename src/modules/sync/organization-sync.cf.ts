// One per organization: holds its members' open tabs and tells them a newer sync id exists. The changes
// themselves are read through the authorized API, so nothing private passes through here. Hibernatable
// sockets keep an idle organization from billing duration.
export class OrganizationSync {
  readonly #state: DurableObjectState

  constructor(state: DurableObjectState) {
    this.#state = state
  }

  async fetch(request: Request) {
    if (request.headers.get('upgrade') === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair())
      this.#state.acceptWebSocket(server)
      return new Response(null, { status: 101, webSocket: client })
    }
    const syncId = await request.text()
    for (const socket of this.#state.getWebSockets()) {
      try {
        socket.send(syncId)
      } catch {
        // A tab that is closing reads the change when it reconnects.
      }
    }
    return new Response(null, { status: 204 })
  }
}
