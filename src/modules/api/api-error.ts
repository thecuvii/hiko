// A failed API call with the server's error code, such as VERSION_CONFLICT.
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}
