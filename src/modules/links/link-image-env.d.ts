declare namespace Cloudflare {
  interface Env {
    LINK_IMAGE_S3_ENDPOINT: string
    LINK_IMAGE_S3_ACCESS_KEY_ID?: string
    LINK_IMAGE_S3_SECRET_ACCESS_KEY?: string
    LINK_IMAGE_UPLOAD_RATE_LIMITER: RateLimit
  }
}
